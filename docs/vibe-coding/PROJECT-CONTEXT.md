# Project Context

## Product overview

LittleWins is a role-based learning and reporting application. The current source exposes admin, teacher, and student areas. Its data model supports users, classes, programs, reports, activity assessments, learning materials, report photos, meeting-number overrides, and authentication rate limits.

## Current technical baseline

| Area | Current archive value |
|---|---|
| Application | Next.js 16.5.2 App Router |
| UI runtime | React 19.2.8 |
| Language | TypeScript 5.9.3 |
| Styling | Tailwind CSS 4.3.3 |
| Hosting adapter | `@opennextjs/cloudflare` 1.21.1 |
| Runtime platform | Cloudflare Workers with Wrangler 4.174.0 and `nodejs_compat` |
| Database | Cloudflare D1 (SQLite) |
| ORM | No ORM is declared in the inspected package manifest; project uses SQL helpers and repositories |
| Node pin | 24.21.0 (`.nvmrc`) |
| npm pin | 11.19.0 (`packageManager`) |
| Current release | V136 / V15.19.5.10 |

These are the reviewed remediation targets for the security branch; the generated lockfile and runtime compatibility tests must confirm the resolved graph. Consult the current package files and `DEPENDENCY-SECURITY-REMEDIATION-V14.md` before dependency work.

## Repository map

| Path | Responsibility |
|---|---|
| `app/` | App Router pages, layouts, loading/error boundaries, API Route Handlers |
| `app/admin/` | Admin dashboards and management pages for classes, programs, students, teachers, reports, profile |
| `app/teacher/` | Teacher dashboard, profile, report list/detail/create/edit |
| `app/student/` | Student dashboard, profile, report list/detail |
| `app/api/` | Authentication, bootstrap, health, classes, programs, reports, photos, students, tutors, sessions |
| `components/` | Shared UI, layout, auth, profile, reports, role, admin components |
| `features/` | Feature-oriented modules such as auth and home |
| `lib/server/` | Server auth, password handling, rate limiting, server API and DB reads |
| `lib/db/` | D1 binding, SQL helpers, types, repositories |
| `db/` | Base schema and local seed data |
| `migrations-production/` | Ordered production migrations 0001–0013 |
| `scripts/` | Audits, test orchestration, local setup, release and guarded production operations |
| `tests/` | Unit, component, browser, failure, performance, property, race, security tests |
| `public/` | Static assets |
| `audit/` | Generated or captured audit evidence; not application runtime code |

## Route surfaces observed

- Public/root and login: `/`, `/login`, `/settings`.
- Admin: `/admin/dashboard`, `/admin/classes`, `/admin/programs`, `/admin/students`, `/admin/teachers`, `/admin/reports`, `/admin/profile` plus create/edit/detail routes.
- Teacher: `/teacher/dashboard`, `/teacher/reports`, `/teacher/profile` plus report create/edit/detail routes.
- Student: `/student/dashboard`, `/student/reports`, `/student/profile` plus report detail.
- API: `/api/auth/*`, `/api/bootstrap`, `/api/health`, `/api/classes`, `/api/programs`, `/api/reports`, `/api/students`, `/api/tutors`, `/api/sessions` and nested resources.

Always inspect current route files before relying on this inventory; it is a high-level map, not an exhaustive API specification.

## Important current release change

V15.19.5.10 adds migration `0013_correct_activity_average_rating_rounding.sql`. It corrects SQLite integer division in the derived activity average by using floating-point division before `ROUND()` and synchronizes linked `report_materials.rating` compatibility values from the activity. The release notes state that rating dimensions/scores are preserved and that authentication, authorization, business workflows, and application API behavior are not changed.

## Known validation boundary

The archive-only report records 123 passing Node tests and 135 passing JavaScript syntax checks. It also records static audits. The full release pipeline, dependency refresh, lint, typecheck, build, Cloudflare preview, and complete 54-job suite were not run on the exact pinned Node/npm toolchain. Do not represent this archive as fully release-verified.
