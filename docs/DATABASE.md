# Database roles, migrations and tenancy

## Two Postgres roles (why RLS actually works)
| Role | Used by | Powers |
|---|---|---|
| `supportpilot` (owner) | `prisma migrate`, `prisma db seed` via `DATABASE_ADMIN_URL` | creates tables/policies; superuser locally |
| `supportpilot_app` | the API via `DATABASE_URL` | SELECT/INSERT/UPDATE/DELETE only; no superuser, no BYPASSRLS |

Superusers and `BYPASSRLS` roles skip every row-level-security policy, so the API must never connect as them.

- **Local:** `docker/postgres-init/01-app-role.sh` creates `supportpilot_app` on the first start of an empty
  volume. Existing volume? `pnpm dev:reset && pnpm dev:up` (wipes local data only), then `pnpm db:migrate`.
- **Neon / any new environment:** create the role BEFORE migrating (the `grant_app_role` migration fails
  without it, on purpose):
  `CREATE ROLE supportpilot_app LOGIN PASSWORD '<secret>' NOSUPERUSER NOBYPASSRLS;`
  `GRANT CONNECT ON DATABASE <db> TO supportpilot_app; GRANT USAGE ON SCHEMA public TO supportpilot_app;`
  Neon's default owner role may differ; verify `rolbypassrls` for both roles before first deploy (UNVERIFIED).

## Tenant tables
1. Model has `tenantId` + `@@index([tenantId, ...])`.
2. Migration (`migrate dev --create-only`, edit SQL): ENABLE + FORCE RLS and the `tenant_isolation` policy.
3. Add the model to `RLS_MODELS` in `apps/api/src/infra/prisma/tenant.extension.ts`
   (a unit test fails if a model with `tenantId` is neither listed nor in `RLS_EXEMPT_MODELS`).
4. Services use `TenantPrismaService.db`. Raw SQL needs its own transaction that first runs
   `SELECT set_config('app.tenant_id', <tenant>, true)`; with no tenant set, RLS returns nothing (fail closed).
5. Add the table to `test/tenant-isolation.e2e-spec.ts`.

Exempt for now: `memberships`, `refresh_tokens` (read by auth before a tenant is known).
