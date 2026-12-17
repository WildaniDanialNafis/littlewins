# LittleWins — Vibe Coding Handbook

A practical operating manual for using ChatGPT or another coding assistant to understand, plan, implement, test, and review changes in this exact LittleWins archive.

## Mandatory starting point

1. [`MASTER-VIBE-CODING-PROMPT.md`](MASTER-VIBE-CODING-PROMPT.md) — compact, copy-ready instruction contract for every AI coding session.
2. [`SESSION-START-CHECKLIST.md`](SESSION-START-CHECKLIST.md) — checklist for every coding session.
3. [`AI-TOOLCHAIN-INTEGRATIONS.md`](AI-TOOLCHAIN-INTEGRATIONS.md) — verified connector state and how to use GitHub, Context7, Superpowers, OpenAI Developers, Figma, and Linear.
4. [`LOCAL-VALIDATION-HANDOFF-2026-12-17.md`](LOCAL-VALIDATION-HANDOFF-2026-12-17.md) — current local visual-regression evidence and safe diagnosis steps.

## Read order

3. [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) — what the application is and where code lives.
4. [`ARCHITECTURE.md`](ARCHITECTURE.md) — application layers and request/data flow.
5. [`DOMAIN-MODEL.md`](DOMAIN-MODEL.md) — roles, entities, and business boundaries.
6. [`DATABASE-AND-MIGRATIONS.md`](DATABASE-AND-MIGRATIONS.md) — D1 rules and migration safety.
7. [`AUTH-AND-SECURITY.md`](AUTH-AND-SECURITY.md) — auth and security constraints.
8. [`UI-UX-GUIDELINES.md`](UI-UX-GUIDELINES.md) — safe frontend changes.
9. [`TESTING-AND-QUALITY-GATES.md`](TESTING-AND-QUALITY-GATES.md) — commands and evidence standards.
10. [`VIBE-CODING-WORKFLOW.md`](VIBE-CODING-WORKFLOW.md) — end-to-end collaboration method.
11. [`PROMPT-PLAYBOOK.md`](PROMPT-PLAYBOOK.md) — ready-to-use prompts.
12. [`RELEASE-AND-OPERATIONS.md`](RELEASE-AND-OPERATIONS.md) — environment, preview, production boundaries.

Repository-wide mandatory rules are in [`../../AGENTS.md`](../../AGENTS.md).

## Latest audit

- [`INITIAL-AUDIT-2026-12-16.md`](INITIAL-AUDIT-2026-12-16.md) — evidence-based initial bug, security, and performance audit with prioritized remediation.

## How to use this handbook

- The root `AGENTS.md` is mandatory, even when the assistant already knows the project.
- Start with `SESSION-START-CHECKLIST.md` and verify current GitHub/Linear context.
- Use `AI-TOOLCHAIN-INTEGRATIONS.md` as the canonical tool map. Do not claim a connector is connected without re-verifying it.
- Work in small, reviewable changes. One issue or coherent feature slice per task.
- Require focused regression tests, relevant quality gates, and a final diff review.
- Keep decisions and unresolved questions in Linear or durable Markdown when they matter beyond the current chat.

## Project facts vs. assumptions

This handbook describes the current GitHub source on the task branch identified in the active PR, not an immutable archive. Current release validation evidence is recorded in the repository's latest GitHub Actions run and the release validation document. Historical archive-only reports remain historical records and must not override newer evidence.
