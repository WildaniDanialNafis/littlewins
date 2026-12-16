# LittleWins — Vibe Coding Handbook

A practical operating manual for using ChatGPT or another coding assistant to understand, plan, implement, test, and review changes in this exact LittleWins archive.

## Read order

1. [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) — what the application is and where code lives.
2. [`ARCHITECTURE.md`](ARCHITECTURE.md) — application layers and request/data flow.
3. [`DOMAIN-MODEL.md`](DOMAIN-MODEL.md) — roles, entities, and business boundaries.
4. [`DATABASE-AND-MIGRATIONS.md`](DATABASE-AND-MIGRATIONS.md) — D1 rules and migration safety.
5. [`AUTH-AND-SECURITY.md`](AUTH-AND-SECURITY.md) — auth and security constraints.
6. [`UI-UX-GUIDELINES.md`](UI-UX-GUIDELINES.md) — safe frontend changes.
7. [`TESTING-AND-QUALITY-GATES.md`](TESTING-AND-QUALITY-GATES.md) — commands and evidence standards.
8. [`VIBE-CODING-WORKFLOW.md`](VIBE-CODING-WORKFLOW.md) — end-to-end collaboration method.
9. [`PROMPT-PLAYBOOK.md`](PROMPT-PLAYBOOK.md) — ready-to-use prompts.
10. [`RELEASE-AND-OPERATIONS.md`](RELEASE-AND-OPERATIONS.md) — environment, preview, production boundaries.

Repository-wide mandatory rules are in [`../../AGENTS.md`](../../AGENTS.md).

## Latest audit

- [`INITIAL-AUDIT-2026-12-16.md`](INITIAL-AUDIT-2026-12-16.md) — evidence-based initial bug, security, and performance audit with prioritized remediation.

## How to use this handbook

- Give the assistant `AGENTS.md` and the relevant handbook pages as context.
- Start each task with investigation only. Do not ask for implementation until evidence and scope are clear.
- Work in small, reviewable changes. One issue or coherent feature slice per task.
- Require tests and a final diff review.
- Keep a running list of decisions and unresolved questions in the task conversation or issue tracker.

## Project facts vs. assumptions

The handbook describes the uploaded V15.19.5.10 archive. It does not claim that the full release pipeline passed. See the archive-only validation report for exact executed checks and blockers.
