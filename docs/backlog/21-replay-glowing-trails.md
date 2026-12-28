# 21 Replay: glowing trails

## Goal

A second replay look that shows **how often** routes share a street: fine glowing trails that add up where routes overlap. Many walks leaving home together become one bright stream that thins out as they split.

Do this only if the owner still wants it after using [20](20-replay-unfogging.md) on the phone.

## Decisions

- Same clock, speeds and `routeAt` as 20. Only the drawing differs.
- Trails are drawn with additive blending (e.g. `lighter`) and low per-route alpha, so overlap shows as brightness. No edge bundling.
- Solid dark background without a visible map. Fine, fixed-pixel-width gold trails with a faint additive halo and small moving points. No fog in this look.
- A simple toggle in the replay bar (Unfog / Trails). Make the shared split between the two looks here, not earlier.

## Acceptance

- Browser: shared streets are clearly brighter than single-route streets, and the start area reads as one stream.
- Device: smooth with the owner's routes.

## Out of scope

Edge bundling, colour per route or per year, fog and trails together.
