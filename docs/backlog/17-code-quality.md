# 17 Improve code quality and maintainability

## Goal

Make the code base simpler and easier to change without changing user-visible behavior.

## Scope

- Do a deep dive across `src/`: architecture, module boundaries, duplication, complex control flow, unclear names, unnecessary abstractions, and other code smells. The known items below are a starting point, not the full list.
- Capture findings with file locations, impact, and a proposed simplification. Prioritize changes that remove code or make behavior easier to follow.
- Review findings with the owner, then implement agreed changes in small, behavior-preserving steps. Add focused tests only where pure logic is moved or fixed.

## Known findings

- [`MapScreen.tsx`](../../src/map/MapScreen.tsx) and [`useRecording.ts`](../../src/recording/useRecording.ts) duplicate the "last route point" lookup. Move it into the route model with tests.
- `RecordingPosition` in `MapScreen.tsx` detects new positions by object identity, not coordinates. Compare coordinates so following doesn't depend on object stability.
- `FogOverlay` in `MapScreen.tsx` creates and styles the fog pane, while `FogLayer` assumes it exists. Let `FogLayer` own its pane setup.
- `RecordingPosition` also shows the position outside recording. Consider renaming it to `PositionMarker`.

## Acceptance

- A short findings report covers the whole code base, including the known findings.
- Agreed changes are implemented, or split into follow-up tickets when they are too large.
- Behavior stays the same; `npm run check` passes. Device-test recording, following, and fog when touched.

## Out of scope

Features, UI redesign, dependency upgrades, and new frameworks or state-management layers.

## Findings report

- `src/routes/route.ts` and `src/recording/useRecording.ts`: the last-route-point lookup was duplicated. Segments are never empty, so `segments.at(-1)?.at(-1)` replaces both.
- `src/map/MapScreen.tsx`: the position marker followed by object identity. Follow only when the coordinates change and rename the component `PositionMarker`.
- `src/fog/FogLayer.ts` and `src/map/MapScreen.tsx`: fog pane setup was owned by the overlay while `FogLayer` assumed it existed. `FogLayer.onAdd` now creates and styles the pane.
- Simplification pass: Leaflet bounds and `{ lat, lng }` points are used directly, one shared `Icon`, flatter GPX parsing and location tracking, and fewer recording states and `useCallback`s. Fog no longer throttles redraws with `requestAnimationFrame`; Leaflet already sends one move per frame.
- `src/routes/gpx.ts`: GPX dates used `Math.min(...times)`, which throws on tracks with about 150k points. Use the first and last point time.
- `src/recording/useRecording.ts`: stopping clears recording state only after GPS has stopped, so a failed stop can be retried.
- `src/` as a whole: no larger module split or abstraction was needed. Pure route, fog, filter, import, and backup logic is already separated from React and storage glue.
