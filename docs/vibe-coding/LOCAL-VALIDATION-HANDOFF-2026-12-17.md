# Local Validation Handoff — 2026-12-17

## Scope and evidence quality

This is a handoff of a user-provided local terminal log. It is not a GitHub Actions result. The exact local checkout SHA, operating-system/browser build, and full visual diagnostic JSON were not included in the retained handoff; therefore this record must not be generalized to other commits or environments.

## Observed result

- Local development server started successfully on `http://localhost:3001` (Next.js selected port 3001 because the default port was occupied).
- Dependency installation/security audit, lint, TypeScript, and production build were reported successful in that local run.
- The full test orchestrator reported one root failure: **Visual integrity/regression** on public route `/`.
- Checked-in visual baseline in the local archive: **4774 px**.
- Current measured page/main height in that local run: **4590 px**.
- Difference: **-184 px** (current render is shorter than that archive baseline).
- The GitHub task branch `security/littlewins-remediation-final` was independently inspected on 2026-12-17; its `audit/visual/baseline.json` records `main.h: 4590` for public route `/`. This means the local archive baseline and current GitHub branch baseline differ. A stale or differently sourced local archive is now the leading hypothesis, but the archive's originating commit has not yet been verified.
- The orchestrator summary was **47 PASS, 1 FAIL, 6 BLOCKED** (48/54 jobs executed). Six later jobs were reported **BLOCKED** because they depend on the failed visual job; they are not six independent test failures.

## Do not apply a blind baseline update

The visual test compares structural geometry and semantic signatures, not a pixel screenshot alone. The baseline file `audit/visual/baseline.json` is a versioned contract. Do not set `UPDATE_VISUAL_BASELINE=1`, edit the baseline JSON manually, delete the failing assertion, skip the visual job, or loosen comparison thresholds just to make the suite green.

A -184 px height difference (the current render is shorter than the local baseline) can be:
- an intentional content/layout change that needs review and an explicitly approved baseline update;
- an unintended UI regression;
- a local font/browser/rendering difference;
- an unstable or incomplete page snapshot;
- a mismatch between the checkout used for the local run and the branch whose baseline is being inspected.

The exact failure message was `VISUAL_REGRESSION_LAYOUT:public:/:main.h:baseline=4774:current=4590`. The evidence points first to a local archive/baseline provenance mismatch because the GitHub branch baseline currently reads 4590, but the local archive's source commit is not recorded. Do not change UI or baseline until the exact local archive and GitHub source are compared.

## Required diagnosis

From the exact checkout that produced the failure:

1. Confirm branch and commit:
   ```bash
   git status --short --branch
   git rev-parse HEAD
   ```
2. Confirm the local archive's baseline and compare it with the GitHub task branch baseline:
   ```bash
   grep -n -A12 '"route": "/"' audit/visual/baseline.json
   curl -fsSL https://raw.githubusercontent.com/WildaniDanialNafis/littlewins/security/littlewins-remediation-final/audit/visual/baseline.json -o /tmp/littlewins-github-visual-baseline.json
   diff -u audit/visual/baseline.json /tmp/littlewins-github-visual-baseline.json
   ```
   If the archive is not a Git checkout, record that explicitly; do not invent its source SHA. If the baseline differs, obtain the current CI artifact from the latest successful run and compare its source/baseline before changing application code.
3. Preserve and inspect the generated diagnostics:
   ```bash
   test -f audit/visual/latest-diff.json && cat audit/visual/latest-diff.json
   test -f audit/visual/latest-current.json && cat audit/visual/latest-current.json
   ```
4. Compare route `public:/` in `audit/visual/baseline.json` with the matching route in `audit/visual/latest-current.json`. Inspect:
   - `main` geometry and `scrollHeight`;
   - `visualSignature.headings`;
   - `visualSignature.actions`;
   - `visualSignature.regions`;
   - `visualSignature.contentLayout`;
   - `controls` count and route/title.
5. Open `http://localhost:3001/` in the same browser viewport and inspect the actual page. Identify which section contributes the extra height; do not infer the cause from the total height alone.
6. Check whether the current source intentionally added content or changed typography/spacing. Inspect relevant component CSS/Tailwind classes, responsive breakpoints, fonts, and parent layout.
7. Add a focused regression test or correct the underlying layout/test stabilization issue. Re-run the visual job through the repository's test orchestrator so it uses the intended shared-server environment.
8. Only if the visual change is intentional, reviewed, and approved, regenerate the baseline using the documented explicit baseline-update procedure and include the before/after evidence in the PR.

## Known runner behavior

- `npm run dev` and `npm run test:all` are separate processes. The full test orchestrator starts or uses its own shared server; a visible dev server on port 3001 is not proof that the visual suite tested that process.
- The visual script uses the shared server URL, normalizes the viewport using the existing baseline viewport, waits for fonts and three stable structural samples, and writes `latest-current.json` before comparison.
- The visual job has one retry for selected transient browser errors. A persistent geometry/signature mismatch is not a transient error and should be diagnosed, not retried indefinitely.
- Performance and final jobs downstream of the visual node can be blocked by the visual failure. Report only the root failure as FAIL and downstream jobs as BLOCKED.

## Separate GitHub CI evidence

At the time this handoff was written, GitHub PR #2 had a successful workflow run on commit `205997520824dc5b0983fe5070c77feeeeaa034d04f4b4146f5529f3b81807b5` (run #21, completed/success). A later workflow run #24 was in progress on commit `2d69298a98aa3e513ce819da75d0e4e5d9366fca3fecf98b3ab9006d2e090fd0`; later documentation-only commits may not have their own run. This is separate CI evidence and must not be conflated with the local archive. Always re-check the current PR head and run before relying on this statement.

- PR: https://github.com/WildaniDanialNafis/littlewins/pull/2
- Workflow run: https://github.com/WildaniDanialNafis/littlewins/actions/runs/49973232762

## Completion criteria

- Root cause is supported by source and diagnostic evidence.
- The actual UI is reviewed at the affected route/viewport.
- The smallest correct fix is implemented without weakening assertions.
- Targeted visual validation passes on the exact commit.
- The complete relevant suite is rerun; downstream blocked jobs are no longer blocked.
- Any baseline update is explicit, reviewed, and justified.
