# Unfogged — agent guide

A personal fog-of-war map: the routes you have walked clear the fog, and the fog slowly returns with time. Android first (Capacitor); the UI is web. There is one user, who is also the developer.

Work comes from the [backlog](docs/backlog/README.md); follow its workflow. Direction: [requirements](docs/mvp/requirements.md). Decisions: [ADRs](docs/adr/). Vocabulary: [CONTEXT.md](CONTEXT.md).

## Principles

- **Simplicity and YAGNI.** Write the least code that meets the goal. No abstractions, options or config for things that aren't needed yet.
- Requirements and tickets are direction. If a simpler approach preserves the intent, prefer it and say so.
- Errors: let them surface. Handle them only where the user benefits, with a short message. No logging, no error frameworks, no retries.
- Comments only where code would otherwise be surprising.
- Docs for humans: short and only what matters. Don't add docs that nobody asked for.
- Don't bury the owner in questions. Pick a sensible default, mention it in the PR, and ask only when truly blocked.

## Approval for risky actions

Work on repository files, run checks, commit, push branches and open PRs without asking. Before the following actions, explain the impact and get the owner's approval:

- Discarding changes you did not make, rewriting shared Git history or deleting unmerged branches.
- Changing or deleting personal data or pre-existing untracked or ignored files, except generated build outputs and caches.
- Changing files outside the repository, except generated build outputs and caches.
- Pushing to `main`, merging, deploying or publishing releases.
- Accessing secrets, changing system settings or installing software globally.
- Sending personal data or secrets to an external service.

## Stack

React 19, TypeScript (strict), Vite, Tailwind 4, Leaflet + react-leaflet, Dexie (IndexedDB), Vitest, Capacitor 8 (Android).

## Commands

- `npm run dev` — dev server.
- `npm run check` — typecheck, tests and build. Must pass before every PR.
- `npm run format` — Prettier (120 columns). A pre-commit hook also formats staged files.
- APK: see [.github/skills/rebuild-apk](.github/skills/rebuild-apk/SKILL.md). CI also builds a debug APK for every PR.
- Before finishing implementation, load and follow the [review skill](.github/skills/review/SKILL.md). Before creating a PR, load and follow the [pr skill](.github/skills/pr/SKILL.md).

## Structure

```
src/
  map/        Leaflet map, route lines
  fog/        canvas fog layer, age → opacity
  routes/     route model, GPX parsing
  recording/  location wrapper, GPS filter, recording hook
  storage/    Dexie db, backup
  ui/         toolbar, panels
```

Keep pure logic (GPX, filter, age, backup) in plain functions with Vitest tests. Don't write tests for UI glue.

## Conventions

- Coordinates: app and Leaflet use `{ lat, lng }`. GeoJSON (if ever used) uses `[lng, lat]`. Convert explicitly at the boundary.
- Times are epoch milliseconds (`number`).
- Named exports only.
- Dexie live queries are the source of truth for routes; don't mirror them in React state.
- No personal GPX files in git (`public/routes/` is ignored).
