---
name: review
description: "Review Unfogged changes for correctness and simplicity before implementation finishes and before creating a PR."
---

# Review changes

Review the ticket and all proposed changes against the base branch, including staged, unstaged and untracked files. Read surrounding code where needed to understand the behavior.

- **Correctness:** Check acceptance criteria, edge cases, regressions and error handling. Look for missing tests for changed behavior and risks to data.
- **UX:** For UI changes, check the result on a phone-sized screen. Is it visually clear, easy to use, and obvious what happened? Flag confusing states or controls; prefer simple fixes over extra features.
- **Formatting:** Check changed files with the existing formatter where applicable.
- **Quality:** Prefer the simplest solution that meets the goal. Look for unnecessary abstractions, configuration, duplication, complex control flow and other code smells. Apply repository conventions and relevant best practices, not hypothetical future needs.

Report actionable findings with their impact and file locations, most important first. For example, flag an abstraction with only one use that makes the change harder to follow; don't request one merely for consistency with a generic pattern. Note any validation gaps. Avoid unrelated cleanup and subjective nits.

For a standalone review, report findings without changing code. Before a PR, fix actionable findings, review the fixes and rerun affected checks. If a finding cannot be resolved, surface it rather than silently proceeding.
