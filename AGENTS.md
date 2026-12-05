# AGENTS.md

SunderSeed is a 100% client-side, air-gapped BIP-39 ↔ SLIP-39 tool.

## Before finishing

`npm run lint && npm test && npm run build` - CI gate on every PR and deploy; all must pass.

## Keep docs in sync

- `README.md` - features, formats, commands, Node version, stack, deps, badges.
- `CONTRIBUTING.md` - contribution process, coding standards, test policy, docs/security rules.
- `.github/pull_request_template.md` - PR checklist (tests, docs, CI, security).
- `.bestpractices.json` - every criterion it cites (tests, CI, lint/type, build, crypto, release, license, security).
- `SECURITY.md` - scope, supported versions, reporting, advisories.
- `index.html`, `public/site.webmanifest` - name, tagline, description, URL, features.
- `public/sitemap.xml`, `robots.txt`, `_redirects`, `canonical`/`og:url` - URL or routing.
- `docs/branding/*` - logo/tagline; regenerate `npm run favicons` and `npm run og:image`; never hand-edit PNGs.
- `package.json`, `package-lock.json` - scripts, deps, Node.
- `LICENSE` - also `package.json`, `README.md`, bestpractices license entries.
- `AGENTS.md` - when this map changes.

## `.bestpractices.json`

- **Source of truth**, not a mirror. Paired `<criterion>_status` / `_justification`; statuses are `Met`, `Unmet`, `N/A`.
- A change affecting a criterion → update status + justification in the same commit; cite real paths/commands/URLs.
- Never hardcode versions, tags, SHAs, dates, counts, or coverage. Describe the mechanism and link to a live view.
- Every passing criterion must be answered: `Met`, `Unmet`, or `N/A` (only where N/A is allowed). Do not use `?`/unknown - it means "not assessed", not `Unmet`, and `npm run bestpractices` rejects it.
- After editing, run `npm run bestpractices` from a clean, up-to-date `main` checkout, open the printed review URL(s), review the orange overrides, and Save. The command diffs the file against <https://www.bestpractices.dev/projects/17199.json>; `reanalyze=1` does not overwrite existing values, so it is not used.
- The URL mechanism cannot reset a status to `?`; clear that field manually if it is ever needed.
- The remaining `Unmet` criteria are the license criteria and `release_notes`; revisit them if the license or release-notes process changes.

## Rules

- Tests beside code (`src/*.test.ts`, `src/components/*.test.tsx`); add them for behavior changes. `fast-check` = property tests.
- No network, telemetry, analytics, remote fonts, or remote assets. CSP: `default-src 'none'`, `connect-src 'none'`.
- Use `@scure/bip39` and `slip39`; no hand-rolled crypto/randomness, no native-crypto or network deps.
- Secrets stay in memory: never log, persist, or transmit them.
- Single-file build must run from `file://`; verify with `npm run build`.
- `dist/`, `coverage/` are generated and gitignored; don't edit or commit.
- `package.json` `version` is not the release version (deploy tags it); don't sync it.
- CI uses Node 22; keep `README.md` aligned.
- No em dashes in code, comments, docs, or UI copy; `npm run lint` rejects them and `npm run lint:fix` rewrites them as `- `.
- Conventional commit prefixes: `feat:`, `fix:`, `docs:`, `ci:`, `test:`, `chore:`.
