---
name: pr
description: "Use whenever creating an Unfogged pull request, including draft PRs, to write its title and description."
---

# Write a PR

Review the ticket, diff and validation results before writing. Keep the title and description concise and factual.

- Title: prefix the ticket number, then describe the outcome, e.g. `01: Clean prototype skeleton`. Do not use a vague title such as `Updates`.
- Summary: briefly explain what changed and why, including relevant deviations or defaults.
- Acceptance: one line per acceptance bullet of the ticket (without a ticket: checks run and results), with how it was verified or "not verified". Include device test steps when the ticket requires them.
- Review: findings of a fresh-subagent review (backlog step 7), how each was fixed, and any left unresolved.
- For a draft blocked by a question, state the blocker and what is needed to proceed.

Do not claim a check passed unless it was run. Do not invent a ticket number if none applies.
