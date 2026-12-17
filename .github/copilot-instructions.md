# LittleWins — GitHub Copilot Instructions

Before proposing or changing code, read the repository root [AGENTS.md](../AGENTS.md), [master vibe-coding prompt](../docs/vibe-coding/MASTER-VIBE-CODING-PROMPT.md), [session checklist](../docs/vibe-coding/SESSION-START-CHECKLIST.md), [AI toolchain integrations](../docs/vibe-coding/AI-TOOLCHAIN-INTEGRATIONS.md), and the relevant [vibe-coding handbook](../docs/vibe-coding/README.md).

Non-negotiable rules:

- Inspect the current source, callers, tests, schema, migrations, and current docs before editing.
- Preserve product behavior, role/ownership boundaries, API/data contracts, validation, database semantics, and UI states unless explicitly approved.
- Use small, reviewable changes. Do not refactor unrelated code or invent abstraction layers.
- Use the pinned Node/npm toolchain: Node.js 24.21.0 and npm 11.19.0.
- Use Context7 for current, version-specific external documentation before changing library/framework/SDK/CLI integrations.
- For substantial work, follow Superpowers planning, TDD, systematic debugging, and review practices.
- Use Figma only with an identified target file/spec; use Linear for task/decision traceability when connected.
- Never commit secrets, private keys, local database state, `node_modules`, build output, or host-specific test snapshots.
- Never weaken tests/security gates to make CI pass.
- Do not access production D1, secrets, or deploy Workers without explicit authorization and the repository's production safeguards.
- Work on a task branch and submit a PR. Do not push directly to `main`.
- Report exact files changed and evidence-based PASS / FAIL / BLOCKED / NOT RUN results.

For the complete workflow and connector status, see [SESSION-START-CHECKLIST.md](../docs/vibe-coding/SESSION-START-CHECKLIST.md).
