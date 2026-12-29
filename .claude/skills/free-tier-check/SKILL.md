---
name: free-tier-check
description: Evaluate whether a cloud/SaaS/AI service is truly free before adding it. Use whenever a new service, Terraform resource, or API is proposed.
---
# free-tier-check

1. Search the **official vendor pricing/free page** (not blogs). Note URL + date.
2. Answer all five, in a table:
   - Type: always-free / time-limited / credits
   - Quotas and limits
   - Card or billing account required?
   - Can it charge after limits (and when idle)?
   - Free alternative
3. Verdict: ✅ safe · ⚠️ safe with guardrails (list them) · ❌ not free.
4. Unverifiable ⇒ say "UNVERIFIED"; do not assume free.
5. Add/update the row in `docs/free-tier-limits.md`.
6. ⚠️/❌ ⇒ propose the free alternative and ask the user before proceeding.
