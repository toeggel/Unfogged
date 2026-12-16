# 01 Clean skeleton

## Goal

Replace the prototype with an empty, working app skeleton for the rewrite ([ADR 0001](../adr/0001-rewrite-on-existing-platform.md)).

## Scope

- Delete all of `src/` except the entry files, which are reduced to a placeholder `App` (full-screen, shows "Unfogged").
- Delete `public/routes/` (personal GPX files), `docs/review/`, `.dockerfile`, the `__BUNDLED_GPX_FILES__` wiring in `vite.config.mjs`, and the `build:android` mode. Use one `base` that works for both web and Capacitor (relative `./` is fine).
- Remove dependencies: all `@turf/*`, `@types/geojson`, `localforage`, `@heroicons/react`, `autoprefixer`, `postcss`, and any others that become unused.
- Add `vitest` and `dexie` + `dexie-react-hooks`. Add `fake-indexeddb` as a dev dependency for storage tests.
- Scripts: `dev`, `build`, `preview`, `test` (`vitest`), `format`, `check` = `tsc --noEmit && vitest run --passWithNoTests && vite build`.
- Fix `public/manifest.webmanifest` so it only references icons that exist (`favicon.svg` is enough).
- Add `public/routes/` to `.gitignore` so the owner can keep local GPX files there without committing them.
- Folder skeleton, created only when first needed: `src/{map,fog,routes,recording,storage,ui}`.
- Update `.github/instructions/copilot.instructions.md` (geo rules): remove Turf and buildRouteMask references and keep the lat/lng vs `[lng, lat]` rule.
- Update `.github/skills/rebuild-apk/SKILL.md` to the new scripts.
- `README.md`: a few lines (what it is, `npm install`, `npm run dev`, `npm run check`, APK build pointer). Nothing else.

## Out of scope

Any feature. CI changes (ticket 02).

## Acceptance

- `npm run check` passes.
- `npm run dev` shows the placeholder.
- `npx cap sync android` still works.
- No prototype feature code is left in `src/`.
