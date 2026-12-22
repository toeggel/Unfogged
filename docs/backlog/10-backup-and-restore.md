# 10 Backup and restore

## Goal

Back up all routes to one file and restore them by merging ([ADR 0003](../adr/0003-local-storage-and-backup.md)).

## Scope

`src/storage/backup.ts` (pure parts tested):

- `toBackup(routes)` → `{ format: 'unfogged-backup', version: 1, exportedAt, routes }`.
- `parseBackup(text)` → `Route[]`. Throw a plain `Error` with a short message if the format or version doesn't match. Minimal validation: `routes` is an array, and each route has an `id` and `segments`.

UI, inside the route list from ticket 09:

- **Backup**: on the web, download `unfogged-backup-YYYY-MM-DD.json`. On Android, open the system save-file picker with that suggested filename. Let the user choose a folder and name, then save the JSON there. Cancellation is not an error; show success only after writing the file.
- **Restore**: file picker → `parseBackup` → `addMissingRoutes`. Show "Restored X routes, Y already present", or the error message.

## Acceptance

- Vitest: a round trip `parseBackup(JSON.stringify(toBackup(r)))` gives the same routes, and a wrong format throws.
- Device: back up, delete all, restore → everything is back. Restoring twice adds 0.
- Android: Backup opens "Save as", not sharing. Save in Files, cancel without an error, and restore the saved file.
