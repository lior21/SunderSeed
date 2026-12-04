#!/usr/bin/env node
// Sync the local .bestpractices.json to the public OpenSSF Best Practices entry.
//
// The only bulk-overwrite mechanism bestpractices.dev offers without an API
// token is the automation-proposal URL: fields passed in the query string are
// applied, and `overrides=` forces them over existing values. A single URL is
// capped by the server's request-line limit (~8 KB), so drifted criteria are
// split across several review URLs.
//
// Usage: npm run bestpractices
//
// Clearing a status back to unknown is not supported: the server ignores a
// `?` status proposal. Justifications can be set or cleared.

import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const PROJECT_ID = '17199';
const SECTION = 'passing';
const BASE_URL = 'https://www.bestpractices.dev';
// The server starts returning 414 above ~8192 chars. Leave headroom.
const MAX_URL_LENGTH = 7500;

// Non-criteria fields that the proposal URL accepts in any section.
const META_FIELDS = new Set([
  'name',
  'description',
  'license',
  'implementation_languages',
  'cpe',
  'general_comments',
]);

function git(args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

// The review URLs must describe the public main branch, not a feature branch
// or a stale checkout.
function requireUpToDateMain() {
  let branch;
  try {
    branch = git(['branch', '--show-current']);
  } catch {
    console.error('Not a git checkout; cannot verify that you are on main.');
    process.exit(1);
  }

  if (branch !== 'main') {
    console.error(`You are on "${branch || 'a detached HEAD'}", not "main".`);
    console.error(
      'Switch to main, pull, and rerun so the review URLs match the public repository.',
    );
    process.exit(1);
  }

  const localHead = git(['rev-parse', 'HEAD']);
  let remoteHead;
  try {
    remoteHead = git(['ls-remote', 'origin', 'refs/heads/main']).split(/\s+/)[0];
  } catch (error) {
    console.error(`Could not read origin/main: ${error.message}`);
    process.exit(1);
  }
  if (!remoteHead) {
    console.error('Could not resolve origin/main.');
    process.exit(1);
  }
  if (localHead !== remoteHead) {
    console.error(
      'Local main does not match origin/main. Pull and push so they match, then rerun.',
    );
    process.exit(1);
  }

  if (git(['status', '--porcelain', '--', '.bestpractices.json'])) {
    console.error(
      '.bestpractices.json has uncommitted changes. Commit and push to main first.',
    );
    process.exit(1);
  }
}

function isUnknown(value) {
  if (value === null || value === undefined) return true;
  const text = String(value).trim();
  return text === '' || text === '?' || text.toLowerCase() === 'unknown';
}

function normalizeStatus(value) {
  const text = String(value ?? '').trim();
  const lower = text.toLowerCase();
  if (lower === '?') return '?';
  if (lower === 'unknown') return '?';
  if (lower === 'unmet') return 'Unmet';
  if (lower === 'n/a' || lower === 'na') return 'N/A';
  if (lower === 'met') return 'Met';
  return text;
}

const VALID_STATUSES = new Set(['?', 'Unmet', 'N/A', 'Met']);

function normalizeJustification(value) {
  return String(value ?? '').trim();
}

function readLocalFile() {
  const candidates = ['.project.d/bestpractices.json', '.bestpractices.json'];
  const file = candidates.find((candidate) => fs.existsSync(candidate));
  if (!file) {
    console.error(
      `No best practices file found (looked for ${candidates.join(', ')}).`,
    );
    process.exit(1);
  }
  return { file, data: JSON.parse(fs.readFileSync(file, 'utf8')) };
}

function sectionPath() {
  return `${BASE_URL}/en/projects/${PROJECT_ID}/${SECTION}/edit`;
}

function composeUrl(base, units) {
  const params = new URLSearchParams();
  const overrides = new Set();
  for (const unit of units) {
    for (const [key, value] of unit.params) params.set(key, value);
    for (const pattern of unit.overrides) overrides.add(pattern);
  }
  params.set('overrides', [...overrides].join(','));
  return `${base}?${params.toString()}`;
}

function packUnits(base, units) {
  const chunks = [];
  let current = [];
  for (const unit of units) {
    if (composeUrl(base, [unit]).length > MAX_URL_LENGTH) {
      console.error(
        `Criterion "${unit.label}" alone exceeds the URL limit; shorten its justification.`,
      );
      process.exit(1);
    }
    const candidate = [...current, unit];
    if (current.length > 0 && composeUrl(base, candidate).length > MAX_URL_LENGTH) {
      chunks.push(current);
      current = [unit];
    } else {
      current = candidate;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

requireUpToDateMain();

const { file, data: local } = readLocalFile();

let live;
try {
  const response = await fetch(`${BASE_URL}/projects/${PROJECT_ID}.json`, {
    headers: { accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }
  live = await response.json();
} catch (error) {
  console.error(`Could not fetch the live entry: ${error.message}`);
  process.exit(1);
}

// Drift is only computed for keys the local file actually declares. A missing
// key means "no opinion", not "clear the live value".
const drifted = [];
const unknownStatuses = [];
for (const [key, localValue] of Object.entries(local)) {
  if (key === '$schema') continue;

  if (key.endsWith('_status')) {
    if (isUnknown(localValue)) {
      unknownStatuses.push(key);
      continue;
    }
    const status = normalizeStatus(localValue);
    if (!VALID_STATUSES.has(status)) {
      console.error(`Invalid status for ${key}: ${JSON.stringify(localValue)}`);
      process.exit(1);
    }
    if (status !== normalizeStatus(live[key])) {
      drifted.push({ criterion: key.slice(0, -'_status'.length), key, status });
    }
    continue;
  }

  if (key.endsWith('_justification')) {
    if (isUnknown(localValue)) continue;
    const justification = normalizeJustification(localValue);
    if (justification !== normalizeJustification(live[key])) {
      drifted.push({
        criterion: key.slice(0, -'_justification'.length),
        key,
        justification,
      });
    }
    continue;
  }

  if (META_FIELDS.has(key)) {
    if (isUnknown(localValue)) continue;
    const value = String(localValue).trim();
    if (value !== String(live[key] ?? '').trim()) {
      drifted.push({ criterion: key, key, meta: value });
    }
  }
}

if (unknownStatuses.length > 0) {
  console.error('These criteria are still unknown ("?" or blank):');
  for (const key of unknownStatuses.sort()) console.error(`  ${key}`);
  console.error('Set every passing criterion to Met, Unmet, or N/A before syncing.');
  process.exit(1);
}

const criteria = new Map();
for (const item of drifted) {
  if (item.meta !== undefined) continue;
  if (!criteria.has(item.criterion)) {
    criteria.set(item.criterion, { status: null, justification: null });
  }
  const entry = criteria.get(item.criterion);
  if (item.status !== undefined) entry.status = item.status;
  if (item.justification !== undefined) entry.justification = item.justification;
}

const units = [];
for (const [criterion, entry] of [...criteria].sort(([a], [b]) => a.localeCompare(b))) {
  const statusKey = `${criterion}_status`;
  const justificationKey = `${criterion}_justification`;
  if (isUnknown(local[statusKey])) {
    // A justification cannot be forced without a real status proposal.
    continue;
  }
  const status = entry.status ?? normalizeStatus(local[statusKey]);
  const justification =
    entry.justification ?? normalizeJustification(local[justificationKey]);
  units.push({
    label: criterion,
    params: [
      [statusKey, status],
      [justificationKey, justification],
    ],
    overrides: [statusKey],
    status,
    justification,
    statusChanged: status !== normalizeStatus(live[statusKey]),
    justificationChanged:
      justification !== normalizeJustification(live[justificationKey]),
  });
}

for (const item of drifted) {
  if (item.meta === undefined) continue;
  units.push({
    label: item.criterion,
    params: [[item.key, item.meta]],
    overrides: [item.key],
    meta: item.meta,
  });
}

console.log(`Local file: ${file}`);
console.log(
  `Live entry: ${live.name ?? PROJECT_ID} (updated ${live.updated_at ?? 'unknown'})`,
);

if (units.length === 0) {
  console.log('Everything is in sync.');
  process.exit(0);
}

console.log(`\nDrifted criteria (${units.length}):`);
for (const unit of units) {
  const changes = [];
  if (unit.meta !== undefined) {
    changes.push('value changed');
  } else {
    if (unit.statusChanged) {
      changes.push(
        `status ${normalizeStatus(live[`${unit.label}_status`])} -> ${unit.status}`,
      );
    }
    if (unit.justificationChanged) {
      changes.push(
        unit.justification === '' ? 'justification cleared' : 'justification changed',
      );
    }
  }
  console.log(`  ${unit.label}: ${changes.join(', ')}`);
}

const base = sectionPath();
const chunks = packUnits(base, units);
const urls = chunks.map((chunk) => composeUrl(base, chunk));
console.log(
  `\n${urls.length} review URL(s). Open each, review the orange overrides, then Save:`,
);
urls.forEach((url, index) => {
  console.log(`\n  ${index + 1}. (${url.length} chars) ${url}`);
});
