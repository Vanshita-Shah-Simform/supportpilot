# Tasks (tick when done; ids = Pn.m)

## PHASE 1 — Foundation
### P1 Repo & tooling
- [ ] 1.1 GitHub repo (public) + README stub
- [ ] 1.2 pnpm workspace (api, web, widget, shared)
- [ ] 1.3 Shared tsconfig
- [ ] 1.4 ESLint + Prettier
- [ ] 1.5 Husky + lint-staged
- [ ] 1.6 commitlint
- [ ] 1.7 .editorconfig, .gitignore, .nvmrc
- [ ] 1.8 PR template + branch doc
### P2 Local env
- [ ] 2.1 compose: Postgres (pgvector)
- [ ] 2.2 compose: Redis
- [ ] 2.3 .env.example
- [ ] 2.4 dev:up / dev:down scripts
- [ ] 2.5 Verify connections
### P3 API skeleton
- [ ] 3.1 Scaffold NestJS
- [ ] 3.2 ConfigModule + env validation
- [ ] 3.3 /health
- [ ] 3.4 Global validation pipe
- [ ] 3.5 Global exception filter (error shape)
- [ ] 3.6 Swagger
- [ ] 3.7 Request-ID middleware
- [ ] 3.8 pino logger
### P4 Database & Prisma
- [ ] 4.1 Prisma + local Postgres
- [ ] 4.2 PrismaModule/Service
- [ ] 4.3 Tenant model
- [ ] 4.4 User + Membership models
- [ ] 4.5 First migration
- [ ] 4.6 Seed script
- [ ] 4.7 Migration scripts
### P5 Authentication
- [ ] 5.1 argon2 util
- [ ] 5.2 Register
- [ ] 5.3 Login + access JWT
- [ ] 5.4 Refresh token rotation
- [ ] 5.5 Logout/revocation
- [ ] 5.6 JWT guard
- [ ] 5.7 @CurrentUser
- [ ] 5.8 Auth unit tests
### P6 Multi-tenancy & RBAC
- [ ] 6.1 Tenant from JWT
- [ ] 6.2 TenantContext (AsyncLocalStorage)
- [ ] 6.3 Roles
- [ ] 6.4 Roles decorator + guard
- [ ] 6.5 tenant_id on sample table
- [ ] 6.6 RLS on it
- [ ] 6.7 Prisma tenant extension
- [ ] 6.8 Cross-tenant isolation test
### P7 CI v1
- [ ] 7.1 Workflow + pnpm cache
- [ ] 7.2 Lint job
- [ ] 7.3 Typecheck job
- [ ] 7.4 Unit tests
- [ ] 7.5 Integration tests (PG+Redis services)
- [ ] 7.6 Build job
- [ ] 7.7 Branch protection

## PHASE 2 — Core bot
### P8 KB upload & storage
- [ ] 8.1 KnowledgeSource + Document models
- [ ] 8.2 Upload endpoint
- [ ] 8.3 File type validation
- [ ] 8.4 Storage interface
- [ ] 8.5 Local-disk storage
- [ ] 8.6 Document status
- [ ] 8.7 List/delete endpoints
### P9 Parsing & chunking
- [ ] 9.1 TXT/MD extraction
- [ ] 9.2 PDF extraction
- [ ] 9.3 Chunker (size/overlap)
- [ ] 9.4 Heading-aware chunking
- [ ] 9.5 Chunk model
- [ ] 9.6 Chunking tests
### P10 LLM gateway
- [ ] 10.1 LlmProvider interface
- [ ] 10.2 Ollama provider
- [ ] 10.3 Gemini provider
- [ ] 10.4 Provider via config
- [ ] 10.5 Retry/backoff
- [ ] 10.6 Timeouts
- [ ] 10.7 Token usage logging
- [ ] 10.8 Mock provider
### P11 Embeddings & search
- [ ] 11.1 pgvector column (raw SQL migration)
- [ ] 11.2 HNSW index
- [ ] 11.3 Embed + store chunks
- [ ] 11.4 Tenant-filtered similarity query
- [ ] 11.5 Debug search endpoint
- [ ] 11.6 Full-text search
- [ ] 11.7 Hybrid ranking
### P12 RAG chat
- [ ] 12.1 Conversation + Message models
- [ ] 12.2 Prompt template
- [ ] 12.3 Chat endpoint
- [ ] 12.4 Citations
- [ ] 12.5 "I don't know" behavior
- [ ] 12.6 SSE streaming
- [ ] 12.7 Store history
- [ ] 12.8 Guardrails
### P13 Dashboard
- [ ] 13.1 Scaffold web (Vite)
- [ ] 13.2 Routing/layout
- [ ] 13.3 Typed API client
- [ ] 13.4 Login page
- [ ] 13.5 Token refresh handling
- [ ] 13.6 Documents page
- [ ] 13.7 Status polling
- [ ] 13.8 Test-chat page
### P14 Widget
- [ ] 14.1 Scaffold widget bundle
- [ ] 14.2 Chat UI
- [ ] 14.3 Connect to chat API
- [ ] 14.4 Widget key model/validation
- [ ] 14.5 Allowed-origins check
- [ ] 14.6 Embed snippet in dashboard
- [ ] 14.7 Demo page

## PHASE 3 — Cloud (free tier only; run /cost-check)
### P15 Containers
- [ ] 15.1 API Dockerfile
- [ ] 15.2 Worker target
- [ ] 15.3 Web Dockerfile
- [ ] 15.4 .dockerignore
- [ ] 15.5 Run locally
- [ ] 15.6 Non-root + healthcheck
### P16 Azure & cost safety
- [ ] 16.1 Create free account
- [ ] 16.2 Budget alerts $1/$5
- [ ] 16.3 Naming convention
- [ ] 16.4 Least-privilege service principal
- [ ] 16.5 Document charge risks
### P17 Terraform
- [ ] 17.1 State strategy (free)
- [ ] 17.2 Provider/backend
- [ ] 17.3 Resource group
- [ ] 17.4 Log Analytics (daily cap)
- [ ] 17.5 Container Apps env
- [ ] 17.6 fmt/validate in CI
- [ ] 17.7 plan on PRs
### P18 External services
- [ ] 18.1 Neon + pgvector
- [ ] 18.2 Upstash Redis
- [ ] 18.3 LLM API keys
- [ ] 18.4 Record quotas in free-tier-limits.md
### P19 First deploy
- [ ] 19.1 Push images to GHCR
- [ ] 19.2 API Container App (Terraform)
- [ ] 19.3 App secrets
- [ ] 19.4 Migrations on deploy
- [ ] 19.5 Smoke test
- [ ] 19.6 Deploy dashboard
- [ ] 19.7 Deploy widget + demo
### P20 Environments & releases
- [ ] 20.1 Staging env
- [ ] 20.2 Auto-deploy dev
- [ ] 20.3 Staging on tag
- [ ] 20.4 Prod with approval
- [ ] 20.5 SHA image tags
- [ ] 20.6 Rollback tested
- [ ] 20.7 Revision traffic split

## PHASE 4 — Hardening
### P21 Redis caching
- [ ] 21.1 RedisModule
- [ ] 21.2 Exact answer cache
- [ ] 21.3 TTL + invalidation
- [ ] 21.4 Semantic cache
- [ ] 21.5 Hit/miss metrics
- [ ] 21.6 Retrieval cache
- [ ] 21.7 Invalidation test
### P22 Limits & quotas
- [ ] 22.1 Token-bucket limiter
- [ ] 22.2 Throttle guard
- [ ] 22.3 Plan + TenantUsage models
- [ ] 22.4 Count messages/tokens
- [ ] 22.5 Enforce quotas
- [ ] 22.6 Usage endpoint + page
- [ ] 22.7 Per-tenant LLM kill switch
### P23 Background jobs
- [ ] 23.1 BullMQ module
- [ ] 23.2 Worker entrypoint
- [ ] 23.3 Ingestion job
- [ ] 23.4 Retries/backoff
- [ ] 23.5 Dead-letter view
- [ ] 23.6 Idempotency
- [ ] 23.7 Scheduled cleanup
- [ ] 23.8 Measure Redis command usage
### P24 Realtime & handoff
- [ ] 24.1 Authed WS gateway
- [ ] 24.2 Redis adapter
- [ ] 24.3 Escalation rule
- [ ] 24.4 Ticket model
- [ ] 24.5 Agent inbox
- [ ] 24.6 Live takeover
- [ ] 24.7 Typing/presence
- [ ] 24.8 Escalation notification
### P25 Tool calling
- [ ] 25.1 Tool registry
- [ ] 25.2 create-ticket tool
- [ ] 25.3 order-status tool (mock)
- [ ] 25.4 Per-tenant tool config
- [ ] 25.5 Loop with max steps
- [ ] 25.6 Tool audit log
### P26 Audit & security
- [ ] 26.1 Audit log
- [ ] 26.2 Hash widget keys
- [ ] 26.3 Helmet
- [ ] 26.4 CORS lockdown
- [ ] 26.5 Size/upload limits
- [ ] 26.6 Dependency audit in CI
- [ ] 26.7 Secret scanning in CI
- [ ] 26.8 PII redaction in logs

## PHASE 5 — Ops Copilot
### P27 Observability
- [ ] 27.1 OpenTelemetry SDK
- [ ] 27.2 Trace HTTP/Prisma/Redis
- [ ] 27.3 LLM spans
- [ ] 27.4 Custom metrics
- [ ] 27.5 Export to App Insights
- [ ] 27.6 Workbook + alerts
- [ ] 27.7 Daily ingestion cap (<5 GB/mo)
- [ ] 27.8 Error tracking
### P28 Quality signals
- [ ] 28.1 Thumbs up/down
- [ ] 28.2 Store confidence
- [ ] 28.3 Flag unanswered
- [ ] 28.4 Emit events
- [ ] 28.5 Signal consumer
### P29 Incident detection
- [ ] 29.1 Incident models
- [ ] 29.2 Low-confidence spike rule
- [ ] 29.3 Negative-feedback rule
- [ ] 29.4 Unanswered-topic rule
- [ ] 29.5 Dedup into open incident
- [ ] 29.6 Embedding clustering
- [ ] 29.7 Lifecycle
- [ ] 29.8 Notifications
### P30 Incident intelligence
- [ ] 30.1 LLM cluster summary
- [ ] 30.2 Suggest missing KB article
- [ ] 30.3 Timeline view
- [ ] 30.4 Runbook model + RAG
- [ ] 30.5 Suggested-fix panel
- [ ] 30.6 Postmortem draft
### P31 Ops agent
- [ ] 31.1 Tool: recent errors
- [ ] 31.2 Tool: deployments
- [ ] 31.3 Tool: queue/cache stats
- [ ] 31.4 Tool: incident context
- [ ] 31.5 Ops chat UI
- [ ] 31.6 Read-only allow-list
- [ ] 31.7 Cost cap

## PHASE 6 — Polish
### P32 Testing
- [ ] 32.1 API integration tests
- [ ] 32.2 Isolation suite
- [ ] 32.3 Playwright E2E
- [ ] 32.4 RAG eval dataset
- [ ] 32.5 Retrieval hit-rate script
- [ ] 32.6 Eval in CI w/ threshold
- [ ] 32.7 Coverage gate
### P33 Performance (local/mock only)
- [ ] 33.1 k6 script
- [ ] 33.2 Baseline
- [ ] 33.3 EXPLAIN ANALYZE
- [ ] 33.4 Indexes
- [ ] 33.5 Vector index tuning
- [ ] 33.6 Cache before/after
- [ ] 33.7 Scale rules
### P34 Docs
- [ ] 34.1 Architecture diagram
- [ ] 34.2 ADRs
- [ ] 34.3 Deploy/rollback/secrets runbook
- [ ] 34.4 Cost-check runbook
- [ ] 34.5 Publish API docs
- [ ] 34.6 Final README
### P35 Stretch (optional; may cost cents — ask first)
- [ ] 35.1 Key Vault + managed identity
- [ ] 35.2 Second-cloud role (e.g. webhook Lambda)
- [ ] 35.3 Azure Functions scheduled report
- [ ] 35.4 OIDC SSO
- [ ] 35.5 Stripe test-mode billing hooks
