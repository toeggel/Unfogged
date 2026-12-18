# Idea: illustrated (isometric) base map

Status: idea, not planned. Researched 2026-12-16. Facts about external projects may have changed.

An illustrated isometric map (like [Zürich isometrisch](https://zurich.isomap.app/info/)) as the base map under the fog. Not part of the MVP; the MVP starts with Leaflet and a normal map.

## Already prepared in the MVP

- Routes are stored raw (lat/lng, time, segments) and unsimplified, plus GPS altitude when available ([ticket 04](../backlog/04-route-model-and-storage.md)). Altitude can't be recovered later.
- Fog drawing takes a `toPixel` function and doesn't depend on Leaflet ([ticket 07](../backlog/07-fog.md)).

Nothing else on purpose.

## How the Zürich map works

- Offline pipeline: city 3D mesh → orthographic renders (30° elevation, 0.125 m/px) → an image model trained on the style (LoRA on Qwen-Image) draws the city in overlapping windows → WebP tile pyramid.
- Viewer: small custom Canvas 2D code, one pyramid per viewing direction (4 in Zürich). Tiles are image pixels, not Web Mercator. Projection: LV95 east/north → rotate by direction → scale vertical by sin(elevation) → pixels; the location dot adds ground height from a terrain grid.
- Size: ~35,000 tiles, ~2.6 GB, ~36 km² of central Zürich only.
- Reported cost: Zürich ~$90, Basel ~$120, Toronto ~$410, excluding labour.

Sources: [Zürich](https://zurich.isomap.app/info/), [Basel](https://basel.isomap.app/info/) (most detailed recipe), [tiny.london](https://tiny.london/how/) (method, viewer), [iso.sloptoronto.ca](https://iso.sloptoronto.ca/how) (moving layers).

## Licensing

The Zürich tiles can't be reused commercially, and the model licence only allows research/evaluation. The upstream code (isometric-nyc) is MIT, but that doesn't cover the tiles. Ask the creator before using them; don't point the app at their server.

## Key insight

Without perspective, flat ground is an affine transform of a local metric plane. Fog can be drawn in local metres and placed with one transform: a scale for Web Mercator, rotation plus vertical squash for isometric. Only hills need per-point offsets (from altitude or a terrain model).

## Options when it comes up

- Leaflet `CRS.Simple` with our own conversion, or a small dedicated viewer inside the covered area with the normal map outside. MapLibre doesn't help.
- Open issues: tile permission, limited coverage, fog over roofs (ground fog hides or reveals buildings wrongly), offline size (per-area packs).

## First experiment

One neighbourhood, one direction, licensed tiles, no moving layers. Check alignment on flat streets, hills and bridges, the corridor width, roofs next to routes, the location marker, and panning/zooming on Android.
