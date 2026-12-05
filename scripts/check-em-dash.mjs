#!/usr/bin/env node
// Reject em dashes in source, documentation, and public text.
//
// Em dashes tend to read as machine-written. Prefer a plain hyphen followed by
// a space: "word - word". The fixer writes "- " for every em dash except when
// one is already followed by whitespace, where it writes only "-" so the
// existing space is kept and no double space appears.
//
// Usage:
//   node scripts/check-em-dash.mjs         # report violations, exit 1
//   node scripts/check-em-dash.mjs --fix   # rewrite files in place

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const EM_DASH = '\u2014';

// Text formats that can end up in the site, the docs, or the tooling.
const TEXT_EXTENSIONS = new Set([
  '.cjs',
  '.css',
  '.htm',
  '.html',
  '.js',
  '.json',
  '.jsx',
  '.mjs',
  '.md',
  '.scss',
  '.svg',
  '.toml',
  '.ts',
  '.tsx',
  '.txt',
  '.webmanifest',
  '.xml',
  '.yaml',
  '.yml',
]);

// Generated or third-party trees, plus files whose text is not ours to edit.
const SKIP_DIRECTORIES = new Set(['.git', 'coverage', 'dist', 'node_modules']);
const SKIP_FILES = new Set(['LICENSE', 'package-lock.json']);

const fix = process.argv.includes('--fix');

function* textFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!SKIP_DIRECTORIES.has(entry.name)) {
        yield* textFiles(fullPath);
      }
      continue;
    }

    if (
      entry.isFile() &&
      !SKIP_FILES.has(entry.name) &&
      TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
    ) {
      yield fullPath;
    }
  }
}

function replaceEmDashes(text) {
  return text.replace(/\u2014(?=\s)/g, '-').replace(/\u2014/g, '- ');
}

function report(file, text) {
  const relative = path.relative(ROOT, file);
  let violations = 0;

  text.split('\n').forEach((line, lineIndex) => {
    for (
      let columnIndex = line.indexOf(EM_DASH);
      columnIndex !== -1;
      columnIndex = line.indexOf(EM_DASH, columnIndex + 1)
    ) {
      violations += 1;
      console.error(
        `${relative}:${lineIndex + 1}:${columnIndex + 1} em dash; use "- " instead`,
      );
    }
  });

  return violations;
}

let violations = 0;
let fixed = 0;

for (const file of textFiles(ROOT)) {
  const original = fs.readFileSync(file, 'utf8');
  if (!original.includes(EM_DASH)) {
    continue;
  }

  if (fix) {
    fs.writeFileSync(file, replaceEmDashes(original));
    fixed += 1;
    console.log(`fixed ${path.relative(ROOT, file)}`);
  } else {
    violations += report(file, original);
  }
}

if (fix) {
  console.log(`\nRewrote ${fixed} file(s).`);
  process.exit(0);
}

if (violations > 0) {
  console.error(`\n${violations} em dash(es) found. Run "npm run lint:fix".`);
  process.exit(1);
}

console.log('No em dashes found.');
