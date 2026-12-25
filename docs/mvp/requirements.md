# Unfogged MVP — Requirements

Status: agreed direction (December 2026). Treat this as **general direction, not hard constraints** — see [Guiding principles](#guiding-principles).

## Purpose

A personal Android app that shows where you have been, with fog over everywhere else. Each place gets foggier as time passes since your last visit there, but it always stays distinguishable from places you have never been.

The app is for the owner personally, at least initially — not a product being prepared for sale.

## Guiding principles

- **Simplicity is the top priority**, for both the user experience and the implementation.
- If a requirement adds unreasonable complexity, propose a simpler approach that preserves the vision. Do not over-engineer or force compliance.
- When in doubt, ask — but don't get lost in detailed questions. Prefer a sensible default and move on.
- Android first, web-based UI where practical, and don't block a possible iOS version.

## What it does

1. **Map with fog**
   - Everywhere is fogged by default.
   - Every route you record or import counts and clears a corridor around it.
   - You can optionally show the route lines on top.

2. **Fog by age**
   - Each part of a corridor fades based on the time since its latest visit, not since the route that created it.
   - Where an old and a new route overlap, the overlapping part looks fresh and the rest of the old route keeps its age.
   - Visited areas never become as foggy as never-visited areas.
   - The fog updates as time passes, for example each time the app opens.

3. **Manual recording**
   - Recording starts and stops only when you choose.
   - It continues while the screen is off.
   - The route is saved as it is recorded, so a crash loses very little.

4. **Ignore poor GPS fixes**
   - Low-accuracy fixes are ignored.
   - A large jump starts a new segment instead of drawing a line across ground you didn't cover.

5. **GPX import**
   - Original recording dates and separate segments are kept.
   - Routes with no dates have an unknown date, not a guessed one.
   - Imported routes are saved permanently, and duplicates are ignored.

6. **Route management**
   - A simple list of routes, with "date unknown" shown where it applies.
   - You can delete one route or delete all routes.

7. **Backup and restore**
   - Back up all routes to one GPX file; export a single route as GPX.
   - Restoring imports the file, merges it into your existing routes and skips duplicates.
   - On Android, every stopped recording is also saved as a GPX file in `Documents/Unfogged`.

8. **Local only**
   - No backend, accounts, or bundled personal routes.
   - Online map tiles are fine.
   - Your routes and precise tracks are never sent to the map provider. Tile requests still show roughly which areas you are viewing — that is acceptable.

## Suggested simplifications

These are proposals, not decisions. Revisit them during implementation if something simpler appears.

- **Fog by age without complex geometry:** draw route corridors from oldest to newest onto an internal image, each with a solid shade for its visit date. A newer route drawn on top fully replaces an older one, so each spot shows its latest visit. That image is then turned into fog over the map. This avoids calculating the latest visit per area as polygons, and replaces the prototype's date slider and ten fixed fog levels with one smooth fade.
- **Undated routes:** clear their corridor in a separate "date unknown" style, so they still look different from never-visited ground. Draw them underneath dated routes, so any dated visit to the same spot takes priority. Never give them an age.
- **Backup format:** GPX, the same format as import, so backups also open in other apps (decided in ticket 19).
- **Recording with the screen off:** the only part that needs native Android code. Prefer an existing background-location plugin over custom native code; this also keeps an iOS version possible. Everything else stays in the web UI.
- **Drop from the prototype:** the date slider, the hardcoded starting location, automatic recording when the app opens, bundled routes, and recentering the map on every location update.

## Deferred — do not press for these now

Decide during implementation or later:

- distribution method
- exact fog and slider controls
- map provider
- offline map tiles
- technology changes
- statistics and other extras
- performance work for very large histories
- an illustrated (isometric) base map — possible later; the MVP only keeps altitude and a replaceable fog projection ([idea](../ideas/illustrated-map.md))

## Implementation

The simplifications above are adopted in the [ADRs](../adr/) and split into the [backlog](../backlog/README.md). The prototype is replaced, not carried over ([ADR 0001](../adr/0001-rewrite-on-existing-platform.md)); [prototype-findings.md](prototype-findings.md) lists the defects to avoid.
