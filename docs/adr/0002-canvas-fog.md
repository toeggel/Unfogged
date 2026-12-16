# 0002 Fog drawn on a canvas

Status: Accepted · 2026-12-16

## Context

Fog must reflect the time since the latest visit to each spot. The prototype's polygon buffer/union/difference was slow, fragile and only approximated this with ten date buckets.

## Decision

- A canvas map layer is filled with fog and redrawn when the map moves or the routes change.
- Routes are drawn undated first, then dated from oldest to newest. Each route first clears its corridor, then repaints it with fog opacity for its age.
- A newer route paints over an older one, so each spot shows its latest visit without any geometry operations.
- Age is per route (its end time), not per point.
- Routes are stored and drawn unsimplified.

## Consequences

- No polygon math and no simplification bugs; overlap and closed loops just work.
- Redrawing costs grow with history size. If it gets slow, add culling or caching, or move to a visit grid.
