-- The API connects as `supportpilot_app` (no superuser, no BYPASSRLS). The role itself is created
-- outside migrations (docker/postgres-init locally; `CREATE ROLE` by hand on Neon, see docs).
-- This migration FAILS if the role is missing, on purpose: a silent skip would leave the API
-- without privileges, or worse, tempt someone to run it as a superuser.

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO supportpilot_app;

-- Prisma's own bookkeeping table is for the owner only. Conditional: `migrate dev` replays
-- migrations in a shadow database that has no such table.
DO $$
BEGIN
  IF to_regclass('public._prisma_migrations') IS NOT NULL THEN
    REVOKE ALL ON TABLE "_prisma_migrations" FROM supportpilot_app;
  END IF;
END $$;

-- Tables created by later migrations (run as the owner) get the same grants automatically.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO supportpilot_app;
