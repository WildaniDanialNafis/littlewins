# Database and Migration Guide

## Database technology

The application uses Cloudflare D1, which is SQLite-compatible. Database access is represented by the `DB` binding and the project's helper/repository modules under `lib/db/`.

## Where to inspect

- Base schema: `db/schema.sql`.
- Local seed data: `db/seed.sql`, `db/seed-activity-assessments.sql`, and `db/seed-photos/`.
- Production migration history: `migrations-production/0001_initial.sql` through `0013_correct_activity_average_rating_rounding.sql`.
- DB binding/types/helpers: `lib/db/get-db.ts`, `lib/db/types.ts`, `lib/db/sql.ts`.
- Repositories: `lib/db/repositories/`.
- Migration inventory/reconciliation: inspect the relevant scripts in `scripts/`, especially production migration/reconciliation and verification scripts.

## Rules for SQL changes

1. Inspect schema, migration history, repository queries, and tests first.
2. Use parameterized SQL and existing helper conventions.
3. Preserve indexes, foreign keys, checks, triggers, FTS/search synchronization, and role constraints.
4. Do not edit a migration that may already have run in production. Add a new forward migration when the user authorizes a schema change.
5. Make migrations safe for the actual supported starting states; use explicit preflight and postcondition checks.
6. Test against a disposable local D1/SQLite fixture, not production.
7. Include rollback/recovery considerations in the plan, but do not invent a rollback for irreversible data transformations.

## Local vs production

- `wrangler.toml` has `database_id = "LOCAL_ONLY"` and is intended for local configuration.
- `wrangler.production.toml` identifies the production D1 database.
- Never run a command with production config as part of a normal development task.
- Never run `production:rescue-*`, production repair, reconciliation, setup, or deploy scripts without explicit user authorization and the exact safeguards described in the release guide.

## V15.19.5.10 migration 0013

Migration `0013_correct_activity_average_rating_rounding.sql` fixes derived activity average rounding by forcing floating-point division before `ROUND()` and synchronizes linked material rating compatibility values. The guarded production reconciliation flow requires the operator to pause report writes and create/verify a new Cloudflare D1 Time Travel recovery point before writes.

Do not restore an old Time Travel point or manually rerun migrations 0011/0012 as a shortcut. The release guide describes the supported migration states and guarded procedure. Time Travel recovery is hosted by Cloudflare and is not a portable SQL dump.

## Data safety checklist

- Is this local or production data?
- Can the operation be tested on a fixture first?
- Is the migration forward-only and safe from each supported starting state?
- Are existing records preserved?
- Are linked/derived fields synchronized?
- Are concurrent writes considered?
- Is there a verified recovery point for production?
- Are post-migration schema and data assertions defined?
