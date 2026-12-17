# LittleWins — AI Toolchain & Plugin Integrations

Last verified: **2026-12-17**  
Repository: [WildaniDanialNafis/littlewins](https://github.com/WildaniDanialNafis/littlewins)  
Linear project: [LittleWins — Vibe Coding & Integrations](https://linear.app/wildaninafis/project/littlewins-vibe-coding-and-integrations-64db52b80b01)

This document is the canonical map for AI-assisted development integrations. Read it together with the repository-root `AGENTS.md` and [SESSION-START-CHECKLIST.md](SESSION-START-CHECKLIST.md).

## 1. Important distinction

These are **ChatGPT/agent-side integrations and workflows**, not dependencies inside the LittleWins Next.js application. Do not add plugin names, connector packages, API tokens, or credentials to `package.json`, `.env*`, Cloudflare bindings, or application runtime code just to make an assistant use these tools.

An integration is only "connected" when its connector can be called successfully in the current session. The status table below is a point-in-time record, not a permanent guarantee. Re-check access before claiming that a connection is active.

## 2. Verified integration register

| Tool / service | State verified 2026-12-17 | Role in LittleWins | Required use |
|---|---|---|---|
| GitHub | Connected; repository access verified, including push/admin permission | Source of truth for source, branches, PRs, commits, CI, artifacts | Use the repository and current branch/commit. Make changes on a task branch and submit a PR; do not write directly to `main`. |
| Context7 | Available and callable | Current documentation for frameworks, libraries, SDKs, APIs, and CLIs | Resolve the exact library ID first, then query documentation for the version pinned by the project. |
| Superpowers | Installed and enabled; plugin directory reports `installed: true` | Development methodology: planning, TDD, debugging, and collaborative review | Invoke its skills/workflow for substantial tasks. If a client does not expose a Superpowers action, follow the equivalent documented method and disclose the limitation. |
| OpenAI Developers | Plugin directory reports installed/enabled; OpenAI Platform account connector also responds. Dedicated OpenAI Developers documentation actions are not exposed in this session's tool surface. | OpenAI API, SDK, model, and agent development guidance | Use the dedicated developer tools when exposed. Otherwise use official OpenAI documentation and the available Platform setup tools; never claim a docs connector call occurred if it did not. |
| Figma | Connected and verified; account can access Code Layers | Design source, design-system context, specs, prototypes, and design-to-code handoff | Use only the specific file/spec the task identifies. Read the required Figma skill before the corresponding Figma action. |
| Linear | Connected and verified; workspace `wildaninafis`, team `WIL` | Backlog, implementation decisions, task status, and review tracking | Keep relevant issues/project status aligned with GitHub branches and PRs. |

### Connection checks

- GitHub: repository metadata and branch/PR/Actions resources were read successfully.
- Context7: its library-resolution and documentation-query tools are available.
- Superpowers: exact plugin reference `plugins~Plugin_60aea7460bd4819199fd97a9553a5e12` is reported installed and enabled by the plugin directory.
- Figma: authenticated identity/plan lookup succeeded and Code Layers access is enabled.
- Linear: workspace and team lookup succeeded; the LittleWins project was created and linked to the GitHub repository and remediation PR.
- OpenAI Developers: plugin search reports `installed: true` and `status: ENABLED`; however, the current callable OpenAI tool surface exposes Platform key-setup actions, not a general developer-docs search action. Treat documentation retrieval as unavailable until a dedicated action is callable. OpenAI Platform connection metadata is present separately.

## 3. Canonical workflow by tool

### GitHub — source control and delivery

1. Confirm repository: `WildaniDanialNafis/littlewins`.
2. Identify the exact base branch, task branch, current commit SHA, and open PR. Do not assume the local archive or an old chat snapshot is the newest source.
3. Inspect the relevant source files, callers, migrations, tests, and current documentation before editing.
4. Make coherent changes on a task branch. Preserve the existing PR when the task belongs to that PR.
5. Run CI and inspect job steps/logs, not only the green badge.
6. Review the final diff and changed-file list. Keep secrets, local state, generated files, and unrelated formatting out of commits.
7. Do not merge PRs, push directly to `main`, deploy, or change production resources unless the user explicitly authorizes that specific action.

### Context7 — current technical documentation

Use this before writing or changing code that depends on a library/framework/SDK/API/CLI whose current behavior matters.

1. Call library resolution using the official library name.
2. Choose the authoritative result with the right package and version.
3. Query one precise topic at a time. Pass the actual project version from `package.json`, `package-lock.json`, or `.nvmrc`.
4. Use the returned documentation to guide implementation; do not copy a generic example without adapting it to LittleWins' architecture and security boundaries.
5. Record any significant version-specific decision in the PR or relevant documentation.

Current pinned stack to use for Context7 lookups: Node.js **24.21.0**, npm **11.19.0**, Next.js **16.5.2**, React **19.2.8**, TypeScript **5.9.3**, OpenNext Cloudflare **1.21.1**, and Wrangler **4.174.0**. The manifest and lockfile are the final source for dependency versions. Verification note: the Context7 resolver accepted `/vercel/next.js`, but its 16.5.2 query reported that this exact version was not indexed and served current documentation instead. Treat such results as useful current guidance, not proof of exact 16.5.2 behavior; cross-check version-sensitive details against the lockfile and official versioned release notes. The current docs describe `agentRules` as a managed block in `AGENTS.md`: `next dev` updates that block and preserves surrounding content; setting `agentRules: false` removes only the managed block. Do not disable it simply to hide the startup notice, and keep custom LittleWins instructions outside the managed block.

### Superpowers — engineering method

For substantial work, invoke the installed Superpowers skills in this order where applicable:

1. `using-superpowers` at session start.
2. `brainstorming` before designing new behavior or product scope.
3. `writing-plans` for multi-step requirements; save the plan under `docs/superpowers/plans/YYYY-MM-DD-<feature>.md`.
4. `executing-plans` for inline execution, or `subagent-driven-development` when independent subagent execution is available and appropriate.
5. `systematic-debugging` before proposing a fix for any failure or unexpected behavior.
6. `test-driven-development` before implementing a bug fix or feature.
7. `requesting-code-review` before a substantial merge-ready change.
8. `verification-before-completion` before making any completion/pass claim.

If a skill is not exposed in a client, state that limitation and use the documented equivalent; do not claim that the skill was invoked.

For substantial work, the engineering sequence is:

1. **Plan:** inspect the problem, identify scope/non-goals, and write an evidence-based plan.
2. **TDD:** add or adjust the narrowest failing regression test before the fix when practical.
3. **Implement:** make the smallest complete change; retain the current API, behavior, roles, data model, and security controls unless explicitly approved.
4. **Debug systematically:** reproduce, isolate, inspect evidence, test one hypothesis at a time, and preserve failure logs.
5. **Review:** inspect the diff for side effects, test weakening, secrets, and scope creep.
6. **Verify:** run targeted checks, then the full applicable quality gates.
7. **Report:** distinguish PASS, FAIL, BLOCKED, and NOT RUN.

Do not claim that installing Superpowers inside the app is required. It is an agent workflow, not a LittleWins runtime dependency.

### Figma — design source and design-to-code

Use Figma when the request includes a concrete Figma file, component, spec, prototype, or design-system change.

- Before any `use_figma` action, read `figma-use`.
- For a Figma spec/brief/PRD, read `figma-spec`.
- For FigJam, read `figma-use-figjam`.
- For native prototype interactions, read `figma-add-prototyping`.
- For diagrams, read `figma-generate-diagram`.
- For SwiftUI/iOS work, read `figma-swiftui`.
- For design-to-code implementation, read `figma-design-to-code` before retrieving design context.
- Inspect the actual file and relevant components/variables before implementing. Prefer existing design-system tokens and components.
- Do not invent a Figma file ID, create a parallel design file, or modify a design file unless the user has identified the target or authorized creation.

Implementation should preserve the existing LittleWins visual identity, responsive behavior, accessibility, and component contracts. A Figma design does not override backend authorization or product business rules.

### Linear — planning and traceability

Workspace: `wildaninafis`  
Team: `WIL`  
Project: [LittleWins — Vibe Coding & Integrations](https://linear.app/wildaninafis/project/littlewins-vibe-coding-and-integrations-64db52b80b01)

- Create or update an issue for a meaningful feature, bug, or security task.
- Include the observed behavior, expected behavior, acceptance criteria, evidence, non-goals, and test plan.
- Link the relevant GitHub branch/PR and Figma file/spec when present.
- Keep status aligned with reality: do not mark an issue complete before implementation and required verification pass.
- Record decisions in issue comments or project documents rather than relying on chat history alone.
- Do not create duplicate projects/issues; search first.

### OpenAI Developers — OpenAI API and agent work

This connector is currently pending the user's connection. After it is connected:

- Use it for OpenAI API/SDK/model/agent questions and implementation guidance.
- Verify current API names, supported parameters, authentication patterns, tool/function calling, structured outputs, and safety guidance.
- Keep API keys in server-side secret storage only. Never expose keys in client code, logs, prompts, GitHub, or Markdown documentation.
- Add OpenAI SDK dependencies only when a concrete LittleWins feature requires them and the user has approved that feature.
- Do not claim this connector is active until a real call succeeds.

## 4. Standard task flow

For any multi-file or architecture-sensitive task:

1. Read root `AGENTS.md` and [SESSION-START-CHECKLIST.md](SESSION-START-CHECKLIST.md).
2. Verify GitHub repository/branch/commit and search Linear for an existing issue.
3. Use Superpowers planning and TDD; identify the exact acceptance criteria.
4. Use Context7 for current versioned technical docs when code depends on external APIs.
5. Use Figma only when a design source is in scope; identify the target file/spec first.
6. Implement narrowly and keep production access out of scope.
7. Run targeted tests, lint, typecheck, build, and the complete suite as required.
8. Inspect GitHub Actions logs and artifacts. Do not rely on status summaries alone.
9. Update Linear and relevant Markdown docs.
10. Submit/revise a GitHub PR and report exact validation evidence. Do not merge or deploy without explicit authorization.

## 5. Current permission posture (2026-12-17)

- GitHub and Linear app-specific permissions are currently **Allow all actions**. This is elevated risk: the connector may read and write without prompting. Prefer changing each to **Allow read actions / ask before writes** in ChatGPT app permissions if the user wants a safer default. Do not change permission settings without explicit instruction.
- Figma follows the global low-risk permission setting.
- Never treat a connected account as authorization for production data, secrets, destructive actions, merge, or deployment.

## 6. Security and permission boundaries

- Treat connectors as privileged tools. Use the smallest required access.
- Never paste or commit API keys, OAuth tokens, passwords, private SSH keys, recovery codes, database IDs, or production secrets.
- A connected GitHub or Cloudflare tool does not grant permission to mutate production resources.
- No production D1 writes, migration execution, reset/rescue, or Worker deployment during ordinary coding tasks.
- No direct push to `main`; use a PR.
- A green CI run proves only the exact commit and checks executed by that workflow. It does not prove that production is deployed or that untested environments are safe.

## 7. Updating this document

After a connection is added, removed, or its permissions materially change:

1. Re-verify the connector in the current session.
2. Update the state table with the date and actual evidence.
3. Update the workflow only for capabilities that are confirmed available.
4. Never store tokens or account secrets in this file.

If a future assistant is unsure which tool to use, it must read this document first and use the connected service's native connector rather than inventing an integration.
