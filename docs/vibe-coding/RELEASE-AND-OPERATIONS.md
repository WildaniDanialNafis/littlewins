# Release and Operations Guide

## Local development

Use the exact runtime pins where possible:

```bash
nvm use 24.21.0
npm ci
npm run dev
```

The `predev` lifecycle runs local preparation and ensures the local D1 database. Review `scripts/prepare-dev.mjs` and `scripts/ensure-local-d1.mjs` before changing local bootstrap behavior. The terminal prints the port selected by Next.js. If port 3000 is occupied, it may select 3001; open the exact URL printed by the server. A 404 for `/admin` is not evidence that the app is broken when the supported dashboard route is `/admin/dashboard`.

## Local database

Common local commands include:

```bash
npm run db:local:ensure
npm run db:local:migrate
npm run db:local:list
npm run db:local:advanced-check
npm run db:local:optimize
```

The reset command removes `.wrangler` and rebuilds the test fixture. Treat it as destructive to local D1 state and do not run it if local data must be preserved.

## Dependency refresh

The project pins Node 24.21.0 and npm 11.19.0. Its dependency refresh workflow and verifier are authoritative. Run the documented sequence from the project root. Never hand-edit `package-lock.json`, force-install, or bypass engine/security checks.

## Build and preview

The `build` script runs the Cloudflare runtime compatibility audit before `next build`. The `preview` script runs the compatibility audit, ensures local D1, builds with OpenNext, and starts the Cloudflare preview. These commands require dependencies to be installed correctly.

## Production boundary

Production operations are separate, guarded operator workflows. Do not run them as part of routine coding:

- `production:setup`, `production:verify`, `production:preflight`.
- `production:reconcile:activity-schema`.
- `production:rescue-*` or production repair commands.
- `deploy:production`, `release:deploy`, or `production:finish`.

They can change remote infrastructure or data. Require explicit user authorization, correct credentials kept private in the terminal, maintenance/write-pause confirmation, verified recovery point, successful local release gates, and the exact script's confirmation requirements.

## V15.19.5.10 release-specific migration

The full archive start-here document defines the supported migration reconciliation flow for migrations 0011–0013. It requires pausing report writes and a new verified D1 Time Travel recovery point before writes. Run `npm run verify:production` after reconciliation. Deploy only after reconciliation and verification pass and all release gates are green.

Time Travel is a Cloudflare-hosted recovery point, not a portable SQL dump. Restoring a bookmark overwrites current remote state; never restore casually.

## Current archive readiness note

The archive-only validation report records successful isolated tests and syntax checks, but dependency refresh, lint, typecheck, build, Cloudflare preview, and full 54-job suite remain unverified on the exact pinned toolchain. Production migration and deployment have not been executed.


## AI-assisted development and connector workflow

Before beginning work, read:
- `AGENTS.md`
- `docs/vibe-coding/SESSION-START-CHECKLIST.md`
- `docs/vibe-coding/AI-TOOLCHAIN-INTEGRATIONS.md`

The integrations listed there are agent-side tools, not runtime dependencies. GitHub is used for branches/PR/CI, Context7 for current versioned documentation, Superpowers for the engineering method, Figma for identified design sources, Linear for tracking, and OpenAI Developers for OpenAI API/SDK work once connected. Never store connector credentials in the application.
