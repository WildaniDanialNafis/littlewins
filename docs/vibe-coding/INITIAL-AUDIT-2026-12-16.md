# LittleWins — Initial Bug, Security, and Performance Audit

**Audit date:** 2026-12-16  
**Source:** `littlewins-v136-v15.19.5.10-vibecoding-ready.tar.gz` only  
**Audit mode:** Source review, non-production static checks, isolated reproduction, and two scoped bug fixes  
**Source-code changes:** F-01 client-cache invalidation race and F-03 performance-baseline fail-open behavior fixed in the working archive; no database, schema, auth policy, or production changes.

## Executive summary

The archive has a substantial set of tests and static audits. The initial checks found 21 passing static audits and 135/135 JavaScript module syntax checks passing. After fixing F-01 and F-03 and adding regression coverage, the complete Node test set passed **127/127** in a diagnostic run under Node.js 22.16.0.

However, the application should **not** be considered release-ready. Three issues need attention:

1. **Resolved — client-side read-cache invalidation had an in-flight race across login/logout and mutations.** The race was reproduced, fixed, and covered by deterministic regression tests.
2. **High — the checked-in dependency manifest and lockfile do not satisfy the project's own security/runtime dependency contract.** The project's verification scripts require newer exact versions and a braces-depth-guard override that are absent from the archive.
3. **Resolved — the performance regression gate silently skipped throughput comparison when its baseline value was missing.** It now fails closed and has regression tests.
4. **Medium — current benchmark reports are absent, so current performance cannot be certified.**

The required release toolchain is unavailable in this audit environment: Node.js 22.16.0 / npm 10.9.2 are present, while the project pins Node.js 24.21.0 / npm 11.19.0. Dependency installation, online dependency audit, lint, typecheck, production build, Cloudflare preview, and the full D1/browser release pipeline remain unverified.

## Findings

### F-01 — In-flight client cache survives invalidation and can cross an auth boundary

**Severity:** High  
**Status:** RESOLVED in this working archive  
**Confidence:** Reproduced  
**Evidence:**

- `lib/client-api.ts:27-38` defines `getInFlight` and `loadAllInFlight`, but `invalidateClientReadCache()` clears only `getCache` and `loadAllCached`.
- `lib/client-api.ts:43-50` returns an existing in-flight GET for the same URL.
- `lib/client-api.ts:84-86` unconditionally caches a successful GET response; a mutation invalidates caches only after its response completes.
- `lib/client-api.ts:199-230` returns `loadAllInFlight` to every caller and does not reset it during cache invalidation.
- `components/auth/auth-provider.tsx:53` and `:62-65` call cache invalidation after login and logout.
- `app/api/bootstrap/route.ts` applies admin/teacher/student-specific data scopes; a stale admin bootstrap result is materially broader than a student result.

**Reproduction:** An isolated Node test started a delayed GET, completed a POST mutation (which invoked cache invalidation), then resolved the old GET. A subsequent GET returned `stale-before-mutation` from cache with only one GET network call. This demonstrates that invalidation can be undone by an older in-flight response.

**Impact:** During account switching, a new user's same-path request can join an old user's in-flight request, or an old response can repopulate a cache after login/logout invalidation. Since cache keys are URL-only and bootstrap data is role-scoped, this can expose stale data from the prior account in the same browser runtime. The same race can also show stale records after ordinary mutations.

**Implemented:** `lib/client-api.ts` now increments a cache generation during invalidation, clears both cached and in-flight maps, resets the bootstrap in-flight reference, and allows a response to write cache only when it belongs to the current generation. Promise cleanup checks identity before deleting shared in-flight state, so an older request cannot clear a newer request.

**Regression coverage:** Added deterministic tests in `tests/unit/client-api.test.mjs` and `tests/race/load-all-single-flight.test.mjs` covering mutation invalidation, old-response cache writes, bootstrap isolation, and promise cleanup across invalidation. The focused suites passed **32/32**; the complete unit/component/failure/property/race/security test set passed **125/125** under diagnostic Node.js 22.16.0. Relevant frontend integration/experience, backend static, and accessibility contract audits also passed.

Preserve server authorization; this is a client cache isolation fix, not a replacement for server-side access control.

### F-02 — Dependency security contract is not met by the archived manifest/lockfile

**Severity:** High / release blocker  
**Confidence:** Confirmed by project-owned verification scripts  
**Evidence:**

- `package.json` and `package-lock.json` contain Next.js `16.3.3`, `@next/eslint-plugin-next` `16.3.3`, `@opennextjs/cloudflare` `1.20.5`, and Wrangler `4.127.1`.
- `scripts/verify-security-dependencies.mjs` requires Next.js `16.3.8`, `@next/eslint-plugin-next` `16.3.8`, OpenNext Cloudflare `1.20.10`, and Wrangler `4.149.0`.
- The same verifier requires the `braces` override `npm:@dieub/braces-depth-guard@3.0.3-pn.3` and exact npm lifecycle-script allowlist entries.
- `scripts/cloudflare-runtime-compatibility-audit.mjs` independently blocks the current version pair.
- The captured dependency verification log reports all these contract mismatches.

**Impact:** Dependency/security verification and Cloudflare runtime compatibility gates fail. Historical release evidence also records 12 dependency advisories (10 high, 2 critical) on an earlier candidate, but that historical count is not a substitute for a fresh current `npm audit`.

**Recommended fix:** On the exact pinned Node/npm toolchain and with registry access, run the repository's guarded `npm run deps:security:refresh` workflow, then `npm ci`, `npm run deps:security:verify`, `npm run deps:verify`, and online `npm audit --audit-level=high`. Review the third-party braces-depth-guard backport provenance and generated lockfile diff. Do not hand-edit the lockfile, use `--force`, or deploy before all gates pass.

### F-03 — Performance regression gate silently skipped throughput comparison when baseline metric is absent

**Severity:** Medium  
**Status:** RESOLVED in this working archive  
**Confidence:** Confirmed from the checked-in data and implementation  
**Evidence:**

- `audit/performance-baseline.json` contains latency metrics but no `approxRps` value.
- `scripts/performance-regression-audit.mjs:31-36` converts the missing value to `NaN`.
- `scripts/performance-regression-audit.mjs:40-46` skips the comparison whenever the baseline value is non-finite or non-positive.
- The script otherwise treats `approxRps` as a higher-is-better metric, but this branch cannot currently compare it to the baseline.

**Impact:** A throughput regression can pass the baseline-comparison stage even when current RPS is available. The separate performance-quality audit still enforces a minimum absolute throughput threshold, but it does not replace a relative regression budget.

**Implemented:** `scripts/performance-regression-audit.mjs` now throws `PERFORMANCE_BASELINE_METRIC_MISSING:<metric>` instead of silently skipping a metric with no valid baseline. Added `tests/unit/performance-regression-audit.test.mjs` to prove throughput is compared when baselined and the audit fails closed when `approxRps` is missing. Both new tests pass.

A valid throughput baseline still needs to be established from fresh reproducible API/load benchmark reports; no baseline value was invented or copied from historical output.

### F-04 — Current performance evidence is missing/stale

**Severity:** Medium / validation blocker  
**Confidence:** Confirmed  
**Evidence:**

- `audit/performance/` contains no `full-api-*.json` or `realistic-load-*.json` reports.
- `scripts/performance-quality-audit.mjs` fails with `PERFORMANCE_BENCHMARK_REPORT_MISSING`.
- `scripts/performance-regression-audit.mjs` fails with `PERFORMANCE_CURRENT_METRICS_MISSING`.
- `audit/performance/latest-regression.json` is dated 2026-10-10 and cannot represent the current archive's performance without a new run.

**Impact:** Existing historical performance figures are not current proof. No optimization claim should be made from them.

**Recommended fix:** After dependency installation and local D1 preparation, run the full API and realistic-load benchmarks using the documented workload. Store new raw reports, validate quality thresholds, then compare against a compatible baseline.

## Checks executed in this audit

### Passed

- 21 static/project audits passed: backend static, frontend hydration, frontend experience, frontend table, production environment, dependency hygiene, auth crypto self-test, test harness, interactive accessibility contract, feature surface, dev-auth contract, backend scale, frontend integration, dev-auth environment, report search, performance/refactor structure, testing codebase, test plan, release artifact, production config, and testing lifecycle.
- JavaScript syntax checks: **135/135 passed** for `.mjs` files in `scripts/`, `tests/`, and `lib/`.
- Node tests after the scoped fixes: **127/127 passed** across unit, component, failure, property, race, and security suites under Node.js 22.16.0. This is diagnostic evidence, not the pinned release gate.
- Test plan: **54 jobs / 10 phases** structurally validated; this does not mean all 54 jobs ran.
- Isolated cache-race reproduction: reproduced stale cache repopulation after invalidation.

### Failed / blocked

- Cloudflare runtime compatibility audit: failed due to exact dependency version mismatch.
- Performance quality audit: failed because no current API/load benchmark report exists.
- Performance regression audit: failed because no current benchmark metrics exist.
- Runtime: current Node/npm do not match project pins (Node 24.21.0 / npm 11.19.0).
- `npm ci`, dependency refresh, fresh online `npm audit`, ESLint, TypeScript check, Next.js production build, OpenNext Cloudflare build/preview, full D1 integration, full browser/E2E, and release suite: not run in this environment.
- Production D1, secrets, GitHub, and deployment: not accessed.

Captured command logs are in `audit/initial-audit-2026-12-16/logs/`.

## Prioritized remediation sequence

1. **F-01 and F-03 are fixed:** retain the generation guard and fail-closed throughput check; verify again under the pinned Node.js 24.21.0 toolchain.
2. **Resolve F-02:** obtain Node.js 24.21.0 and npm 11.19.0, run the guarded dependency refresh, review the manifest/lockfile, then clean-install and run dependency/security gates.
3. **Establish F-04 evidence:** run fresh D1-backed API/load and browser performance tests, record results, and only then select optimizations based on measured bottlenecks.
5. Run the full release gates on the pinned toolchain; report any remaining blocked items without converting them into passes.

## Scope and safety

- Source changes are limited to `lib/client-api.ts`, `scripts/performance-regression-audit.mjs`, and regression tests in `tests/unit/client-api.test.mjs`, `tests/race/load-all-single-flight.test.mjs`, and `tests/unit/performance-regression-audit.test.mjs`. No schema, migration, auth policy, business logic, production config, or deployment changes were made.
- No GitHub or production Cloudflare resource was accessed.
- The current archive remains **not release-certified** until the blocked gates are run successfully.
