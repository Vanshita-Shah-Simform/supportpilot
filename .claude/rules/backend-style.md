---
paths:
  - "apps/api/**"
---
# Backend style (NestJS, production level)

## Layering (strict, one direction)
Controller → Service (business logic) → Repository/Prisma → DB. Never skip or reverse layers.
- Controllers: routing, schemas, guards, Swagger only. No logic, no Prisma.
- Services: business rules, orchestration, transactions. No HTTP types (`Request`, `Response`).
- Repositories (`*.repository.ts`): all raw SQL (pgvector) and complex queries. Services never write SQL.
- Pure logic (scoring, chunking, mapping) → plain functions/classes, no Nest deps, unit-testable.

## Modules & dependencies
- One module per bounded context; export only its service via `exports`. Never import another module's internals/repositories.
- No circular imports (no `forwardRef` unless justified in a comment). Cross-module reactions via events (`EventEmitter2`/queue), not direct calls.
- Constructor injection only. Depend on interfaces/tokens for swappable infra (LLM, storage, mailer).
- Cross-cutting code lives in `common/` (guards, filters, interceptors, pipes, decorators); infra clients in `infra/`.

## Config & environment
- `ConfigService` only; never `process.env`. Typed config namespaces, validated at boot (fail fast). No defaults for secrets.
- No magic strings/numbers: `constants.ts` per module. Enums/union types for states.

## Data & transactions
- Multi-step writes in `prisma.$transaction`. Keep transactions short; no network/LLM calls inside.
- Select only needed fields; avoid N+1 (use `include`/batching). Index every filter/foreign key. Paginate every list.
- Migrations are backward-compatible and reviewed. Soft delete only where required.
- Tenant scoping via `TenantContext`; every query tenant-filtered.

## Errors & validation
- Typed domain exceptions (`DocumentTooLargeError`) → global filter → API error shape with stable `code`.
- Zod schemas validate every body/query/param; use `.strict()` to reject unknown keys. Never trust input in services either for invariants.
- Never swallow errors; log with context once at the boundary, rethrow or map. No `catch {}`.

## Async & resilience
- Slow/external work → BullMQ job: idempotent, retries with backoff, dead-letter, tenant in payload.
- Every outbound call: timeout, retry (bounded), circuit-break/fail-soft where user-facing. No unbounded loops/retries (free-tier cost risk).
- Graceful shutdown (`enableShutdownHooks`); `/health` (liveness) and `/ready` (DB+Redis) endpoints.
- Cache keys `t:{tenantId}:{feature}:{hash}` with TTL + explicit invalidation.

## Observability
- pino JSON logs with `requestId`, `tenantId`, `userId`; no PII/secrets. Levels used correctly.
- Trace/metric every outbound dependency (DB, Redis, LLM). Audit-log security-relevant actions.

## Code quality
- TS strict, no `any`, explicit return types on public methods, `readonly` where possible.
- Files <200 lines, functions <40 lines, ≤4 params (else an options object). One class per file.
- Naming: `kebab-case.file.ts`, `PascalCase` classes, verbs for methods, no abbreviations.
- Comments explain *why*. No dead code, no TODO without a task id. No new dependency without justification.
- Public API changes follow `api-design.md`; every change ships with tests (`testing.md`).

## Nest-provided guidance (`apps/api/AGENTS.md`, `.agents/skills`)
Use it for current Nest 12 APIs (ESM `.js` imports, first-party packages). Our rules win on conflict:
Prisma only (no TypeORM/Drizzle) · Zod validation · NestJS Observe stays OFF (unverified free tier) · Vitest.
