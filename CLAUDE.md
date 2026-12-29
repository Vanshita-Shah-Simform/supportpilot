# SupportPilot

Multi-tenant AI support platform (RAG chatbot, human handoff) + "Ops Copilot" (incident detection, ops agent).
Stack: React+TS · NestJS+TS · Prisma · PostgreSQL+pgvector · Redis/BullMQ · Docker · Azure Container Apps · Terraform · GitHub Actions.

## Non-negotiables
1. **FREE TIER ONLY.** Never add a paid or billable-when-idle resource. See @.claude/rules/free-tier.md. Run `/cost-check` before any cloud/Terraform change.
2. **Tenant isolation.** Every tenant table has `tenant_id` + RLS. Tenant comes from the JWT, never the request body.
3. **Never call a real LLM in tests/CI.** Use the mock provider.
4. **Small steps.** One subtask from `docs/TASKS.md` per change. Tick it when done.
5. **Official generators, latest versions, TypeScript only** (see @.claude/rules/tooling.md).
6. **No new dependency without a one-line justification** in the PR/commit body.

## Rules (auto-loaded from `.claude/rules/`)
free-tier · git-commits · api-design · folder-structure · backend-style · frontend-style · security · testing · teaching · tooling

## Workflow
`/task [id]` (brief → build → walkthrough) → `/review` → `/commit`. `/explain` re-explains any code. `/cost-check` for anything cloud.
Skills: free-tier-check, nest-module, react-component, prisma-change, llm-feature.
Agents: free-tier-auditor, tenant-isolation-reviewer, api-reviewer.

## Reference docs
`docs/TASKS.md` (plan) · `docs/free-tier-limits.md` (verified quotas; update when you verify one)

## Style of work
Compact files (<200 lines), modular, no speculative abstractions, no dead code. Ask before big decisions.
