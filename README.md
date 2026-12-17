# LittleWins V136 — V15.19.5.10

LittleWins is a role-based learning/reporting application built with Next.js App Router, React, TypeScript, Cloudflare Workers/OpenNext, and Cloudflare D1.

## Start here

1. Read [`AGENTS.md`](AGENTS.md) before asking an AI coding assistant to inspect or change this repository.
2. Read [`docs/vibe-coding/README.md`](docs/vibe-coding/README.md) for the complete AI-assisted development guide.
3. Read [`V15.19.5.10-FULL-ARCHIVE-START-HERE.md`](V15.19.5.10-FULL-ARCHIVE-START-HERE.md) for the release-specific setup and production boundary.
4. Read [`docs/vibe-coding/PROJECT-CONTEXT.md`](docs/vibe-coding/PROJECT-CONTEXT.md) for architecture, domain areas, and repository map.

## Current release facts

- Archive: V136 / V15.19.5.10.
- Runtime pin: Node.js 24.21.0 (`.nvmrc`); package manager pin: npm 11.19.0 (`package.json`).
- Framework: Next.js 16.5.2, React 19.2.8, TypeScript 5.9.3.
- Deployment architecture: OpenNext Cloudflare 1.21.1 + Wrangler 4.174.0 on Cloudflare Workers + Cloudflare D1.
- Production migrations: `migrations-production/0001_initial.sql` through `0013_correct_activity_average_rating_rounding.sql`.
- The latest archive-only validation report is [`audit/archive-only-validation/ARCHIVE-ONLY-REVALIDATION.md`](audit/archive-only-validation/ARCHIVE-ONLY-REVALIDATION.md).

## Important release status

The archive-only validation executed 123 focused tests successfully and 135 JavaScript syntax checks successfully; see the validation report for environment limitations. This is not the full release pipeline. Dependency refresh, lint, typecheck, build, Cloudflare preview, and the documented 54-job full suite remain unverified on the exact pinned Node/npm toolchain. Do not infer production readiness from focused test success.
# littlewins
# littlewins
# littlewins
