---
description: Review current changes against project rules using specialist agents
---
In parallel, run agents `api-reviewer` and `tenant-isolation-reviewer` (and `free-tier-auditor` if infra/deps changed) on `git diff`.
Merge into one list: Must-fix / Should-fix / Nits, with `file:line`. Do not edit code.
