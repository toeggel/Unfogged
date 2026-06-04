# Unfogged Agent Instructions

Use this file as the minimal startup guide for AI coding agents in this repository.

## Read First

- Project goals and architecture: [project.instructions.md](./instructions/project.instructions.md)
- Coding standards and naming conventions: [coding.instructions.md](./instructions/coding.instructions.md)
- Implementation status and roadmap: [AI_AGENT_SUPPORT.md](./AI_AGENT_SUPPORT.md)

If docs conflict with code, trust the code and update docs in the same PR.

## Command Runbook

- Install: `npm install`
- Dev server: `npm run dev`
- Production build: `npm run build`
- Preview build: `npm run serve`
- Format: `npm run format`

There is currently no configured lint or test script. Do not claim tests/lint passed unless you actually added and ran them.

## Architecture Snapshot

- App stack: React 19 + Vite + TypeScript + Tailwind CSS + Leaflet/React-Leaflet
- Offline storage: IndexedDB via `localforage`
- Main source areas:
  - `src/components`: UI and map-facing components
  - `src/hooks`: side-effect/state hooks (geolocation, live route, imported routes)
  - `src/routes`: GPX parsing and fog mask geometry
  - `src/storage`: persistence layer abstractions
  - `src/map`: map utilities/config helpers
  - `src/utils`: pure helpers

## Working Conventions

- TypeScript strict mode is enabled; avoid `any`.
- Prefer named exports; avoid default exports.
- Follow existing file naming patterns:
  - Components: `PascalCase.tsx`
  - Hooks: `useThing.ts`
  - Generic helpers: `kebab-case.ts`
- Use Tailwind utility classes for styling; avoid inline styles.
- Keep logic in hooks/util modules when component bodies get dense.

## Known Pitfalls

- Some docs still describe planned features as missing or vice versa; verify implementation before scoping work.
- Key map/fog parameters are hardcoded in `src/components/MapView.tsx`; avoid silently changing behavior defaults.
- App is deployed with Vite base path `/Unfogged/`; preserve this unless deployment target changes.
- Geolocation and map behavior are permission/network sensitive; include manual validation notes for location-dependent changes.

## PR Expectations For Agent Changes

- Keep changes focused and minimal.
- Preserve existing architecture and naming unless refactor is requested.
- Add/update short docs when behavior changes.
- Include the exact commands run and the observed result in your final summary.
