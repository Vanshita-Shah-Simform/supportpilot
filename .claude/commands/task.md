---
description: Do the next (or a given) subtask or whole parent task from docs/TASKS.md, with a brief first and a walkthrough after. Usage: /task [id e.g. 12.3 or 12]
---
Task: $ARGUMENTS (if empty, take the first unchecked subtask in `docs/TASKS.md`).
1. **Brief** per `.claude/rules/teaching.md`. Read the subtask + parent + relevant rules first. STOP and wait for the user's "go".
2. Implement ONLY this scope (use matching skill if any). Keep files small and modular.
3. If it touches cloud/IaC/AI APIs, apply `free-tier-check` first.
4. Run lint, typecheck, and related tests.
5. Tick `- [x]` in `docs/TASKS.md`.
6. **Walkthrough** (file by file, line by line) per `.claude/rules/teaching.md`. Do not commit unless asked.
