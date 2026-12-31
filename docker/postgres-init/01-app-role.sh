#!/bin/sh
# Runs once, on first start of an EMPTY data volume (docker-entrypoint-initdb.d).
# Creates the role the API connects as. It must NOT be a superuser and must NOT have BYPASSRLS,
# otherwise Postgres skips every row-level-security policy. Migrations/seed use the owner role.
set -e
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<SQL
CREATE ROLE supportpilot_app LOGIN PASSWORD '${APP_DB_PASSWORD}'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
GRANT CONNECT ON DATABASE "${POSTGRES_DB}" TO supportpilot_app;
GRANT USAGE ON SCHEMA public TO supportpilot_app;
SQL
