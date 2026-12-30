---
name: nest-module
description: Scaffold a new NestJS feature module following project structure, API rules, tenancy and tests. Use when adding a backend feature/module/endpoint group.
---
# nest-module

Follow `.claude/rules/{folder-structure,api-design,backend-style,security,testing}.md`.

## Design first (3 lines)
State: the module's responsibility, which modules it calls (via exported services/events), what data it owns.

## Scaffold `apps/api/src/modules/<name>/`
1. `<name>.module.ts` — export only the service. `constants.ts` — keys, limits, enums.
2. Zod request/response schemas (shared ones in `packages/shared`, api-only in `schemas/`), used with `@Body({ schema })`; response DTOs map from entities (never leak Prisma models).
3. `<name>.controller.ts` — `/api/v1/<plural-kebab>`, `JwtAuthGuard` + `RolesGuard` + `@Roles`, `@ApiTags/@ApiResponse` incl. error codes. No logic.
4. `<name>.service.ts` — business rules, `TenantContext`, transactions for multi-step writes. No SQL.
5. `<name>.repository.ts` — only if raw SQL or complex queries. Always tenant-filtered.
6. `errors/` — typed domain exceptions with stable codes.
7. `mappers/` or pure `*.util.ts` for transformations (no Nest deps).
8. Slow/external work → queue producer; processor lives in the worker; job is idempotent. Emit domain events for other modules.
9. LLM involved → also follow skill `llm-feature`. Cloud/new service → `free-tier-check`.

## Production checklist
- Pagination on lists; indexes for filters; no N+1.
- Rate limit / quota where abusive use costs money.
- Logs with requestId/tenantId; audit log for sensitive actions.
- Timeouts + bounded retries on outbound calls.
- Migration (skill `prisma-change`) + RLS + isolation test for new tenant tables.

## Tests
Service unit tests (rules, errors); controller/e2e tests: 401, 403, 400, 404, happy path, cross-tenant 404/403. Mock LLM provider. Run lint + typecheck + tests.

## Done check
Layers respected? Only service exported? Schemas in/out? Errors typed? Files <200 lines? Tenant-safe? Tests green?
