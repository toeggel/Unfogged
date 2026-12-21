---
name: explain-pr
description: "Explain a pull request to another developer in plain language, with code links, important design decisions, trade-offs, and limitations. Use for PR walkthroughs, 'explain this PR', or /explain-pr with an optional PR number or URL."
---

# Explain a PR

Give the walkthrough a PR author would give another developer: what changed, how it works, and why the important choices matter. Make it understandable to a junior without teaching basic syntax. Explain, do not merely summarize the diff.

This is a read-only task. Do not edit files, switch branches, run builds or tests, or post to GitHub unless asked.

## Gather evidence

1. Use the named PR, or find the current branch's PR with `gh pr view`. If the target is ambiguous, ask.
2. Read its description and complete diff against its actual base. Inspect the changed code at the PR's head and enough surrounding code to understand the relevant callers, helpers, and data flow. Do not assume the current checkout matches the PR or include unrelated local changes.
3. Read the linked ticket and relevant tests or decisions. Consult discussion or commit history only when needed to clarify an important choice. For a large PR, list changed files first and inspect the substantive changes in bounded chunks; skip generated noise.
4. Separate what the code demonstrates, what the author documents, and what you infer. Never invent rejected alternatives, debugging history, workarounds, or claims of authorship. Say "This appears intended to..." when reasoning is inferred.

## Build the explanation

Start with the problem and the user-visible before/after in a few sentences. Then organize around behavior and decisions, not files or commit order.

- **Follow one concrete example.** Trace a typical action from its entry point through the important state or data changes to the result. Identify the source of truth and async boundaries where they matter.
- **Explain the few consequential choices.** Usually two to four are enough. For each, connect the constraint, the chosen approach, and its practical benefit or cost. Discuss alternatives only when documented or useful for understanding a real trade-off; label your own comparisons.
- **Show where it happens.** Link each major mechanism to its implementing symbol or exact lines. Use local absolute file links with line numbers only when they match the PR; otherwise use GitHub permalinks pinned to the inspected commit. Small code excerpts are optional, not a substitute for explanation.
- **Cover the non-obvious parts.** Explain relevant failure handling, edge cases, compatibility constraints, workarounds, and deliberately deferred work. Describe a workaround's limitation, not just its mechanics. Omit this section if there is nothing meaningful to say.
- **Be precise about validation.** Distinguish tests you read, checks reported by the PR or CI, and checks actually run in this session. State important gaps without claiming that a test's existence proves it passed.

Use these as an adaptable outline:

1. **What this changes**
2. **How it works**, following the example with code links
3. **Why this approach**, focused on the important decisions
4. **Limits and validation**, only what matters

For a small PR, combine sections. For a large PR, start with the big picture and deepen only the key paths. End once the reader can explain the change back; do not pad the answer to fill the outline.

## Voice and focus

- Sound like a helpful developer walking a colleague through their work, not a changelog or a formal architecture report.
- Use short paragraphs and concrete language. Define unfamiliar terms briefly where they first matter.
- Explain the "why" alongside the "what". Do not narrate every import, prop, utility class, or line.
- Avoid unexplained jargon, sales language, generic praise, and speculative design stories.
- This is not a code review. Mention a concrete defect if you discover one, with evidence and impact, but do not turn the walkthrough into an unsolicited refactor plan.

## Example of the level of explanation

Weak: "Adds validation to the settings save handler."

Better, for a hypothetical settings PR: "Previously, an invalid setting could be saved and only cause a failure when the app restarted. The save handler now validates the input before writing it. If validation fails, the user sees which value needs fixing and the previously saved settings stay intact. The important choice is checking at the write boundary, so every caller gets the same protection, not just this form."

In an actual walkthrough, link those statements to the validation, write, and error-display code. Explain the verified mechanism, not an imagined story about how the author arrived at it.
