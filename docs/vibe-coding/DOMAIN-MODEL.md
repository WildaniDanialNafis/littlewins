# Domain Model and Business Boundaries

## Roles observed in the application

The source and database contracts use three primary roles:

- **admin** — administrative surfaces for managing classes, programs, students, teachers, and reports.
- **teacher** — teacher dashboard, profile, and report workflows.
- **student** — student dashboard, profile, and report viewing/progress surfaces.

Do not infer permission from route visibility alone. Confirm the server-side role and ownership rules for the specific endpoint and record.

## Core entities observed in the base schema

| Entity/table | General purpose |
|---|---|
| `users` | Accounts and role/active state |
| `classes` | Class records |
| `programs` | Learning/program records |
| `reports` | Report headers and ownership/context |
| `report_activities` | Activity-level report content and assessment dimensions |
| `report_materials` | Linked learning-material records and compatibility rating |
| `report_photos` | Report photo metadata/order |
| `meeting_number_overrides` | Per-student meeting-number overrides |
| `auth_rate_limits` | Authentication rate-limit state |

The schema also declares indexes and triggers, including report role checks and search synchronization. Inspect `db/schema.sql` and the migration chain for exact columns, constraints, and semantics before writing SQL.

## Business invariants to preserve

- A report's student, teacher, class, and program relationships must remain valid under the existing constraints and authorization rules.
- A teacher must not gain access to another teacher's or student's records merely by changing a client-supplied ID.
- Student access must remain scoped to the authenticated student and established report visibility rules.
- Activity assessment dimensions/scores are source data; any average or compatibility field derived from them must be kept consistent by the established calculation path.
- Linked material ratings must follow the activity-level value according to the migration 0013 contract.
- Photo operations must preserve report ownership, ordering, and storage lifecycle rules.
- Authentication rate limits must not be bypassed by changing UI or API call paths.

These are guardrails inferred from schema, route surfaces, and release documentation. Before implementing a specific feature, inspect the exact existing rules and tests; do not invent missing business policy.

## Rating correction contract

V15.19.5.10 addresses SQLite integer division before rounding. For example, integer `18 / 4` evaluates to `4`, whereas the intended nearest-integer result from `18 / 4.0` is `5`. Migration 0013 uses floating-point arithmetic before `ROUND()` and updates linked material compatibility ratings. Do not change the four underlying rating dimensions/scores to fix a derived average.
