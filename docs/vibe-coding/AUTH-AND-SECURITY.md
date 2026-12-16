# Authentication and Security Guide

## Security-sensitive areas

Inspect these files and their callers/tests before auth-related changes:

- `lib/server/auth.ts` — server session/authentication contract.
- `lib/server/password.ts` — password hashing/verification.
- `lib/server/rate-limit.ts` — rate-limit behavior.
- `app/api/auth/login/route.ts`, `logout/route.ts`, `session/route.ts` — auth endpoints.
- `lib/auth.ts` — client-facing auth integration, if used by the target flow.
- Security tests under `tests/security/` and auth contract scripts under `scripts/`.

## Existing release contract recorded in project docs

- Password hashing uses PBKDF2-SHA256 with exactly 100,000 iterations for the established Cloudflare compatibility contract.
- Session handling uses a signed HMAC token and an HttpOnly cookie; release documentation records SameSite=Lax and Secure in production.
- Active-user/session-version validation and bounded session caching are part of the inspected auth design.
- The app has role values admin/teacher/student and database-level report role checks.

Treat these as invariants, not invitations to redesign authentication.

## Mandatory rules

- Enforce auth and authorization server-side for every protected API and mutation.
- Verify both role and record ownership; a valid ID is not proof of permission.
- Do not trust role, user ID, class ID, student ID, or teacher ID supplied by the browser without server verification.
- Never return password hashes, session secrets, API tokens, or internal credential material.
- Keep secrets out of source, logs, test snapshots, issue descriptions, and chat messages.
- Do not reduce password iterations, weaken cookie flags, remove signature verification, or bypass rate limiting to fix a test.
- Avoid leaking whether an account exists when the established login contract does not disclose it.
- Add tests for unauthenticated, wrong-role, wrong-owner, inactive-user, malformed-input, and rate-limit cases when relevant.

## Security review checklist

- Authentication occurs before protected data access.
- Authorization is checked at the server boundary and at the correct resource scope.
- Inputs are validated and bounded.
- SQL is parameterized.
- Errors do not leak secrets or personal data.
- Mutations are protected against unauthorized replay/duplicate behavior where required.
- Rate limiting remains active.
- Cookies and headers retain the established production protections.
- Tests exercise both allowed and denied cases.
