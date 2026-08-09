---
description: "Use when working with map coordinates, GeoJSON, Turf.js geospatial math, Leaflet layers, GPX parsing, or route/fog logic in Unfogged. Prevents [lng,lat] vs {lat,lng} coordinate-order bugs."
applyTo: "src/routes/**/*.ts"
---

# Coordinate & Geospatial Conventions

The #1 source of bugs in this project is mixing up coordinate order. Keep the two systems straight and convert explicitly at boundaries.

## The two coordinate systems

- **GeoJSON / Turf.js use `[lng, lat]`** — longitude first, as arrays. All `@turf/*` calls and stored GeoJSON geometry follow this.
- **`RoutePoint` and Leaflet use `{ lat, lng }` / `latLng`** — latitude first, as objects.

When data crosses between these worlds, write an explicit conversion. Never pass a Leaflet `latLng` straight into Turf, or a GeoJSON position straight into Leaflet.

```ts
// GeoJSON position -> Leaflet
const [lng, lat] = position;
const latLng: LatLngExpression = [lat, lng];

// RoutePoint -> GeoJSON position
const position: Position = [point.lng, point.lat];
```

## Where code belongs

- **Geospatial computation** (buffer, union, difference, simplify, masks) → `src/routes/`.
- **Persistence** (localForage) → `src/storage/`; go through `saveRoute` / `getRoute` / `getAllRoutes`.
- **Rendering** (map, layers, opacity) → `src/components/`.

Do not scatter Turf math into components or persistence into hooks.

## Domain types

- `StrollRoute` and `FogRing` are the central types, defined in [src/routes/buildRouteMask.ts](../../src/routes/buildRouteMask.ts). Reuse them; don't redeclare route shapes.
- Derive route/mask state with `useMemo` / `useEffect`, matching the pattern in [src/components/MapView.tsx](../../src/components/MapView.tsx).
