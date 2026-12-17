# LittleWins — Session Start Checklist

Use this at the beginning of every AI-assisted coding session. The root `AGENTS.md` is mandatory; this checklist prevents important project and tool rules from being forgotten.

## Before editing code

- [ ] Read [`MASTER-VIBE-CODING-PROMPT.md`](MASTER-VIBE-CODING-PROMPT.md) as the compact session contract.
- [ ] Read root `AGENTS.md`.
- [ ] Read [AI-TOOLCHAIN-INTEGRATIONS.md](AI-TOOLCHAIN-INTEGRATIONS.md).
- [ ] Read [VIBE-CODING-WORKFLOW.md](VIBE-CODING-WORKFLOW.md).
- [ ] Confirm the live GitHub repository, base branch, task branch, latest commit SHA, and related pull request.
- [ ] Search Linear for an existing issue/project; create or update an issue for a substantive task.
- [ ] State the requested outcome, acceptance criteria, explicit non-goals, and production/data boundaries.
- [ ] For substantial work, invoke the installed Superpowers skills/workflow for planning, TDD, systematic debugging, and review; if its actions are not exposed in the current client, explicitly follow the documented equivalent and report that limitation.

## Before using an external API or toolchain

- [ ] Resolve the exact library in Context7, then query documentation for the version pinned by this repository.
- [ ] Confirm tool/API compatibility with `package.json`, `package-lock.json`, `.nvmrc`, and current source.
- [ ] For Figma work, identify the exact file/spec and read the required Figma skill first.
- [ ] For OpenAI API/SDK work, use OpenAI Developers only after its connection is verified; otherwise disclose that the connector is not connected.
- [ ] Never invent file IDs, project IDs, API credentials, secrets, or remote environment configuration.

## While implementing

- [ ] Trace the full flow: UI → client helper → route handler → auth/authorization → validation → domain/repository → D1 → response/UI state.
- [ ] Preserve role/ownership, API, database, validation, and UI contracts unless approved.
- [ ] Keep backend/domain fields in the existing snake_case convention where applicable.
- [ ] Use strict TypeScript; avoid `any`, unnecessary abstractions, and unrelated refactors.
- [ ] Add focused regression tests before or with the fix.
- [ ] Do not weaken test assertions, security checks, or release gates to get a green result.

## Before committing or submitting a PR

- [ ] Run targeted tests first, then the applicable dependency/security, lint, typecheck, build, and full test gates.
- [ ] Inspect generated files, snapshots, test artifacts, and local database state. Do not package host-specific generated state.
- [ ] Review `git diff` (or GitHub PR diff) for unrelated changes, secrets, generated output, and contract changes.
- [ ] Record exact PASS / FAIL / BLOCKED / NOT RUN counts.
- [ ] Update the related Linear issue and relevant Markdown docs.
- [ ] Use a GitHub task branch and PR. Do not push directly to `main`, merge, or deploy without explicit authorization.

## End-of-session handoff

Record:
1. Current branch and commit SHA.
2. Files changed and why.
3. Commands actually run and their results.
4. Known failures, blocked jobs, and unresolved risks.
5. Linear issue/project and GitHub PR links.
6. Whether the change is merged/deployed (never infer either from a successful test).
