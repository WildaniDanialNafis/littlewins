# V15.19.5.10 — Validation Record

## Checks completed during archive preparation

- Focused migration/reconciliation tests: **20/20 passed** under the available Node.js 22.16.0 runtime.
- JavaScript syntax checks: migration inventory, reconciliation contract, and production reconciliation script passed `node --check`.
- SQLite migration simulation: reproduced the legacy integer-division result (`4`) and confirmed migration 0013 corrected the activity rating to `5` and synchronized its linked material rating to `5`.
- Test plan audit: PASS — 54 jobs, 10 phases, dependency/resource/retry contracts validated.
- Testing codebase audit: PASS — 132 testing/audit scripts audited.
- Production environment consistency audit: PASS.
- Dependency hygiene audit: PASS.
- Release artifact audit: PASS.

## Required on the target machine

The full Node 24.21.0 quality suite has not been run for this exact merged archive in the archive-preparation environment. Before production changes, run `npm run deps:security:verify`, `npm run deps:verify`, `npm run audit:security`, `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run test:all` on the target machine.

No production migration or deployment was executed while preparing this archive. Do not continue to production writes if any local gate fails.


## Archive-only independent revalidation — 2026-12-16

A separate revalidation was performed directly against the uploaded archive using the bundled Node.js v24.11.1 runtime (not the pinned v24.21.0 release runtime):

- Combined Node test suites: **123/123 passed** across 24 test files (112 unit, 2 component, 2 failure, 1 property, 1 race, 5 security).
- JavaScript syntax: **135/135 `.mjs` files passed** across `scripts/`, `tests/`, and `lib/`.
- Test-plan audit: PASS — 54 jobs / 10 phases; this validates the plan, not execution of the full suite.
- Testing-codebase audit: PASS — 132 scripts inspected.
- Backend static, frontend hydration, frontend experience, production environment consistency, dependency hygiene, auth crypto, release artifact, test harness, interactive accessibility, feature surface, frontend table, and dev-auth contract audits: PASS.

The full release pipeline remains blocked, not passed. The available npm is 10.9.2 rather than the required 11.19.0; the archive has no `node_modules`; the npm cache is empty; and registry DNS was unavailable. The release dependency refresh correctly refused to modify package files. The dependency pins/lockfile remain at their supplied versions until the prescribed npm 11.19.0 refresh can be run. Lint, typecheck, production build, Cloudflare preview, and the full 54-job suite were not run. See `audit/archive-only-validation/ARCHIVE-ONLY-REVALIDATION.md` and its logs for the exact results.

## Final GitHub Actions release validation — 2026-12-17

This section supersedes the earlier environment-limited status above. The earlier sections are retained as historical records of the initial archive-only review.

Validated on the remediation branch with the pinned release toolchain:

- Node.js: **v24.21.0**.
- npm: **11.19.0**.
- Dependency refresh and clean `npm ci`: **PASS**.
- Dependency contract, including the braces depth guard and the patched Terser override `5.51.4`: **PASS**.
- Full npm security audit with `--audit-level=low`: **PASS — 0 vulnerabilities**.
- ESLint: **PASS**.
- TypeScript: **PASS**.
- Next.js 16.5.2 production build: **PASS**.
- OpenNext Cloudflare production build and preview smoke: **PASS**.
- Full release suite: **54/54 jobs passed; 0 failed; 0 blocked**. One accessibility journey recovered on retry and passed.
- Release archive: **PASS** — archive listing, required manifest/lockfile presence, extraction smoke check, generated-directory exclusion, and SHA-256 checksum generation all passed.
- The generated release archive and checksum were uploaded as GitHub Actions artifact `littlewins-v136-v15.19.5.10-security-remediated` (artifact ID `17077350883`, workflow run ID `49966876366`).

The full dependency audit is now configured to fail on low-or-higher advisories. The Terser transitive dependency is pinned to patched version `5.51.4`; the independent audit reported zero vulnerabilities.

No production D1 writes, secrets access, or deployment were performed. These results certify the tested CI build and release package, not a production deployment.
