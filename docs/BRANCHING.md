# Branching & merging

Trunk-based: short-lived branches off `main`, merged by PR after CI passes. `main` is always deployable.

## Branches
- Names: `feat/p12-rag-chat`, `fix/<short>`, `chore/<short>`, `docs/<short>`. Lowercase, hyphens, task id first.
- One task (or a few closely related subtasks) per branch. Keep it open for days, not weeks.
- Never commit to `main` directly. Branch protection (task 7.12) enforces this.

## Commits
- Conventional Commits with a scope and a `Task: P<n>.<m>` line (enforced by commitlint).
- One subtask = one commit. Hooks run lint-staged on commit and commitlint on the message.

## Pull requests
1. Push the branch and open a PR using the template.
2. PR title = the Conventional Commit subject (`feat(kb): add upload endpoint`); CI lints it (task 7.8).
3. Wait for required checks (lint, typecheck, tests, build, security scans) to pass.
4. **Squash merge** so `main` has one commit per PR. The squash message keeps the `Task:` line.
5. Delete the branch after merge.

## Keeping a branch current
- `git fetch origin && git rebase origin/main`. No merge commits from `main` into a branch.
- After a rebase, push with `git push --force-with-lease` (only on your own branch).

## Releases
Tags `vX.Y.Z` on `main` trigger staging, then prod with approval (tasks 23.4-23.5).
