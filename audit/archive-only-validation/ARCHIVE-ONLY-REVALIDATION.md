# LittleWins V15.19.5.10 — Archive-only revalidation

**Date:** 2026-12-16  
**Source:** `littlewins-v136-v15.19.5.10-rating-rounding-fix.tar.gz`  
**Source SHA-256:** `2e036549e73b0d639b42d6cc9986eda33d709e9a8cd87dd0c38fffabc9fc9e8c`  
**Scope:** Uploaded archive only. No GitHub repository, remote design file, production database, or deployment target was used.

## Result at a glance

- **123/123 tests passed** across all 24 `.test.mjs` files in `tests/*/`, executed together with the bundled Node.js v24.11.1 runtime.
- **135/135 JavaScript module syntax checks passed** for `scripts/`, `tests/`, and `lib/`.
- Test-plan audit: PASS — 54 jobs across 10 phases. This validates the plan; it does **not** mean the 54-job full suite ran.
- Testing-codebase audit: PASS — 132 testing/audit scripts inspected.
- Backend static, frontend hydration, frontend experience, production environment consistency, dependency hygiene, auth crypto, release artifact, test harness, interactive accessibility, feature surface, frontend table, and dev-auth contract audits: PASS.

## Test suites actually executed

| Suite | Tests | Result |
|---|---:|---|
| Unit | 112 | PASS |
| Component | 2 | PASS |
| Failure | 2 | PASS |
| Property | 1 | PASS |
| Race | 1 | PASS |
| Security | 5 | PASS |
| **Total** | **123** | **123 PASS / 0 FAIL** |

The combined test output is in `logs/combined-node-test-suites.log`.

## Release blockers that remain unresolved

These could not be safely repaired inside this environment:

1. The archive requires Node.js **24.21.0** and npm **11.19.0**. Available runtimes were Node.js **24.11.1** (bundled with Playwright) and npm **10.9.2**. Node 24.11.1 was sufficient to execute the isolated Node test files, but it is not the exact pinned release runtime.
2. `scripts/refresh-security-dependencies.mjs` correctly refuses to run unless npm 11.19.0 is present. Its Node 24.11.1 precheck reported `npm@11.19.0 is required; found npm@10.9.2` before changing either manifest or lockfile.
3. The environment has no `node_modules` and an empty npm cache. DNS resolution for `nodejs.org` failed, so the required runtime/dependency packages could not be downloaded. The full runtime preflight therefore reported missing `next`, `tsc`, `eslint`, and `wrangler` binaries.
4. The current manifest and lockfile still pin Next.js 16.3.3, @next/eslint-plugin-next 16.3.3, OpenNext Cloudflare 1.20.5, and Wrangler 4.127.1. The archive's own security refresh script and verifier require 16.3.8, 1.20.10, 16.3.8, and 4.149.0 respectively, plus the scoped braces depth-guard override and exact npm lifecycle-script allowlist.
5. Because dependencies were not installed, lint, TypeScript typecheck, production build, Cloudflare preview smoke, and the full 54-job integration/browser/performance suite were **not run**.

The dependency lockfile was **not hand-edited**. The project explicitly requires npm to generate a consistent manifest/lockfile pair; editing only lock metadata would create an untrustworthy release artifact. Application dependency pins were therefore left unchanged.

## Complete the release validation on the pinned toolchain

On a machine that has Node.js 24.21.0, npm 11.19.0, and registry access, run from the project root:

```bash
set -euo pipefail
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

Require the project's documented summary: `PASS 54 FAIL 0 BLOCKED 0 EXECUTED 54/54`. If any gate fails, do not proceed to production reconciliation or deployment.

## Production boundary

No production D1 database operation, production migration, Cloudflare secret, Worker deployment, or remote write was executed. The guarded migration 0013 procedure remains a separate operator action after all release gates pass and a maintenance/write window is confirmed.

## Archive modification summary

Only this revalidation report and its captured test/audit logs were added under `audit/archive-only-validation/`, together with the update to `TEST-RESULTS-V15.19.5.10.md`. No application source, business logic, authentication policy, schema, or migration file was changed.
