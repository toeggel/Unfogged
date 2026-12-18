# 08 Recording

## Goal

Manually start and stop recording a walk. Recording continues with the screen off, and progress is saved continuously.

## Scope

`src/recording/filter.ts`: a pure `acceptFix(lastAccepted, fix)` that returns `'skip' | 'append' | 'new-segment'`.

- `skip` if accuracy > 30 m or the distance from the last accepted fix is < 5 m.
- `new-segment` if the distance from the last accepted fix is > 100 m.
- Otherwise `append`. The first fix is always `append`.

`src/recording/useRecording.ts`:

- **Start**: create a route (`crypto.randomUUID()`, `source: 'recorded'`, name = local date/time, `startedAt`, `recording: true`) and start the location wrapper from ticket 03.
- On each fix, apply the filter. If accepted, append `{ lat, lng, time, alt }`, update the route and `putRoute` it.
- **Stop**: stop location, set `endedAt`, clear `recording`, and save. Delete the route if it has fewer than 2 points.
- On app start, finish any route still marked `recording` (crash or kill): set `endedAt` from its last point and clear the flag. No resume.

UI:

- **Record/Stop** toolbar button with an obvious recording state.
- The route shows up in the fog live, through the live query.

## Acceptance

- Vitest covers the filter rules, including the boundaries.
- Device test: walk ~15 min with the screen off. The route is complete and the fog updates. Killing the app mid-walk keeps the route recorded up to that point.
