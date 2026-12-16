# Vibe Coding Workflow

A disciplined chat-first method for working with LittleWins. The assistant should behave like a careful software engineer, not a code generator that immediately edits files.

## Phase 1 — Understand

- Read `AGENTS.md` and relevant handbook pages.
- Identify the exact user-visible outcome.
- Identify what must not change.
- Inspect current source, tests, API contracts, schema, and relevant release notes.
- Ask one focused question if a business rule or destructive decision is unclear.

Deliverable: a concise evidence-based understanding and scope boundary.

## Phase 2 — Map the change

Trace the affected flow across UI, API, server logic, database, and tests. List the files likely to change and any adjacent contracts.

Deliverable: file map, data-flow summary, risks, and acceptance criteria.

## Phase 3 — Plan

Create a minimal plan with ordered steps. Identify tests to add/update before implementation. Keep unrelated refactors out of scope.

Deliverable: a small implementation plan and explicit non-goals.

## Phase 4 — Implement

- Make one coherent change at a time.
- Follow existing naming, typing, error, and repository conventions.
- Avoid broad rewrites and speculative abstractions.
- Keep business logic on the correct server boundary.
- Preserve auth, role checks, and data invariants.

Deliverable: a focused diff.

## Phase 5 — Verify

Run targeted tests first. Then relevant audits, lint, typecheck, build, and broader suites as the environment permits. Inspect logs and actual exit codes.

Deliverable: exact commands and results, with blocked/not-run items called out.

## Phase 6 — Review

Inspect the diff for:
- Unrequested files or formatting churn.
- Changed public API/data contracts.
- Weakened guards/tests/security.
- Missing loading/error/empty states.
- Accessibility/responsive regressions.
- Secrets, local DB files, build artifacts, or generated noise.

Deliverable: final review summary and remaining risks.

## Phase 7 — Document

Update documentation only when the behavior, architecture, setup, or operational procedure actually changed. Keep current instructions concise and move obsolete historical material to a history archive rather than leaving conflicting start guides.

## Definition of done

- Requested behavior is implemented.
- Scope and non-goals were respected.
- Relevant tests pass.
- Quality gates are accurately reported.
- No unauthorized production or remote operation occurred.
- Diff and documentation are reviewed.
- Remaining risks and unverified areas are explicit.
