---
name: resume
description: "Read-only project recap for returning to Unfogged after a break."
disable-model-invocation: true
---

Reconstruct the current project state; change nothing.

1. Read the backlog table and Notes, requirements, ADRs, and every `done` ticket. Use the ticket goals and acceptance criteria to understand what is implemented. If completion is ambiguous, inspect the relevant code.
2. Check the current branch, working tree and recent commits with Git.
3. If `gh` is available, check open PRs targeting `rewrite`. If not, say PR status could not be checked; do not guess.
4. Report in at most 150 words. Use plain language that will make sense after a six-month break:
   - A short narrative of the project state: what the app can do now, what remains, and where work left off.
   - Briefly cover what has happened recently and what may happen next, based only on verified commits, completed work and ready/blocked tickets.
   - Any open PRs, blocked tickets, local changes or Notes that need attention; omit empty sections.
   - The next ready ticket by name and the exact way to start it (for example, `/next-ticket 04`).
   - If the working tree is on a ticket branch or has uncommitted changes, say so before recommending new work.

Treat the backlog as the status source. Mention uncertainty or missing access instead of filling gaps with assumptions.
