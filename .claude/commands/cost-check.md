---
description: Audit current changes/infra for anything that could cost money
---
Run the `free-tier-auditor` agent over: `git diff`, `infra/terraform/**`, `.github/workflows/**`, `docker-compose*`, new dependencies/APIs.
Report: ✅/⚠️/❌ per item, quota headroom vs `docs/free-tier-limits.md`, and required guardrails. Do not change anything.
