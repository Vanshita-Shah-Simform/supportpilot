---
description: Create a conventional commit for the staged/working changes
---
Follow `.claude/rules/git-commits.md`.
1. `git status` + `git diff` (staged first). If mixed concerns, propose splitting.
2. Refuse to commit secrets/.env/tfstate.
3. Draft `type(scope): subject` + short why-body + `Task: Pn.m`. Show it, then commit.
