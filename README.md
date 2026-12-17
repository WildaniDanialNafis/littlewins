# LittleWins V136 — V15.19.5.10

LittleWins is a role-based learning/reporting application built with Next.js App Router, React, TypeScript, Cloudflare Workers/OpenNext, and Cloudflare D1.

## Start here

1. Read [`AGENTS.md`](AGENTS.md) before asking an AI coding assistant to inspect or change this repository.
2. Read [`docs/vibe-coding/MASTER-VIBE-CODING-PROMPT.md`](docs/vibe-coding/MASTER-VIBE-CODING-PROMPT.md) as the permanent AI operating contract.
3. Read [`docs/vibe-coding/SESSION-START-CHECKLIST.md`](docs/vibe-coding/SESSION-START-CHECKLIST.md) before every AI-assisted coding session.
4. Read [`docs/vibe-coding/AI-TOOLCHAIN-INTEGRATIONS.md`](docs/vibe-coding/AI-TOOLCHAIN-INTEGRATIONS.md) for verified GitHub, Context7, Superpowers, OpenAI Developers, Figma, and Linear integration rules.
5. Read [`docs/vibe-coding/README.md`](docs/vibe-coding/README.md) for the complete AI-assisted development guide.
6. Read [`V15.19.5.10-FULL-ARCHIVE-START-HERE.md`](V15.19.5.10-FULL-ARCHIVE-START-HERE.md) for the release-specific setup and production boundary.
7. Read [`docs/vibe-coding/PROJECT-CONTEXT.md`](docs/vibe-coding/PROJECT-CONTEXT.md) for architecture, domain areas, and repository map.

## Current release facts

- Archive: V136 / V15.19.5.10.
- Runtime pin: Node.js 24.21.0 (`.nvmrc`); package manager pin: npm 11.19.0 (`package.json`).
- Framework: Next.js 16.5.2, React 19.2.8, TypeScript 5.9.3.
- Deployment architecture: OpenNext Cloudflare 1.21.1 + Wrangler 4.174.0 on Cloudflare Workers + Cloudflare D1.
- Production migrations: `migrations-production/0001_initial.sql` through `0013_correct_activity_average_rating_rounding.sql`.
- The latest archive-only validation report is [`audit/archive-only-validation/ARCHIVE-ONLY-REVALIDATION.md`](audit/archive-only-validation/ARCHIVE-ONLY-REVALIDATION.md).

## Current development and validation status

- Active remediation work is on `security/littlewins-remediation-final` and tracked in [Pull Request #2](https://github.com/WildaniDanialNafis/littlewins/pull/2). It is not merged into `main`.
- The pinned release toolchain is Node.js 24.21.0 and npm 11.19.0.
- A prior GitHub Actions run verified npm audit at zero vulnerabilities, lint, typecheck, Next.js build, Cloudflare preview, and 54/54 release jobs. That run exposed a release-packaging flaw: a legacy visual baseline was being rewritten from the CI browser environment and then included in the archive.
- The remediation branch now keeps legacy baseline migration in memory and excludes generated visual snapshots from release archives. The post-fix CI run is the authoritative verification for these latest changes; do not use an earlier artifact as proof of the post-fix state.
- No production D1 write, migration, secret access, Worker deployment, or production release is implied by CI success.
# littlewins
# littlewins
# littlewins
