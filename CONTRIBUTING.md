# Contributing to SunderSeed

Thanks for helping improve SunderSeed. It is a 100% client-side, air-gapped
BIP-39 to SLIP-39 tool, so correctness and security matter more than feature
volume.

## Before you start

- Search existing issues and pull requests before opening a new one.
- For a large change or a new feature, open an issue first so the approach can
  be discussed.
- Do **not** report security vulnerabilities in a public issue. Follow
  [`SECURITY.md`](SECURITY.md) and use GitHub private vulnerability reporting.
- Never include real seed phrases, shares, or other secret material in issues,
  pull requests, screenshots, logs, or test fixtures.

## Development setup

Use Node.js 22, the version used by CI:

```bash
git clone https://github.com/lior21/SunderSeed.git
cd SunderSeed
npm install
npm run dev
```

## Making a change

1. Fork the repository and create a short-lived branch from `main`.
2. Make the change, add or update tests, and update the affected documentation.
3. Run the same gate as CI:

   ```bash
   npm run lint && npm test && npm run build
   ```

4. Commit with a conventional prefix: `feat:`, `fix:`, `docs:`, `ci:`, `test:`,
   or `chore:`.
5. Open a pull request against `main` and complete the checklist in the pull
   request template. Keep each pull request focused on one change.

Pull requests are squash-merged, so the pull request title should be a clear,
conventional commit message.

## Coding standards

- TypeScript strict mode must pass (`tsc -b`); avoid `any` unless there is a
  documented reason.
- `npm run lint` (oxlint plus the em dash check) must pass. React hooks rules
  are treated as errors. Use `npm run lint:fix` to apply automatic fixes.
- Do not use em dashes in code, comments, docs, or UI copy. The lint check
  rewrites each one as `- ` (or `-` when a space already follows).
- Follow the existing structure, naming, and style of the surrounding code.
- No network calls, telemetry, analytics, remote fonts, or remote assets. The
  Content Security Policy is `default-src 'none'` and `connect-src 'none'`.
- Use `@scure/bip39` and `slip39` for cryptography. Do not hand-roll crypto or
  randomness, and do not add native-crypto or network dependencies.
- Secrets stay in memory: never log, persist, or transmit seed phrases or
  shares.
- The single-file build must keep working from `file://`; verify with
  `npm run build`.
- `dist/` and `coverage/` are generated and gitignored. Do not edit or commit
  them.
- Do not hand-edit generated branding PNGs. Regenerate them with
  `npm run favicons` and `npm run og:image`.

## Tests

- Every behavior change needs a test. Tests live beside the code they cover
  (`src/*.test.ts`, `src/components/*.test.tsx`).
- Use property-based tests with `fast-check` for invariants and input-space
  coverage.
- `npm test` runs the suite; `npm run test:coverage` reports coverage.
- CI fails a pull request when lint, tests, or build fail, so no change is
  merged without a green run.

## Documentation

Update documentation in the same pull request when behavior, formats, commands,
URLs, or security guidance change. Relevant files include:

- `README.md` - features, formats, commands, Node version, stack, and badges.
- `.bestpractices.json` - the OpenSSF Best Practices self-assessment. After
  editing it, run `npm run bestpractices` and save the printed review URLs.
- `SECURITY.md` - scope, supported versions, reporting, and advisories.
- `index.html`, `public/site.webmanifest`, `public/sitemap.xml`,
  `public/robots.txt`, and `public/_redirects` - name, description, URL, and
  routing.
- `AGENTS.md` - the documentation map and repository rules.

Keep documentation and source comments in English.

## Reporting bugs and requesting features

Use [GitHub Issues](https://github.com/lior21/SunderSeed/issues). Include the
steps to reproduce, expected and actual behavior, browser and operating system,
and the affected commit or deployment date. Remove secrets from anything you
paste.

## Security

Report vulnerabilities privately through
[GitHub Security Advisories](https://github.com/lior21/SunderSeed/security/advisories/new).
See [`SECURITY.md`](SECURITY.md) for scope and response expectations.

## License

Contributions are accepted under the repository's existing license. See
[`LICENSE`](LICENSE) for the terms.
