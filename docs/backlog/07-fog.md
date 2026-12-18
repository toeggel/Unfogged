# 07 Fog

## Goal

The core feature: canvas fog where each spot's fog reflects the time since its latest visit ([ADR 0002](../adr/0002-canvas-fog.md)).

## Scope

`src/fog/FogLayer.ts`: a custom `L.Layer` with a canvas sized to the map container, placed in a pane above the tiles and below the route lines.

`src/fog/drawFog.ts`: the drawing itself, free of Leaflet: `drawFog(ctx, routes, now, toPixel, metresPerPixel)`, where `toPixel(lat, lng)` returns canvas `{ x, y }`. `FogLayer` only calls it with `latLngToContainerPoint`. This keeps a different base map possible later ([idea](../ideas/illustrated-map.md)); don't add any further projection abstraction.

Redraw on `moveend`, `zoomend`, `resize`, and while panning (`move`, throttled with `requestAnimationFrame`), and whenever the routes change.

Each draw:

1. Clear, then fill with the unvisited fog: `rgba(FOG_COLOR, 0.85)`.
2. Sort routes: undated first, then dated by `visitTime` ascending. Skip routes whose bounds are outside the viewport (with padding).
3. For each route, build one path with all its segments (`toPixel`), using round caps and joins and `lineWidth = max(2 * REVEAL_RADIUS_M / metresPerPixel, 4)`. Then:
   - Stroke with `destination-out` to clear the corridor.
   - Stroke with `source-over` in the fog colour at `ageOpacity(visitTime, now)`, or the undated style.

`src/fog/age.ts` (pure):

- `ageOpacity(visitTime, now)`: linear from 0 (fresh) to `MAX_VISITED_OPACITY` = 0.6 at `FADE_DAYS` = 730, then constant.
- Undated: a fixed opacity (~0.35) with a slightly different tint, so it is distinguishable from both dated and unvisited areas.

All tunables are constants at the top of one file.

**Lines** toggle in the toolbar shows/hides `RouteLines`. Persist it in `localStorage`. Default: off.

## Acceptance

- Vitest covers `ageOpacity`: at 0, at mid-fade, past the end, and capped below the unvisited opacity.
- In the browser with imported GPX:
  - corridors are visible at all zoom levels
  - an overlap of an old and a new route looks fresh only where they overlap
  - undated routes look different
  - panning and zooming keep the fog aligned
- Smooth enough on the phone with the owner's ~40 GPX files (device test).

## Notes

- The visit time is per route by design; don't add per-point ages.
- `metresPerPixel` at the map centre latitude is fine.
- If performance is poor with many routes, mention it in the PR rather than adding caching up front.
