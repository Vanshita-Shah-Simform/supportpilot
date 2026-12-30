# API design

- REST, JSON, prefix `/api/v1`. Platform probes `/health` (liveness) and `/ready` (readiness) live at the root. Plural kebab-case nouns: `/knowledge-sources/:id/documents`.
- Verbs: GET read · POST create/action · PATCH partial update · DELETE remove. No verbs in paths except actions (`/incidents/:id/resolve`).
- Status: 200 ok · 201 created · 202 async accepted · 204 no body · 400 validation · 401 · 403 · 404 · 409 conflict · 422 domain rule · 429 limit.
- Error shape (always): `{ "error": { "code": "DOC_TOO_LARGE", "message": "...", "details": [], "requestId": "..." } }`.
- Request/response shapes are Zod schemas defined in `packages/shared` (single source of truth for api/web/widget), used via `@Body({ schema })`; types via `z.infer`. Swagger comes from the schemas. Never return Prisma entities directly.
- Lists: cursor pagination `?limit=&cursor=` → `{ data: [], nextCursor }`. Max limit 100. Filters as query params.
- Tenant/user come from the JWT. Never accept `tenantId` in a body or path for authorization.
- Async work (ingest, embed): return 202 + resource with `status`, process in a queue.
- Retried/side-effecting POSTs accept `Idempotency-Key`.
- Streaming chat uses SSE. Include `X-Request-Id` on every response.
- Breaking change = new version. Additive change = same version.
- Every endpoint: auth guard, role guard, schema validation, Swagger docs, a test.
