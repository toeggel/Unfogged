# Unfogged

A map that shows where you have walked. Visited ground is clear; everything else is under fog, and visited ground slowly fogs over again with time.

## Fog

**Fog**:
The overlay over the map. It is full where you have never been and partial where you have been, depending on how long ago that was.
_Avoid_: Cloud, cover, shroud, mask

**Corridor**:
The strip of ground cleared around a route (a fixed reveal radius on each side).
_Avoid_: Buffer, halo, ring

**Visit time**:
When a route was walked (its end, else its start). It decides how foggy that route's corridor is. Where corridors overlap, the latest visit wins.
_Avoid_: Age, timestamp

**Undated**:
A route with no known visit time. Its corridor is cleared in its own style and never ages.
_Avoid_: Unknown age, default date

## Routes

**Route**:
One walk: a name, a source, a visit time if known, and one or more segments. The central unit of the app.
_Avoid_: Track, trail, trip, workout, stroll route

**Segment**:
A continuous run of route points. A route splits into segments at GPS gaps or GPX `<trkseg>` boundaries; no corridor is drawn between segments.
_Avoid_: Leg, part

**Route Point**:
One position on a route, optionally with a time.
_Avoid_: Waypoint, node, fix

**Fix**:
One raw position reading from the device's GPS, before filtering. Accepted fixes become route points.
_Avoid_: Sample, reading

**Recorded Route**:
A route recorded in the app.

**Imported Route**:
A route imported from a GPX file.

**Replay**:
All routes played back at once, each from its own first point's time, at real pace times a speed factor.
_Avoid_: Animation, playback, flow map

**Backup**:
One GPX file containing all routes. Restoring it is a normal GPX import that merges the routes into the existing ones.
_Avoid_: sync
