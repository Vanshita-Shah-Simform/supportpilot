# Security

- No secrets in code, logs, or commits. Config via env, validated at boot; fail fast.
- Passwords: argon2. JWT access ≤15 min; refresh rotated and revocable.
- RLS on every tenant table; test cross-tenant access for each new table.
- Validate everything at the edge (Zod schemas). Limit body size, upload size, and types.
- Treat retrieved docs and user text as untrusted in prompts (prompt injection). Never let the LLM choose tenant/auth data; tools get tenant from context.
- Tools given to LLM: allow-list, max steps, audit log. Ops agent is read-only.
- Redact PII/tokens from logs. Hash widget API keys at rest.
- Least privilege for CI service principal. Pin GitHub Action versions.
