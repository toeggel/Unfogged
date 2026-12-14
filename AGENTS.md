# Unfogged — AI agent guide

Unfogged is a mobile-first PWA that renders a "fog of war" map: areas the user has walked are revealed, everything else stays fogged. See [README.md](README.md) for the product overview and the full Android/Capacitor build instructions.

An MVP rebuild is in progress. Start with [docs/HANDOFF.md](docs/HANDOFF.md) (or run `/handoff`); the target behaviour is in [docs/mvp/requirements.md](docs/mvp/requirements.md).

## Stack

- **React 19** + **TypeScript** (strict) + **Vite 7**, ES modules only.
- **Leaflet** / **react-leaflet 5** for the map.
- **Turf.js** (`@turf/*`) for all geospatial math (buffer, union, difference).
- **localForage** (IndexedDB) for offline route storage.
- **Tailwind CSS 4** via `@tailwindcss/vite` (utility classes in JSX, no config file).
- **Capacitor 8** wraps the built `dist/` into an Android app.

## Commands

- `npm run dev` — Vite dev server at `http://localhost:5173`.
- `npm run build` — production build to `dist/`.
- `npm run serve` — preview a production build.
- `npm run format` — Prettier (`printWidth: 120`); run before finishing edits.

There is **no test runner and no ESLint config** despite the README mentioning ESLint. Do not assume `npm test` or lint scripts exist. Validate changes with `npm run build`.

## Architecture

Data flows: GPX/live GPS → `StrollRoute` → `buildRouteMask` → GeoJSON layers on the map.

- [src/components/MapView.tsx](src/components/MapView.tsx) — top-level orchestrator. Owns the date filter, combines imported + uploaded + live routes, calls `buildRouteMask`, and renders the map. The bundled GPX file list is **hardcoded** in the `GPX_FILES` array here.
- [src/routes/buildRouteMask.ts](src/routes/buildRouteMask.ts) — core fog logic. Buffers routes, subtracts them from a world polygon to create the mask, and builds graduated `FogRing`s. `StrollRoute` and `FogRing` are the central domain types (defined here).
- [src/routes/gpxImport.ts](src/routes/gpxImport.ts) — parses GPX via `DOMParser` and simplifies routes with Ramer–Douglas–Peucker (`simplifyRoute`).
- [src/hooks/](src/hooks/) — `useImportedRoutes` (fetch + cache bundled GPX), `useLiveRoute` (live GPS via `watchPosition`), `useGeolocation`.
- [src/storage/routeStore.ts](src/storage/routeStore.ts) — localForage instance (`Unfogged`/`routes`); all persistence goes through `saveRoute`/`getRoute`/`getAllRoutes`.
- [src/components/RouteMaskLayer.tsx](src/components/RouteMaskLayer.tsx) — renders the mask + fog rings as `GeoJSON` layers with graduated opacity.
- [public/routes/](public/routes/) — bundled sample GPX workout files.

## Conventions

- **GeoJSON coordinate order is `[lng, lat]`** (Turf/GeoJSON), but `RoutePoint` and Leaflet use `{ lat, lng }` / `latLng`. Keep the boundary conversions explicit — this is the most common source of bugs.
- Components are function components with named exports (`export const X: React.FC = ...`); no default exports.
- Prefer `useMemo`/`useEffect` for derived route/mask state, matching `MapView`.
- Keep geospatial computation in `src/routes/`, persistence in `src/storage/`, rendering in `src/components/`.

## Android / Capacitor

After changing React code, rebuild the APK with `npm run build` → `npx cap sync android` → `cd android && ./gradlew assembleDebug`. Full steps and SDK setup are in [README.md](README.md#capacitor--android-build).
