---
name: pr
description: "Use whenever creating an Unfogged pull request, including draft PRs, to write its title and description."
---

# Write a PR

Before creating a PR, load and follow the [review skill](../review/SKILL.md) if the final changes have not already been reviewed.

Review the ticket, diff and validation results before writing. Keep the title and description concise and factual.

- Title: prefix the ticket number, then describe the outcome, e.g. `01: Clean prototype skeleton`. Do not use a vague title such as `Updates`.
- Summary: briefly explain what changed and why, including relevant deviations or defaults.
- Validation: list checks actually run and their results. Include device test steps when the ticket requires them; say explicitly if a check was not run.
- For a draft blocked by a question, state the blocker and what is needed to proceed.

Do not claim a check passed unless it was run. Do not invent a ticket number if none applies.
