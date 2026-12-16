---
name: next-ticket
description: "Implement the next Unfogged backlog ticket end to end: pick it, branch, implement, run checks, open a PR into rewrite."
disable-model-invocation: true
argument-hint: "Optionally: ticket number"
---

1. Read [docs/backlog/README.md](../../../docs/backlog/README.md) and [AGENTS.md](../../../AGENTS.md).
2. Pick the ticket: the one passed as an argument, or else the next ready one as defined in the backlog workflow. Say which in one line and start. Don't wait for confirmation.
3. Follow the backlog workflow to the end (branch, implement, `npm run check`, mark it done, PR into `rewrite`).
4. Finish with 2–4 lines: the PR link, any deviations or defaults chosen, and what the owner must test (if anything).
