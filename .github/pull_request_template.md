## Summary
<!-- What changed and why (not how). One subtask = one PR where possible. -->

Task: P<n>.<m>

## How it was tested
<!-- Commands run, tests added, manual steps. -->

## Checklist
- [ ] PR title is a Conventional Commit: `type(scope): subject`
- [ ] `pnpm lint`, `pnpm typecheck` and tests pass
- [ ] No secrets, `.env`, or Terraform state committed
- [ ] Tenant isolation considered (tenant from JWT, RLS, cross-tenant test for new tables)
- [ ] Free-tier impact: none / described below
- [ ] New dependencies justified below (or none)
- [ ] Docs / `docs/TASKS.md` updated

## Free-tier impact / new dependencies
<!-- "None", or the service/quota used and why it is free. -->
