---
description: "Use when working with map coordinates, GeoJSON, Leaflet layers, GPX parsing, or route/fog logic in Unfogged. Prevents [lng,lat] vs {lat,lng} coordinate-order bugs."
applyTo: "src/routes/**/*.ts"
---

# Coordinate & Geospatial Conventions

Keep the two systems straight and convert explicitly at boundaries.

## The two coordinate systems

- **GeoJSON uses `[lng, lat]`** - longitude first, as arrays.
- **`RoutePoint` and Leaflet use `{ lat, lng }` / `latLng`** - latitude first, as objects.

When data crosses between these worlds, write an explicit conversion. Never pass a Leaflet `latLng` straight to GeoJSON, or a GeoJSON position straight to Leaflet.

```ts
// GeoJSON position -> Leaflet
const [lng, lat] = position;
const latLng: LatLngExpression = [lat, lng];

// RoutePoint -> GeoJSON position
const position: Position = [point.lng, point.lat];
```
