# Git & commits

- Conventional Commits: `type(scope): subject` — types: feat fix refactor test docs chore ci build perf.
- Scope = module or app (`auth`, `kb`, `web`, `infra`). Subject: imperative, ≤72 chars, no period.
- Body: why, not what. Include `Task: P12.3` and any new-dependency justification.
- One subtask = one commit. No mixed concerns. No drive-by reformatting.
- Branches: `feat/p12-rag-chat`, `fix/…`, `chore/…`. Never commit to `main` directly.
- Never commit: `.env*` (except `.env.example`), keys, `*.tfstate`, `*.tfvars` with secrets.
- Before commit: lint + typecheck + affected tests pass.
- Only commit/push when the user asks.
