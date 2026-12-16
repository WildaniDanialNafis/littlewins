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

Important: dependency refresh is needed only when the current dependency/security contract requires it. Follow the release instructions; do not hand-edit the lockfile or force-install packages.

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
