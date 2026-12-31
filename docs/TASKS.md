# Tasks (tick when done; ids = Pn.m). CI/CD is a first-class track: P7-P8 (CI), P17 (images), P20 (IaC), P22-P24 (CD + pipeline health)

## PHASE 1 — Foundation
### P1 Repo & tooling
- [x] 1.1 GitHub repo (public) + README stub
- [x] 1.2 pnpm workspace (api, web, widget, shared)
- [x] 1.3 Shared tsconfig
- [x] 1.4 oxlint (all packages) + Prettier
- [x] 1.5 Husky + lint-staged
- [x] 1.6 commitlint
- [x] 1.7 .editorconfig, .gitignore, .nvmrc
- [x] 1.8 PR template + branch doc
### P2 Local env
- [x] 2.1 compose: Postgres (pgvector)
- [x] 2.2 compose: Redis
- [x] 2.3 .env.example
- [x] 2.4 dev:up / dev:down scripts
- [x] 2.5 Verify connections
### P3 API skeleton
- [x] 3.1 Scaffold NestJS
- [x] 3.2 ConfigModule + env validation
- [x] 3.3 /health
- [x] 3.4 Global validation pipe
- [x] 3.5 Global exception filter (error shape)
- [x] 3.6 Swagger
- [x] 3.7 Request-ID middleware
- [x] 3.8 pino logger
### P4 Database & Prisma
- [x] 4.1 Prisma + local Postgres
- [x] 4.2 PrismaModule/Service
- [x] 4.3 Tenant model
- [x] 4.4 User + Membership models
- [x] 4.5 First migration
- [x] 4.6 Seed script
- [x] 4.7 Migration scripts
### P5 Authentication
- [x] 5.1 argon2 util
- [x] 5.2 Register
- [x] 5.3 Login + access JWT
- [x] 5.4 Refresh token rotation
- [x] 5.5 Logout/revocation
- [x] 5.6 JWT guard
- [x] 5.7 @CurrentUser
- [x] 5.8 Auth unit tests
### P6 Multi-tenancy & RBAC
- [x] 6.1 Tenant from JWT
- [x] 6.2 TenantContext (AsyncLocalStorage)
- [x] 6.3 Roles
- [x] 6.4 Roles decorator + guard
- [x] 6.5 tenant_id on sample table
- [x] 6.6 RLS on it
- [x] 6.7 Prisma tenant extension
- [ ] 6.8 Cross-tenant isolation test
### P7 CI quality gates
- [ ] 7.1 Workflow skeleton + pnpm cache + concurrency cancel
- [ ] 7.2 Lint job (incl. api type-aware: pnpm --filter api lint-types)
- [ ] 7.3 Typecheck job
- [ ] 7.4 Unit tests
- [ ] 7.5 Integration tests (PG+Redis services)
- [ ] 7.6 Build job
- [ ] 7.7 Path filters (api/web/infra)
- [ ] 7.8 PR title lint (Conventional Commits)
- [ ] 7.9 Coverage report artifact
- [ ] 7.10 Dependabot (npm + actions)
- [ ] 7.11 CODEOWNERS
- [ ] 7.12 Branch protection + required checks
- [ ] 7.13 CI status badge in README
### P8 Security scans in CI
- [ ] 8.1 Dependency audit (pnpm audit)
- [ ] 8.2 Secret scanning (gitleaks)
- [ ] 8.3 CodeQL (free on public repos)
- [ ] 8.4 Pin actions to SHAs + least-privilege permissions

## PHASE 2 — Core bot
### P9 KB upload & storage
- [ ] 9.1 KnowledgeSource + Document models
- [ ] 9.2 Upload endpoint
- [ ] 9.3 File type validation
- [ ] 9.4 Storage interface
- [ ] 9.5 Local-disk storage
- [ ] 9.6 Document status
- [ ] 9.7 List/delete endpoints
### P10 Parsing & chunking
- [ ] 10.1 TXT/MD extraction
- [ ] 10.2 PDF extraction
- [ ] 10.3 Chunker (size/overlap)
- [ ] 10.4 Heading-aware chunking
- [ ] 10.5 Chunk model
- [ ] 10.6 Chunking tests
### P11 LLM gateway
- [ ] 11.1 LlmProvider interface
- [ ] 11.2 Ollama provider
- [ ] 11.3 Gemini provider
- [ ] 11.4 Provider via config
- [ ] 11.5 Retry/backoff
- [ ] 11.6 Timeouts
- [ ] 11.7 Token usage logging
- [ ] 11.8 Mock provider
### P12 Embeddings & search
- [ ] 12.1 pgvector column (raw SQL migration)
- [ ] 12.2 HNSW index
- [ ] 12.3 Embed + store chunks
- [ ] 12.4 Tenant-filtered similarity query
- [ ] 12.5 Debug search endpoint
- [ ] 12.6 Full-text search
- [ ] 12.7 Hybrid ranking
### P13 RAG chat
- [ ] 13.1 Conversation + Message models
- [ ] 13.2 Prompt template
- [ ] 13.3 Chat endpoint
- [ ] 13.4 Citations
- [ ] 13.5 "I don't know" behavior
- [ ] 13.6 SSE streaming
- [ ] 13.7 Store history
- [ ] 13.8 Guardrails
### P14 Dashboard
- [ ] 14.1 Scaffold web (Vite)
- [ ] 14.2 Routing/layout
- [ ] 14.3 Typed API client
- [ ] 14.4 Login page
- [ ] 14.5 Token refresh handling
- [ ] 14.6 Documents page
- [ ] 14.7 Status polling
- [ ] 14.8 Test-chat page
### P15 Widget
- [ ] 15.1 Scaffold widget bundle
- [ ] 15.2 Chat UI
- [ ] 15.3 Connect to chat API
- [ ] 15.4 Widget key model/validation
- [ ] 15.5 Allowed-origins check
- [ ] 15.6 Embed snippet in dashboard
- [ ] 15.7 Demo page

## PHASE 3 — CI/CD & Cloud (free tier only; run /cost-check)
### P16 Containers
- [ ] 16.1 API Dockerfile
- [ ] 16.2 Worker target
- [ ] 16.3 Web Dockerfile
- [ ] 16.4 .dockerignore
- [ ] 16.5 Run locally
- [ ] 16.6 Non-root + healthcheck
### P17 Image pipeline (CI)
- [ ] 17.1 Build images in CI (buildx + layer cache)
- [ ] 17.2 Trivy image scan (fail on HIGH/CRITICAL)
- [ ] 17.3 Push to GHCR on main (SHA tag)
- [ ] 17.4 Semver tag on release
- [ ] 17.5 Image labels (commit, source) + SBOM
- [ ] 17.6 Untagged image cleanup policy
- [ ] 17.7 Pull + run the CI-built image locally
### P18 Azure & cost safety
- [ ] 18.1 Create free account
- [ ] 18.2 Budget alerts $1/$5
- [ ] 18.3 Naming convention
- [ ] 18.4 Least-privilege service principal
- [ ] 18.5 Document charge risks
### P19 Terraform
- [ ] 19.1 State strategy (free)
- [ ] 19.2 Provider/backend
- [ ] 19.3 Resource group
- [ ] 19.4 Log Analytics (daily cap)
- [ ] 19.5 Container Apps env
### P20 IaC pipeline
- [ ] 20.1 terraform fmt + validate in CI
- [ ] 20.2 tflint
- [ ] 20.3 Terraform plan on PRs (comment output)
- [ ] 20.4 Azure OIDC federated credential (no stored secrets)
- [ ] 20.5 Apply workflow behind manual approval
- [ ] 20.6 Scheduled drift check (plan only)
### P21 External services
- [ ] 21.1 Neon + pgvector
- [ ] 21.2 Upstash Redis
- [ ] 21.3 LLM API keys
- [ ] 21.4 Record quotas in free-tier-limits.md
### P22 First deploy (CD v1)
- [ ] 22.1 API Container App (Terraform)
- [ ] 22.2 App secrets
- [ ] 22.3 Migrations on deploy
- [ ] 22.4 Reusable deploy workflow (workflow_call)
- [ ] 22.5 Deploy job: az containerapp update by image SHA
- [ ] 22.6 Smoke test as deploy gate
- [ ] 22.7 Deploy dashboard
- [ ] 22.8 Deploy widget + demo
### P23 Environments & releases (CD v2)
- [ ] 23.1 GitHub Environments dev/staging/prod + env secrets
- [ ] 23.2 Auto-deploy dev on merge to main
- [ ] 23.3 Staging env (scale to zero)
- [ ] 23.4 Staging on tag
- [ ] 23.5 Prod with required approval
- [ ] 23.6 Generate release notes on tag
- [ ] 23.7 Revision traffic split (canary 10%→100%)
- [ ] 23.8 Auto-rollback if smoke test fails
- [ ] 23.9 Manual rollback workflow (workflow_dispatch)
- [ ] 23.10 Rollback tested end to end
### P24 Pipeline health
- [ ] 24.1 CI minutes budget + usage check (free tier)
- [ ] 24.2 Failure notifications (email/Issue)
- [ ] 24.3 Flaky-test policy + retry limits
- [ ] 24.4 Pipeline runbook (add to docs)
- [ ] 24.5 DORA basics: deploy frequency / lead time note

## PHASE 4 — Hardening
### P25 Redis caching
- [ ] 25.1 RedisModule
- [ ] 25.2 Exact answer cache
- [ ] 25.3 TTL + invalidation
- [ ] 25.4 Semantic cache
- [ ] 25.5 Hit/miss metrics
- [ ] 25.6 Retrieval cache
- [ ] 25.7 Invalidation test
### P26 Limits & quotas
- [ ] 26.1 Token-bucket limiter
- [ ] 26.2 Throttle guard
- [ ] 26.3 Plan + TenantUsage models
- [ ] 26.4 Count messages/tokens
- [ ] 26.5 Enforce quotas
- [ ] 26.6 Usage endpoint + page
- [ ] 26.7 Per-tenant LLM kill switch
### P27 Background jobs
- [ ] 27.1 BullMQ module
- [ ] 27.2 Worker entrypoint
- [ ] 27.3 Ingestion job
- [ ] 27.4 Retries/backoff
- [ ] 27.5 Dead-letter view
- [ ] 27.6 Idempotency
- [ ] 27.7 Scheduled cleanup
- [ ] 27.8 Measure Redis command usage
### P28 Realtime & handoff
- [ ] 28.1 Authed WS gateway
- [ ] 28.2 Redis adapter
- [ ] 28.3 Escalation rule
- [ ] 28.4 Ticket model
- [ ] 28.5 Agent inbox
- [ ] 28.6 Live takeover
- [ ] 28.7 Typing/presence
- [ ] 28.8 Escalation notification
### P29 Tool calling
- [ ] 29.1 Tool registry
- [ ] 29.2 create-ticket tool
- [ ] 29.3 order-status tool (mock)
- [ ] 29.4 Per-tenant tool config
- [ ] 29.5 Loop with max steps
- [ ] 29.6 Tool audit log
### P30 Audit & security
- [ ] 30.1 Audit log
- [ ] 30.2 Hash widget keys
- [ ] 30.3 Helmet
- [ ] 30.4 CORS lockdown
- [ ] 30.5 Size/upload limits
- [ ] 30.6 PII redaction in logs

## PHASE 5 — Ops Copilot
### P31 Observability
- [ ] 31.1 OpenTelemetry SDK
- [ ] 31.2 Trace HTTP/Prisma/Redis
- [ ] 31.3 LLM spans
- [ ] 31.4 Custom metrics
- [ ] 31.5 Export to App Insights
- [ ] 31.6 Workbook + alerts
- [ ] 31.7 Daily ingestion cap (<5 GB/mo)
- [ ] 31.8 Error tracking
### P32 Quality signals
- [ ] 32.1 Thumbs up/down
- [ ] 32.2 Store confidence
- [ ] 32.3 Flag unanswered
- [ ] 32.4 Emit events
- [ ] 32.5 Signal consumer
### P33 Incident detection
- [ ] 33.1 Incident models
- [ ] 33.2 Low-confidence spike rule
- [ ] 33.3 Negative-feedback rule
- [ ] 33.4 Unanswered-topic rule
- [ ] 33.5 Dedup into open incident
- [ ] 33.6 Embedding clustering
- [ ] 33.7 Lifecycle
- [ ] 33.8 Notifications
### P34 Incident intelligence
- [ ] 34.1 LLM cluster summary
- [ ] 34.2 Suggest missing KB article
- [ ] 34.3 Timeline view
- [ ] 34.4 Runbook model + RAG
- [ ] 34.5 Suggested-fix panel
- [ ] 34.6 Postmortem draft
### P35 Ops agent
- [ ] 35.1 Tool: recent errors
- [ ] 35.2 Tool: deployments
- [ ] 35.3 Tool: queue/cache stats
- [ ] 35.4 Tool: incident context
- [ ] 35.5 Ops chat UI
- [ ] 35.6 Read-only allow-list
- [ ] 35.7 Cost cap

## PHASE 6 — Polish
### P36 Testing
- [ ] 36.1 API integration tests
- [ ] 36.2 Isolation suite
- [ ] 36.3 Playwright E2E
- [ ] 36.4 RAG eval dataset
- [ ] 36.5 Retrieval hit-rate script
- [ ] 36.6 Eval in CI w/ threshold
- [ ] 36.7 Coverage gate
### P37 Performance (local/mock only)
- [ ] 37.1 k6 script
- [ ] 37.2 Baseline
- [ ] 37.3 EXPLAIN ANALYZE
- [ ] 37.4 Indexes
- [ ] 37.5 Vector index tuning
- [ ] 37.6 Cache before/after
- [ ] 37.7 Scale rules
### P38 Docs
- [ ] 38.1 Architecture diagram
- [ ] 38.2 ADRs
- [ ] 38.3 Deploy/rollback/secrets runbook
- [ ] 38.4 Cost-check runbook
- [ ] 38.5 Publish API docs
- [ ] 38.6 Final README
### P39 Stretch (optional; may cost cents — ask first)
- [ ] 39.1 Key Vault + managed identity
- [ ] 39.2 Second-cloud role (e.g. webhook Lambda)
- [ ] 39.3 Azure Functions scheduled report
- [ ] 39.4 OIDC SSO
- [ ] 39.5 Stripe test-mode billing hooks
