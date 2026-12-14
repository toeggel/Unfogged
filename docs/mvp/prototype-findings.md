# Prototype findings

Results of a reverse-engineering analysis of the prototype (December 2026). Each finding was checked by running the code (browser tests with synthetic locations and synthetic GPX files, or by calling the geometry functions directly), not only by reading it. Use this to understand what to keep and what to fix; the target behaviour is in [requirements.md](requirements.md).

## Build status

- `npm run build`, `npm run build:android` and `tsc --noEmit` pass.
- The JS bundle is ~728 kB (Vite chunk-size warning).
- Native APK on a device, real GPS accuracy, battery use and background recording were **not** tested.

## What works

- A full-screen Leaflet map with street and satellite layers and a collapsible bottom panel.
- Fog geometry: a world polygon minus a ~40 m buffer around each route (`src/routes/buildRouteMask.ts`). A synthetic check confirmed points inside 40 m are clear and points just outside are fogged.
- GPX parsing in the browser, plus Ramer–Douglas–Peucker simplification (`src/routes/gpxImport.ts`).
- Local storage through localForage (`src/storage/routeStore.ts`).

## Defects and gaps

| Area              | Finding                                                                                                                                                                  | Where                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Time semantics    | The "date filter" slider does not filter. All routes still clear fog; the slider only changes how age maps to opacity across 10 buckets. Undated routes count as newest. | `src/utils/array-helper.ts`, `src/components/RouteMaskLayer.tsx` |
| Uploads           | A second import replaces the first batch. Uploaded routes are lost after a reload.                                                                                       | `src/components/MapView.tsx` (`setUploadedRoutes`)               |
| Live saving       | The 10-second save timer is recreated on each position update, so continuous movement never saves (13 updates at 1 s → 0 saves).                                         | `src/components/MapView.tsx` (`setInterval` effect)              |
| Restore           | Saved live routes stay in IndexedDB but are never loaded back onto the map. `getAllRoutes` is unused.                                                                    | `src/storage/routeStore.ts`                                      |
| Live dates        | Live routes have no route timestamp.                                                                                                                                     | `src/hooks/useLiveRoute.ts`                                      |
| Recording         | Recording starts automatically when the page mounts; there is no start/stop.                                                                                             | `src/hooks/useLiveRoute.ts`                                      |
| Closed loops      | An exactly closed loop simplifies to two identical points, so the loop is lost.                                                                                          | `simplifyRoute` in `src/routes/gpxImport.ts`                     |
| Segments          | Separate GPX segments are joined into one line, revealing ground across gaps.                                                                                            | `parseGpxToStrollRoute`                                          |
| Overlap           | Identical or overlapping routes produce overlapping fog features instead of the latest visit winning.                                                                    | `createLayeredFogRings` in `src/routes/buildRouteMask.ts`        |
| Import validation | Empty files are accepted, invalid coordinates (NaN) are accepted, and an invalid `<time>` throws. Users get no feedback.                                                 | `src/routes/gpxImport.ts`                                        |
| Location UI       | With no position fix, the marker still shows at a hardcoded fallback location. Permission denial is only logged. Every update re-centres the map to zoom 16.             | `src/components/MapView.tsx`, `src/components/FlyToLocation.tsx` |
| Offline           | There is no service worker, and the manifest's PNG icons are missing.                                                                                                    | `public/manifest.webmanifest`                                    |
| Android           | The manifest declares only the `INTERNET` permission, not location permissions.                                                                                          | `android/app/src/main/AndroidManifest.xml`                       |
| Privacy           | 41 personal GPX files are bundled into `public/routes/` and deployed publicly. The MVP removes bundled routes.                                                           | `public/routes/`, `vite.config.mjs`                              |

## Reusable as-is or with small changes

- The domain vocabulary in [CONTEXT.md](../../CONTEXT.md): Stroll Route, Route Point, Mask, Fog Ring, Live/Uploaded Route.
- The folder split: geometry in `src/routes/`, persistence in `src/storage/`, rendering in `src/components/`.
- The coordinate-order conventions in `.github/instructions/copilot.instructions.md`.
