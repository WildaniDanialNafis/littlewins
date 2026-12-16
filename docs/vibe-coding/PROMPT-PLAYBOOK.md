# Prompt Playbook — LittleWins

Copy a prompt, replace bracketed details, and attach the relevant source or repository context when needed.

## 1. Read-only codebase investigation

> Work only from this LittleWins archive. Read `AGENTS.md` first. Investigate [feature/bug]. Do not edit files. Trace the complete flow from UI through API/server logic to database and tests. List exact files/functions, current behavior, contracts, likely root cause, evidence, and unknowns. Do not assume behavior that is not supported by source.

## 2. Bug diagnosis

> Diagnose [observed bug] in the current LittleWins source. First reproduce or inspect the relevant tests and trace the full request/data flow. Separate confirmed facts from hypotheses. Identify the smallest root-cause fix and regression tests. Do not implement yet and do not change unrelated behavior.

## 3. Implementation plan

> Based on the investigation, prepare a minimal implementation plan for [requested outcome]. Include files to change, API/data contracts, role/ownership implications, database impact, tests, edge cases, acceptance criteria, and explicit non-goals. Stop before editing.

## 4. Implement one scoped change

> Implement only [approved change] in the current LittleWins archive. Follow `AGENTS.md`. Preserve existing workflows, auth/authorization, API contracts, schema, and unrelated UI. Add/update targeted tests. Do not touch production, remote repositories, secrets, or deployment. Afterward show the exact changed files and diff summary.

## 5. UI/UX refinement

> Refine [screen/component] for usability without redesigning unrelated areas. Inspect current shared components and responsive behavior first. Preserve product workflows and role-specific navigation. Improve hierarchy, form feedback, loading/empty/error states, keyboard access, focus, and responsive behavior only where evidence shows a problem. Add or update tests and report what visual validation actually ran.

## 6. API/backend change

> Implement [API behavior] using existing Route Handler, server validation, auth/role/ownership checks, and repository conventions. Inspect callers and tests first. Use parameterized SQL. Preserve response/error contracts unless explicitly approved. Add tests for success, invalid input, unauthenticated, wrong role, wrong owner, and relevant failure paths.

## 7. Database change

> Investigate [data/schema requirement]. Inspect base schema, all relevant migrations, repositories, constraints, triggers, and tests. First propose a forward-only migration and local fixture tests. Do not modify production or run production commands. Identify supported starting states, data preservation, concurrency, verification, and recovery requirements. Wait for approval before writing the migration.

## 8. Security review

> Review [auth/API/data flow] for authentication, authorization, ownership, input validation, SQL injection, rate limits, sensitive data exposure, cookies, and error leakage. Use source and tests as evidence. Do not weaken existing controls. Produce findings ranked by severity with file/function references and concrete remediation. Do not modify code yet.

## 9. Test failure investigation

> Investigate failing command [command] and failure [log]. Read the test and implementation. Determine whether the failure is a product bug, test bug, environment issue, or stale expectation. Do not delete/skip/loosen the test to get green. Propose a minimal fix and regression coverage before editing.

## 10. Refactoring

> Refactor [module] only after mapping its callers and behavior. Preserve observable behavior and API/data contracts. State the reason, measurable benefit, and risks. Add characterization tests where needed. Avoid unrelated cleanup and broad abstractions.

## 11. Release readiness

> Evaluate this exact archive for release readiness. Run only safe local checks. Separate PASS, FAIL, BLOCKED, and NOT RUN. Verify pinned runtime/dependency requirements, security audit, lint, typecheck, build, test suites, migration state assumptions, and deployment configuration. Do not access production or deploy. Never infer release readiness from a test-plan audit.

## 12. Final review

> Review the complete diff against the original request and `AGENTS.md`. Identify scope creep, behavior changes, missing tests, security/authorization regressions, data risks, accessibility/responsive regressions, generated files, and documentation inconsistencies. Do not edit; provide a prioritized review.
