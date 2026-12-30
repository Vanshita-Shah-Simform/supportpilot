# Testing

- Vitest everywhere (api: Nest default; web/widget: + Testing Library). No Jest. E2E: Playwright (later).
- Unit-test services and pure functions. Integration-test endpoints with real Postgres+Redis (CI service containers).
- LLM: always the mock provider. Real LLM calls only in manual scripts.
- New tenant table ⇒ cross-tenant isolation test (mandatory).
- Test names: `it('returns 403 when role is viewer')`. One behavior per test. No sleeps; use fakes/timers.
- Fix a bug ⇒ add a failing test first.
