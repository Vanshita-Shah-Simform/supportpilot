# Free tier only (hard rule)

## Allowed
Azure Container Apps (minReplicas 0), Azure Functions (consumption), Log Analytics/App Insights (<5 GB/mo, daily cap),
Neon Postgres, Upstash Redis, GHCR (public), GitHub Actions (public repo), Terraform, Ollama (local), free LLM API tiers.

## Forbidden (bills while idle or has no free tier)
Azure: VMs, AKS, Application Gateway, NAT Gateway, Azure Cache for Redis, Azure SQL/Postgres Flexible (unless verified free), Front Door, Bastion, Azure OpenAI, public IPs.
AWS/GCP: EC2/Compute Engine, RDS/Cloud SQL, ElastiCache/Memorystore, NAT, load balancers.
Key Vault only as an explicit, user-approved stretch (metered).

## Process
1. New service? Use skill `free-tier-check`. Record result in `docs/free-tier-limits.md`.
2. Unverified quota = unverified. Check the official vendor page, cite the URL.
3. Non-prod: scale to zero, destroy when idle. Daily caps on logs and LLM tokens.
4. Never run `terraform apply` before the user reviews `terraform plan`.
5. Load tests run locally or against the mock LLM only.
6. If unsure whether something is free, STOP and ask.
