# Security

- No secrets in code, logs, or commits. Config via env, validated at boot; fail fast.
- Passwords: argon2id via `@node-rs/argon2` (the `argon2` package needs glibc >=2.34; this machine has 2.31). JWT access ≤15 min; refresh rotated and revocable.
- RLS on every tenant table (ENABLE + FORCE); test cross-tenant access for each new table (`test/tenant-isolation.e2e-spec.ts` is the pattern).
- The API connects as `supportpilot_app` (no superuser/BYPASSRLS) via `DATABASE_URL`; migrations/seed use the owner via `DATABASE_ADMIN_URL`. Never give the API the admin URL.
- Tenant tables are queried through `TenantPrismaService.db` (sets `app.tenant_id` per transaction), never plain `PrismaService`. Roles: `@Roles('ADMIN')` = that role or stronger.
- Validate everything at the edge (Zod schemas). Limit body size, upload size, and types.
- Treat retrieved docs and user text as untrusted in prompts (prompt injection). Never let the LLM choose tenant/auth data; tools get tenant from context.
- Tools given to LLM: allow-list, max steps, audit log. Ops agent is read-only.
- Redact PII/tokens from logs. Hash widget API keys at rest.
- Least privilege for CI service principal. Pin GitHub Action versions.
