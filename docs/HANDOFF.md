# Handoff — Unfogged MVP rebuild

Last updated: 2026-12-14. Start here when continuing on another machine or in a new agent session. Run `/handoff` in Copilot Chat to load this automatically.

## Where we are

1. **Done:** reverse-engineered the prototype's requirements and checked its behaviour → [docs/mvp/prototype-findings.md](mvp/prototype-findings.md).
2. **Done:** agreed a simple MVP direction with the owner → [docs/mvp/requirements.md](mvp/requirements.md).
3. **Next:** plan and build the MVP. No MVP code has been written yet; `src/` is still the prototype.

## How to work on this

- **Simplicity first.** This is a personal app. Requirements are direction, not hard constraints. If something adds unreasonable complexity, suggest a simpler alternative that keeps the vision.
- **Don't get lost in questions.** Ask only when a decision genuinely blocks progress; otherwise pick a sensible default and say so.
- **Deferred topics** (distribution, exact fog controls, map provider, technology, scaling) should not be pressed now.
- Follow [AGENTS.md](../AGENTS.md) and `.github/instructions/` for stack, commands and coding conventions. Validate with `npm run build` (there is no test runner).

## Suggested next steps

A proposed order, not a fixed plan. Each step should leave a working app.

1. **Durable route history.** One store for all routes, with a stable id, source (recorded/imported), optional date, and segments. Load everything on startup. Remove bundled routes from `public/routes/` and the `__BUNDLED_GPX_FILES__` wiring.
2. **GPX import.** Keep segments and dates, skip duplicates, report invalid files, and persist the result. Fix closed-loop simplification.
3. **Fog by age.** Use the latest visit per spot, render undated routes in a distinct style, and include an optional route-line overlay. Replace the date slider.
4. **Manual recording.** Add start/stop, filter poor fixes, split on jumps, and save incrementally. First in the foreground, then with the screen off via a Capacitor background-location plugin, adding Android location permissions.
5. **Route list.** Add the route list with delete-one and delete-all, plus backup to a single file and a merging restore.

## Repository notes

- The Android project is under `android/`; `/rebuild-apk` builds a debug APK.
- `docs/review/architecture-review-*.html` is an earlier architecture review of the prototype; it is useful background but predates the MVP direction.
