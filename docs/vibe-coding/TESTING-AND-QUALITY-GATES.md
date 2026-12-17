# Testing and Quality Gates

## Runtime pins

- Node.js: `24.21.0` from `.nvmrc`.
- npm: `11.19.0` from `package.json` `packageManager`.
- `.npmrc` enables `engine-strict=true`.

Use the exact pinned runtime for release validation. A test run on a nearby Node/npm version may be useful diagnostic evidence, but it is not equivalent to the pinned release gate.

## Core commands

```bash
nvm use 24.21.0
npm run deps:security:refresh
npm ci
npm run deps:security:verify
npm run deps:verify
npm run audit:security
npm run lint
npm run typecheck
npm run build
npm run test:all
```

Important: dependency refresh is needed only when the current dependency/security contract requires it. Follow the release instructions; do not hand-edit the lockfile or force-install packages. The current `audit:security` script fails on low-or-higher advisories; require the log to show `found 0 vulnerabilities` for a zero-advisory result.

## Useful targeted commands

```bash
npm run auth:crypto-self-test
npm run test:backend:static
npm run test:frontend:hydration
npm run test:frontend:experience
npm run test:frontend:tables
npm run test:dev-auth-contract
npm run test:schema
npm run test:db:plans
npm run test:plan-audit
npm run test:codebase-audit
npm run test:failure
npm run test:property
npm run test:race
```

Check `package.json` for the current complete command list; scripts are the source of truth.

## Test categories

The repository contains unit, component, browser, failure, performance, property, race, and security tests, plus audits and orchestration scripts. Choose the narrowest relevant tests first, then run broader gates according to risk.

## Evidence vocabulary

- **PASS:** command actually ran and exited successfully.
- **FAIL:** command ran and found a failure or exited unsuccessfully.
- **BLOCKED:** command could not run because a prerequisite/environment was unavailable.
- **NOT RUN:** command was not attempted.
- **PLAN VALIDATED:** a test plan or harness was structurally checked; it does not mean its jobs executed.

Never convert `BLOCKED`, `NOT RUN`, or `PLAN VALIDATED` into `PASS`.

## Current archive-only evidence

See `audit/archive-only-validation/ARCHIVE-ONLY-REVALIDATION.md`. It records:
- 123/123 Node tests passed across 24 test files using bundled Node 24.11.1.
- 135/135 JavaScript syntax checks passed.
- 54-job/10-phase test plan audit passed (plan validation only).
- 132 test/audit scripts inspected.
- Selected static/security/accessibility audits passed.
- Exact pinned Node/npm dependency refresh was blocked; lint, typecheck, production build, Cloudflare preview, and full 54-job release suite were not run.

This evidence must not be described as full release validation.


## Visual regression baseline safety

- `audit/visual/baseline.json` is a versioned contract. A V1/V2 migration is validated in memory and must not rewrite the checked-in baseline merely because tests ran on a particular developer or CI machine.
- Persist a V3 baseline only after reviewing the generated snapshot and explicitly running `UPDATE_VISUAL_BASELINE=1` as part of an approved baseline update.
- `audit/visual/latest-current.json`, `audit/visual/latest-diff.json`, and `audit/visual/run-*.json` are environment-specific diagnostics. They must not be included in release archives.
- On a visual failure, inspect `latest-diff.json` and `latest-current.json` before changing the baseline. Never update the baseline simply to make CI green.

## Local test-run notes

- `npm run dev` runs local preparation and ensures **local-only** D1. The CLI output identifies the actual port. If port 3000 is occupied, Next.js may choose 3001; use the URL printed by Next.js.
- The current admin dashboard route is `/admin/dashboard`; a request to `/admin` may correctly return 404.
- `npm run test:all` starts/uses its own shared test server; do not assume it is testing the separate `npm run dev` process.
- When one visual job fails, later DAG-dependent performance/final jobs may be reported as BLOCKED. Report the root failure separately from downstream blocked jobs.
- A local run reported on 2026-12-17 had one visual-regression failure on public route `/`: local archive baseline `main.h=4774`, current measured `main.h=4590` (delta `-184`), followed by six dependency-blocked jobs. The exact error was `VISUAL_REGRESSION_LAYOUT:public:/:main.h:baseline=4774:current=4590`. The GitHub task branch baseline was separately read as `main.h=4590`, so the leading hypothesis is a stale/differently sourced local archive, not a proven UI regression. The local archive SHA and matching `latest-diff.json` were not included. Do not call this a CI failure or change the baseline/UI until source provenance is compared. See [LOCAL-VALIDATION-HANDOFF-2026-12-17.md](LOCAL-VALIDATION-HANDOFF-2026-12-17.md).
