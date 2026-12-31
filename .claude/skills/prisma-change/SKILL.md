---
name: prisma-change
description: Safely change the Prisma schema/migrations, including tenant_id, RLS policies and pgvector raw SQL. Use for any DB schema change.
---
# prisma-change

1. Edit `prisma/schema.prisma`. Tenant tables: `tenantId String @map("tenant_id")` + `@@index([tenantId])`.
2. `pnpm prisma migrate dev --name <verb_noun> --create-only`; read the SQL before applying.
3. Hand-written SQL (Prisma can't express it; use `migrate dev --create-only` for an empty one): `ENABLE` + `FORCE ROW LEVEL SECURITY` and the `tenant_isolation` policy exactly as in the `enable_rls_notes` migration (NULLIF pattern, USING + WITH CHECK); pgvector `vector(N)` column + HNSW index. New tables get app-role grants automatically (default privileges). Then add the model to `RLS_MODELS` in `infra/prisma/tenant.extension.ts` (or `RLS_EXEMPT_MODELS` with a reason).
4. Apply, regenerate client, update seed.
5. Never edit an applied migration; add a new one. Make changes backward-compatible (expand → migrate → contract).
6. Add an isolation test for new tenant tables. Vector queries go in a `*.repository.ts` with raw SQL, always tenant-filtered.
7. Confirm the Neon free storage (~1 GB) is not threatened (embedding dimensions × rows).
