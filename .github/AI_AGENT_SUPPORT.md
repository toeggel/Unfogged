# Unfogged AI Support Status

This document tracks implementation reality for AI agents.

Last reviewed: 2026-06-04

## Current State

### Implemented

- React + Vite + TypeScript app with strict mode enabled
- Tailwind v4 via Vite plugin
- Leaflet/React-Leaflet map with route and fog rendering
- GPX import and simplification pipeline
- Live route tracking via geolocation watcher
- Local persistence with IndexedDB via localforage

### Confirmed Code Anchors

- Main map orchestration: [src/components/MapView.tsx](../src/components/MapView.tsx)
- Fog geometry and ring generation: [src/routes/buildRouteMask.ts](../src/routes/buildRouteMask.ts)
- GPX parse and simplify: [src/routes/gpxImport.ts](../src/routes/gpxImport.ts)
- Imported route loading and cache: [src/hooks/useImportedRoutes.ts](../src/hooks/useImportedRoutes.ts)
- Live route hook: [src/hooks/useLiveRoute.ts](../src/hooks/useLiveRoute.ts)
- IndexedDB route store: [src/storage/routeStore.ts](../src/storage/routeStore.ts)

## Known Gaps

- No lint script configured in [package.json](../package.json)
- No test script configured in [package.json](../package.json)
- Map/fog defaults are hardcoded in [src/components/MapView.tsx](../src/components/MapView.tsx)
- Geolocation behavior depends on browser permissions and device support

## Near-Term Priorities

1. Add configurable map and fog settings (radius, levels, defaults)
2. Add a lightweight lint setup and script
3. Add basic test harness for pure logic modules
4. Improve docs-to-code sync checks for AI instructions

## Agent Notes

- Do not claim lint or tests passed unless those scripts exist and were run.
- Treat source files as authoritative when docs disagree.
- When changing behavior defaults, update both docs and constants references in the same PR.

## Related Docs

- [copilot-instructions.md](./copilot-instructions.md)
- [instructions/project.instructions.md](./instructions/project.instructions.md)
- [instructions/coding.instructions.md](./instructions/coding.instructions.md)
- [instructions/MAINTENANCE.md](./instructions/MAINTENANCE.md)

