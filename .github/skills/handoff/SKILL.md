---
name: handoff
description: "Resume the Unfogged MVP rebuild on a new machine or in a new session: load the handoff, requirements and prototype findings, then continue with the next step."
disable-model-invocation: true
argument-hint: "Optionally: what to work on next"
---

Resume work on the Unfogged MVP rebuild.

1. Read these files fully, in this order:
   - [docs/HANDOFF.md](../../../docs/HANDOFF.md) — current state, working style and suggested next steps
   - [docs/mvp/requirements.md](../../../docs/mvp/requirements.md) — agreed MVP direction
   - [docs/mvp/prototype-findings.md](../../../docs/mvp/prototype-findings.md) — verified prototype defects
   - [AGENTS.md](../../../AGENTS.md) and [CONTEXT.md](../../../CONTEXT.md) — stack, conventions and vocabulary
2. Briefly summarise where the work stands and the next step you propose, in a few lines.
3. If the user passed an argument, treat it as what to work on next. Otherwise propose the next step from the handoff and wait for confirmation before making changes.

Keep to the working style in the handoff: simplicity first, requirements are direction rather than hard constraints, and don't bury the user in questions.

When a session ends with meaningful progress, update the "Where we are" and "Suggested next steps" sections of `docs/HANDOFF.md` so the next session can pick up from there.
