# StudySync Backend Tests

## Test layout

- `tests/unit/*.test.js` — Node built-in unit tests (no DB). Covers middleware auth behavior, security helpers, and rate limiter behavior.
- `tests/integration/auth.integration.test.js` — Node built-in integration tests using Mongoose against an **isolated test database**. Covers registration/login, password reset flow (mocked email), rate limiting, ownership/authorization, and profile security.
- `__auth_hardening_test__.js` — Phase 1 auth-hardening harness (kept, updated for hardened ObjectId/$set behavior).

## Commands

Run from `backend/`:

```bash
npm run test:unit
npm run test:harness
npm run test:integration   # requires reachable MongoDB and MONGO_URI
npm test                   # unit + harness
npm run test:all           # unit + harness + integration
```

## Environment variables

- `MONGO_URI` — required for integration tests. The test helper reads this value, then **overrides the database name** with a unique `studysync_*_test_*` name. It never uses the original DB name.
- `JWT_SECRET` — used by app code; tests set a default test secret when needed.

No secrets are printed by tests.

## Database isolation

- Integration tests connect only to a uniquely named test DB (`studysync_phase06_test_<timestamp>_<random>`).
- The helper refuses unexpected DB names before cleanup.
- After tests, the suite drops **only that test database** and disconnects Mongoose.
- No existing dev/prod database or user records are modified.

## Email delivery

- Password reset email delivery is mocked (`services/emailService.sendPasswordResetEmail` is replaced in tests).
- No real emails are sent.

## Known limitations

- Integration tests require a reachable MongoDB instance (the configured `MONGO_URI` host must be available).
- There is no browser E2E test suite in this phase.
- Frontend automated component tests are not configured (Vue CLI project without Vitest/Jest/Vue Test Utils setup); adding a framework would be a larger dependency/tooling change. Recommended smallest next step: add Vitest + Vue Test Utils for unit/component tests.
- `npm test` runs unit + harness by default for reliability in environments without MongoDB; use `npm run test:all` for full backend verification.