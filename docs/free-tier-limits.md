# Free-tier limits (update when verified)

| Service | Free allowance | Card? | Overage bills? | Status / source |
|---|---|---|---|---|
| Azure account | $200 credit, 30 days; must upgrade to PAYG to keep always-free | Yes | Yes, above quotas | verified — azure.microsoft.com/pricing/free-services |
| Container Apps | 180k vCPU-s, 360k GiB-s, 2M req/mo per subscription; scale to zero | via Azure | Yes | verified — azure.microsoft.com/pricing/details/container-apps |
| Azure Functions | 1M req/mo | via Azure | Yes | verified (free-services page) |
| Log Analytics / App Insights | 5 GB/mo per billing account, 31 d retention | via Azure | Yes ($/GB) | verified — azure.microsoft.com/pricing/details/monitor |
| Key Vault | none (metered per 10k ops) | via Azure | Yes | verified not free |
| Cosmos DB | conflicting figures | — | — | UNVERIFIED, don't use |
| Neon Postgres | ~1 GB, scale-to-zero | No | Paid plan only | secondary source — recheck neon.com/pricing |
| Upstash Redis | 256 MB, 500K cmds/mo | No | PAYG beyond | secondary source — recheck upstash.com/pricing |
| GitHub Actions | public repo unlimited; private 2,000 min/mo | No | Yes (private) | secondary — recheck docs.github.com |
| GHCR | free for public images | No | — | UNVERIFIED |
| Gemini API | model-specific, changes often | No | Paid tier separate | UNVERIFIED — ai.google.dev/gemini-api/docs/rate-limits |
| Terraform state (Azure Storage) | not free | via Azure | Yes (pennies) | UNVERIFIED |
| Neon Postgres major version | Local dev uses pg17 (pgvector/pgvector:pg17); Neon default assumed 17 | No | — | UNVERIFIED — check neon.com/docs before first deploy (P21) |
| Docker Hub pulls | anonymous pull rate limit applies (one image is fine) | No | — | UNVERIFIED — docs.docker.com/docker-hub/usage |
| Upstash Redis server version | Local dev uses redis:8-alpine; Upstash version/BullMQ compatibility not checked | No | — | UNVERIFIED — check upstash.com/docs before first deploy (P21) |
