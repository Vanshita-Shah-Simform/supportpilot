-- Row-level security for `notes`: a tenant can only see and write its own rows.
-- The tenant is passed per transaction: SELECT set_config('app.tenant_id', '<uuid>', true).

ALTER TABLE "notes" ENABLE ROW LEVEL SECURITY;
-- FORCE: even the table owner is subject to the policy (only superusers/BYPASSRLS roles skip it).
ALTER TABLE "notes" FORCE ROW LEVEL SECURITY;

-- current_setting(..., true) returns NULL when unset; after a transaction ends the setting can be ''.
-- NULLIF turns '' into NULL. `tenant_id = NULL` is never true, so with no tenant set:
-- SELECT sees nothing and INSERT/UPDATE are rejected (fail closed).
CREATE POLICY "tenant_isolation" ON "notes"
  USING ("tenant_id" = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK ("tenant_id" = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
