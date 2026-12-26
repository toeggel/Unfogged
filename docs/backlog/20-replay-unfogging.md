# 20 Replay: unfogging

## Goal

Watch all routes play back at once, each from its own start. On the normal map, the fog starts full and clears as the routes are walked. A crowd of dots leaves the usual start points together and spreads out at junctions.

Inspiration: [CS2 player positions](https://www.reddit.com/r/dataisbeautiful/comments/1yshnkm/oc_player_positions_in_the_first_20_seconds_of/) (synchronized paths, no bundling). Glowing trails come later in [21](21-replay-glowing-trails.md).

## Decisions

- **Elapsed time:** each route's t₀ is its first point's `time`. At replay time `t`, a route shows everything up to `t₀ + t`, with the last point interpolated.
- **Real pace × speed:** a few fixed speeds (e.g. 60×, 300×, 1200×; default 300×, so a 1 h walk takes 12 s). Replay ends when the longest route is done.
- **Segment gaps:** no corridor and no dot inside a gap, same as the fog.
- **Routes without point times** are not replayed. Show their count once, e.g. "3 routes without times skipped".
- **Fog during replay:** starts at full unvisited opacity everywhere. Replayed corridors are fully clear, with no age shading. The normal fog comes back when the replay closes.
- **Map stays interactive:** pan and zoom work during playback.
- No replay while recording (hide the button).

## Plan

1. **Pure replay logic** (`src/replay/replay.ts`, tested)
   - `replayDuration(routes)`: the longest elapsed time among timed routes.
   - `routeAt(route, elapsed)`: the route's segments cut at `t₀ + elapsed`, with the last point interpolated. Empty before any point, full after the end.
   - The dot for each route is the last point of `routeAt`, but only while that route is still running.
2. **Drawing:** reuse the corridor drawing from `drawFog` for the clipped routes, fully cleared. Add the smallest change to `drawFog` that allows "no age". Draw dots on the same canvas after the fog. Redraw every frame; optimize only if the phone stutters (see [07](07-fog.md) notes).
3. **UI:** a Replay button in the toolbar opens replay mode. A bottom bar replaces the normal controls with play/pause, restart, speed, elapsed time and close. Route lines stay off during replay.
4. **Docs:** the **Replay** term in [CONTEXT.md](../../CONTEXT.md) (already added).

## Acceptance

- Vitest: `routeAt` before the start, mid-segment (interpolated), inside a segment gap and after the end; `replayDuration` ignoring untimed routes.
- Browser with imported GPX: the fog starts full, corridors clear in time order, dots move along streets, pan and zoom stay aligned during playback, and close restores the normal fog.
- Device: smooth with the owner's routes at every speed.

## Out of scope

Glowing trails ([21](21-replay-glowing-trails.md)), a picker for different looks, a time scrubber, exporting video, aligning all routes to one shared start point.
