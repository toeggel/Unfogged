# 0003 Local storage and backup

Status: Accepted · 2026-12-16

## Decision

- IndexedDB via Dexie, one record per route with its segments inline.
- The UI reads routes through Dexie live queries; the database is the only source of truth.
- Imported routes use a content fingerprint as id, so re-importing is a no-op. Recorded routes use a random id.
- Backup is one JSON file with all routes. Restore adds routes whose id doesn't exist yet.

## Consequences

- No duplicate-detection logic beyond the id.
- During recording, the whole route record is rewritten per accepted fix; fine at about 1 Hz.
- No schema migrations until needed; the backup carries a version number.
