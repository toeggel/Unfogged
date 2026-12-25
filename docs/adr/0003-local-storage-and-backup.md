# 0003 Local storage and backup

Status: Accepted · 2026-12-16

## Decision

- IndexedDB via Dexie, one record per route with its segments inline.
- The UI reads routes through Dexie live queries; the database is the only source of truth.
- Imported and recorded routes use a content fingerprint as id, so re-importing is a no-op. A recording keeps a random id until it stops; then it gets its fingerprint and single-point segments are dropped, as GPX import does.
- Backup is one GPX file with one track per route (name and `recorded`/`imported` type in standard GPX fields). Restore is the normal GPX import, which adds routes whose id doesn't exist yet. Stop recording before exporting it or all routes.
- On Android, every stopped recording is also written to `Documents/Unfogged/` as a GPX file. Deleting a route in the app keeps its file.

## Consequences

- No duplicate-detection logic beyond the id.
- During recording, the whole route record is rewritten per accepted fix; fine at about 1 Hz.
- On restore, route start and end times come from the earliest and latest point times, which may differ from when recording started and stopped.
- No schema migrations until needed. Routes recorded before ticket 19 keep their random id until exported and re-imported.
- One file format for import, export and backup. If routes ever get data GPX can't hold, revisit the backup format.
