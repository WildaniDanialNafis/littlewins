# AI Coding Instructions — LittleWins

This file is the mandatory entry point for AI coding assistants, conversational coding tools, and human contributors.

## 1. Source of truth

- For GitHub-first tasks, treat the current repository branch/commit explicitly identified by the user as the source of truth. Verify the repository, base branch, working branch, current commit SHA, and PR before editing.
- A release archive is a built artifact, not a substitute for the current GitHub source when the user asks to work directly in GitHub.
- Do not assume another archive, an old release note, a previous chat, or general framework knowledge matches the current source.
- Inspect the relevant implementation, callers, tests, schema, migrations, and current documentation before proposing or changing code.
- If two project documents conflict, prefer current source/configuration and the newest verified release record; report the conflict rather than silently guessing.
- When local logs are supplied, treat them as evidence for that exact checkout/environment; do not conflate them with GitHub Actions results from a different commit or runner.

## 2. Non-negotiable preservation rules

- Preserve existing product workflows, role boundaries, API contracts, data semantics, and UI behavior unless the user explicitly authorizes a change.
- Do not redesign or refactor unrelated modules while fixing a targeted issue.
- Do not change authentication, authorization, password hashing, session policy, database schema, migrations, production configuration, or deployment behavior as incidental cleanup.
- Do not remove validation, tests, guards, security headers, database constraints, triggers, or migration checks to make a command pass.
- Do not weaken TypeScript, ESLint, test assertions, runtime compatibility checks, or security gates.
- Do not use `npm install --force`, `npm audit fix --force`, hand-edit `package-lock.json`, or fabricate test results.
- Do not access or modify GitHub, production Cloudflare D1, Worker deployments, secrets, or external services unless the user explicitly asks for that operation.

## 3. Required workflow for every change

1. Read [MASTER-VIBE-CODING-PROMPT.md](docs/vibe-coding/MASTER-VIBE-CODING-PROMPT.md), then [SESSION-START-CHECKLIST.md](docs/vibe-coding/SESSION-START-CHECKLIST.md) and [AI-TOOLCHAIN-INTEGRATIONS.md](docs/vibe-coding/AI-TOOLCHAIN-INTEGRATIONS.md). The master prompt is the compact persistent operating contract; the linked documents remain the detailed source of truth.
2. Restate the requested outcome and identify explicit non-goals.
3. Verify GitHub source/branch/commit and search Linear for an existing issue when the task is substantive.
4. Inspect the current implementation and its dependencies before editing.
5. Trace the relevant user flow from UI to API to server/domain logic to repository/SQL and back.
6. Identify contracts: roles, ownership checks, validation, error behavior, data shape, and side effects.
7. Use Superpowers planning/TDD/debugging for substantial work and Context7 for current versioned external documentation.
8. Write a small implementation plan and list regression risks.
9. Add or update the narrowest appropriate tests first when practical.
10. Implement the smallest complete change; avoid speculative abstractions.
11. Run targeted tests, then relevant static audits and quality gates.
12. Inspect the final diff for unrelated changes, secrets, generated files, and accidental contract changes.
13. Update relevant Markdown/Linear records and report exactly what changed, what was tested, what failed, and what was not run.

## 4. Required response format

For substantial work, report:

- **Understanding:** requested behavior and constraints.
- **Evidence:** files/functions/schema/tests inspected.
- **Plan:** minimal sequence of changes.
- **Changes:** files changed and why.
- **Validation:** exact commands and pass/fail/blocked counts.
- **Risks / remaining work:** anything not proven.

Never say “all tests pass” unless the complete relevant test command actually ran and exited successfully. Distinguish a test-plan audit from execution of the plan.

## 5. Architecture boundaries

- UI routes and page composition live under `app/`.
- Reusable UI is under `components/`.
- Feature-specific code is under `features/`.
- Server-side authentication, password, rate-limit, and API concerns live under `lib/server/` and server-only modules.
- Database binding, SQL helpers, types, and repositories live under `lib/db/`.
- Base schema and seed data live under `db/`.
- Production migrations are tracked under `migrations-production/`; never rewrite an already-applied migration to change production state. Add a new forward migration when authorized and required.
- Tests live under `tests/`; audits and orchestration live under `scripts/`.

## 6. Data and security rules

- Enforce authentication and role/ownership authorization on the server, not only by hiding UI controls.
- Validate IDs, request bodies, enum values, and state transitions at the API/server boundary.
- Use parameterized SQL through the established database helpers/repositories; do not interpolate untrusted input into SQL.
- Keep secrets in environment/Cloudflare secret storage. Never print, commit, or request secrets in chat.
- Treat report/student data as sensitive. Avoid logging personal data or exposing it in errors.
- Preserve the existing password-hashing and session contracts; inspect `lib/server/auth.ts`, `lib/server/password.ts`, and related tests before touching auth.
- Never run a production write, migration, reset, rescue, or deployment command as part of an ordinary local fix.

## 7. UI and UX rules

- Preserve existing visual language and established role-specific navigation.
- Prefer semantic, accessible HTML and existing shared components.
- Preserve loading, empty, error, success, and disabled states.
- Avoid duplicate controls, unnecessary cards/borders, arbitrary spacing, one-off colors, and unrelated visual restyling.
- Check responsive layouts and keyboard/focus behavior for changed interactive components.
- Do not claim visual correctness without browser/visual validation.

## 8. Dependency and runtime rules

- `.nvmrc` is the runtime pin: Node.js 24.21.0.
- `package.json` pins npm 11.19.0 through `packageManager`.
- `.npmrc` enables strict engine enforcement.
- Use the repository's `npm run deps:security:refresh` workflow when dependency refresh is explicitly in scope and the pinned toolchain is available.
- Let npm generate the lockfile. Never hand-edit lockfile metadata.
- Run `npm ci` after a valid manifest/lockfile pair is prepared.

## 9. Production and migration safety

- Production database actions require explicit user authorization, a reviewed maintenance window, confirmed write pause, and a verified recovery point as required by the guarded scripts.
- Migration 0013 corrects derived activity average rounding and linked material compatibility ratings. Do not rerun 0011/0012 or restore an old Time Travel point as a shortcut.
- Time Travel restore is destructive; only follow a separately reviewed recovery plan.
- Deployment is forbidden while dependency, build, test, migration, or production verification gates are failing or blocked.

## 10. Stop and ask

Stop before editing if the task requires guessing a business rule, changing a protected contract, selecting between conflicting source versions, touching production, changing credentials, deleting user data, or performing an irreversible action. Ask one focused clarification and explain the risk.


## 11. AI toolchain and integrations

- The canonical connector register and usage rules are in `docs/vibe-coding/AI-TOOLCHAIN-INTEGRATIONS.md`. Read it before relying on GitHub, Context7, Superpowers, OpenAI Developers, Figma, or Linear.
- The compact persistent operating contract is `docs/vibe-coding/MASTER-VIBE-CODING-PROMPT.md`.
- Next.js 16.5 may create/update a managed agent-rules block inside `AGENTS.md` during `next dev`. Keep project-specific instructions outside the Next-managed block; do not delete or overwrite the file wholesale. Do not disable `agentRules` merely to suppress the startup notice; if configuration changes are considered, first verify the exact version behavior and preserve this custom contract.
- The mandatory start-of-session checklist is `docs/vibe-coding/SESSION-START-CHECKLIST.md`.
- These connectors are agent-side tools, not LittleWins runtime dependencies. Do not add them to `package.json` or application secrets unless a specific user-approved product feature actually requires an API integration.
- Re-verify connection state before claiming an integration is connected. Do not infer active access from this documentation alone.
- Use GitHub task branches and pull requests; never push directly to `main`.
- For Figma work, use the required Figma skill before the relevant Figma action and identify the target file/spec.
- Use Linear for substantive task tracking and keep its status synchronized with GitHub evidence.
- OpenAI Developers is reported installed/enabled by the plugin directory, but dedicated developer-documentation actions must be verified as callable before use. The separately available OpenAI Platform setup connector does not by itself prove documentation-search capability.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
