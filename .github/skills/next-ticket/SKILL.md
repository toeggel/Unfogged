---
name: next-ticket
description: "Implement the next Unfogged backlog ticket end to end: pick it, branch, implement, run checks, open a PR into main."
disable-model-invocation: true
argument-hint: "Optionally: ticket number"
---

1. Read [docs/backlog/README.md](../../../docs/backlog/README.md) and [AGENTS.md](../../../AGENTS.md).
2. Follow the backlog workflow's sync and cleanup steps, then reread the backlog on `main`.
3. Pick the ticket: the one passed as an argument, or else the next ready one as defined in the backlog workflow. Say which in one line and start. Don't wait for confirmation.
4. Follow the rest of the backlog workflow (branch, implement, `npm run check`, browser check, fresh review, mark it done, PR into `main`).
5. Finish with 2–4 lines: the PR link, any deviations or defaults chosen, and what the owner must test (if anything).
