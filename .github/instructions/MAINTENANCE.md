# AI Documentation Maintenance Runbook

Use this runbook to keep .github AI docs accurate and useful.

## Primary Rule

When code behavior changes, update the relevant AI docs in the same PR.

## Source Of Truth Policy

- Source code is authoritative.
- package.json is authoritative for runnable commands.
- Docs should describe current behavior, not aspirational plans.

## Update Workflow

1. Identify changed behavior and impacted modules.
2. Update implementation status in [AI_AGENT_SUPPORT.md](../AI_AGENT_SUPPORT.md).
3. Update architecture context in [project.instructions.md](./project.instructions.md) if boundaries changed.
4. Update coding conventions in [coding.instructions.md](./coding.instructions.md) only when a pattern changes.
5. Verify links from [README.md](../README.md) and [DECISION_TREE.md](../DECISION_TREE.md).

## Quality Gates

- No broken internal links.
- No references to missing scripts.
- No references to non-existent files.
- No duplicated long explanations across multiple docs.
- No stale version or stack claims.

## Monthly Hygiene

- Re-verify stack versions against [package.json](../../package.json).
- Re-verify deployment assumptions against [vite.config.mjs](../../vite.config.mjs).
- Remove or rewrite guidance that no longer matches src behavior.
- Keep startup docs short and link to detail docs.

## Common Anti-Patterns

- Large roadmap sections without current-state checks.
- Repeating the same guideline in multiple files.
- Normative wording without code anchors.
- Claiming lint/tests are part of workflow when scripts do not exist.
