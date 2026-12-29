---
name: prisma-change
description: Safely change the Prisma schema/migrations, including tenant_id, RLS policies and pgvector raw SQL. Use for any DB schema change.
---
# prisma-change

1. Edit `prisma/schema.prisma`. Tenant tables: `tenantId String @map("tenant_id")` + `@@index([tenantId])`.
2. `pnpm prisma migrate dev --name <verb_noun> --create-only`; read the SQL before applying.
3. Append to the migration (Prisma can't express these): `ENABLE ROW LEVEL SECURITY` + tenant policy using `current_setting('app.tenant_id')`; pgvector `vector(N)` column + HNSW index.
4. Apply, regenerate client, update seed.
5. Never edit an applied migration; add a new one. Make changes backward-compatible (expand → migrate → contract).
6. Add an isolation test for new tenant tables. Vector queries go in a `*.repository.ts` with raw SQL, always tenant-filtered.
7. Confirm the Neon free storage (~1 GB) is not threatened (embedding dimensions × rows).
