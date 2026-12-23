# 19 Route safety: GPX files and stable ids

## Goal

Never lose a route by uninstalling, clearing data, losing the phone or deleting a route by mistake. Routes should exist as plain, standard GPX files outside the app.

Today all routes live only in the app's IndexedDB. The JSON backup exists, but only when the user remembers to export it.

## Open decisions

The owner is not sure yet. Recommended defaults are in **bold**. Confirm them with the owner before implementing; split the ticket if that is easier.

1. **Where do the files go?**
   - **Android: write `Documents/Unfogged/YYYY-MM-DD_HH-mm.gpx` automatically on Stop (`@capacitor/filesystem`, `Directory.Documents`). No picker and no permission on Android 11+. Visible in Files; can be synced by another app.**
   - Alternative: the user picks a folder once (SAF tree URI). Needs more Java code; only worth it if the folder must be choosable.
2. **What is the backup?**
   - **Replace the JSON backup with "Export all as GPX": one GPX 1.1 file with one `<trk>` per route. Restore is the existing GPX import (`parseGpx` already reads several tracks per file). One format, no proprietary file.**
   - Store what GPX lacks in standard elements: `<trk><name>` for the name, `<trk><type>recorded|imported</type>` for the source.
   - Alternative: keep JSON next to GPX. More code, two formats to trust.
3. **Desktop browser.** Desktop has no useful GPS, so recording there is unlikely, and browsers can't write files silently.
   - **No automatic files on the web. "Export all as GPX" downloads the file; import works as today.**
   - `@capacitor/filesystem` on the web only writes to IndexedDB, which is no safety at all. Don't use it there.
4. **Deleting a route in the app** does **not** delete its GPX file. That's the safety net.

## Scope

Stable route ids (do this regardless of the decisions above):

- A route's id is `fingerprint(segments)` for imported **and** recorded routes. Recording keeps its random id while running; on Stop and in interrupted-recording recovery, re-key it in one transaction (delete the old id, put the new one; if the fingerprint already exists, just delete the old record).
- Migrate existing recorded routes once (Dexie `version(2).upgrade`).
- Result: re-importing an exported recording is a no-op instead of a duplicate.
- Update [ADR 0003](../adr/0003-local-storage-and-backup.md).

GPX writing:

- `toGpx(routes)` in `src/routes/gpx.ts`: valid GPX 1.1, one `<trkseg>` per segment, `<ele>` and ISO `<time>` when present. Escape the name.
- `parseGpx` reads `<trk><type>` back into `source`.

Files (per decisions 1-3):

- Android: on Stop, write the route's GPX file. A failed write shows a short error but keeps the route in the app. Also write it when recovering an interrupted recording.
- Route list: "Export all as GPX" (Android: existing save picker, GPX mime type; web: download). Creates the files for routes recorded before this ticket.
- If the JSON backup is replaced: remove `backup.ts`, its tests and the Restore button; Import covers restore.

## Acceptance

- Vitest: `parseGpx(toGpx(routes))` round-trips name, source, segments, time and elevation, and gives the same ids. A recorded route re-keyed on stop has its fingerprint id.
- Device: record, stop → a GPX file appears in `Documents/Unfogged` and opens in another GPX app.
- Device: export all, uninstall, reinstall, import the export → all routes are back, fog matches. Importing again adds 0.
- Desktop browser: export all downloads one GPX file; importing it restores the routes.

## Out of scope

Syncing, cloud storage, reading the folder automatically on start, editing GPX files outside the app.
