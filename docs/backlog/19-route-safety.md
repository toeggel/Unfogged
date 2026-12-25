# 19 Route safety: GPX files and stable ids

## Goal

Never lose a route by uninstalling, clearing data, losing the phone or deleting a route by mistake. Routes exist as plain, standard GPX files outside the app.

## Decisions

- **Auto-save on Stop (Android):** write `Documents/Unfogged/YYYY-MM-DD_HH-mm-ss.gpx` (start time, local) via `@capacitor/filesystem`. No picker, no permission on Android 11+. Android 10 and older: not supported, the write fails with an error.
- **Backup is one GPX file:** "Export all as GPX" writes one file with one `<trk>` per route. It replaces the JSON Backup and Restore; restore is the normal GPX import. One standard format instead of two. Revisit only if routes get app-only data that GPX can't hold.
- **Web:** no auto-save. Export all downloads the file; import works as today.
- **Stable ids:** every route's id is `fingerprint(segments)`, recorded or imported. Re-importing an exported route is a no-op.
- **Single-point segments** are dropped when recording stops. GPX import drops them too, so ids match after a round trip.
- **Existing recorded routes:** no migration. The owner re-keys them manually once (see step 6).
- Deleting a route in the app does not delete its GPX file.

## Plan

One PR, in this order. Each step keeps `npm run check` green.

1. **GPX writer** (`src/routes/gpx.ts`)
   - `toGpx(routes: Route[]): string`: GPX 1.1 with `xmlns="http://www.topografix.com/GPX/1/1"`, `creator="Unfogged"`. Per route: `<trk>` with `<name>` (XML-escaped), `<type>` = `route.source`, one `<trkseg>` per segment, `<trkpt lat lon>` with `<ele>` and ISO `<time>` when present.
   - `parseGpx` reads `<trk><type>`: `recorded` → `"recorded"`, anything else → `"imported"`.
   - Tests: `parseGpx(toGpx(routes))` keeps name, source, segments, time, elevation and gives the same ids; a name with `&<>"` survives.
2. **Stable id on stop** (`src/recording/useRecording.ts`, `src/storage/db.ts`)
   - Small pure helper, e.g. `finishRoute(route, endedAt): Route | null`: drop segments with fewer than 2 points; `null` if none are left; otherwise the route with `id = fingerprint(segments)`, `endedAt`, `recording: false`. Tested.
   - `db.ts`: `replaceRoute(oldId, route)` deletes the old record and puts the new one in one transaction (put overwrites if the fingerprint already exists).
   - Use it in `stopRecording` and in interrupted-recording recovery. `null` → delete the route, as today for fewer than 2 points.
3. **Auto-save GPX file** (Android only)
   - `npm install @capacitor/filesystem@^8`, `npx cap sync android`.
   - After the route is stored on stop and on recovery: `Filesystem.writeFile({ path: "Unfogged/<name>.gpx", directory: Directory.Documents, data: toGpx([route]), encoding: Encoding.UTF8, recursive: true })`, only when `Capacitor.isNativePlatform()`.
   - On failure: keep the route in the app and show "Route saved in the app, but the GPX file could not be written: …".
4. **Export all replaces Backup/Restore** (`src/ui/RouteList.tsx`, `BackupFilePlugin.java`)
   - Footer: Delete all · Export GPX. Remove Restore and its file input.
   - Filename `unfogged-YYYY-MM-DD.gpx`, contents `toGpx(routes)`. Android: existing save picker with MIME type `application/gpx+xml`; web: download as today.
   - Each route row gets an export icon next to delete: same save path with `toGpx([route])`, filename from the route name (unsafe characters replaced).
   - Delete `src/storage/backup.ts` and `backup.test.ts`.
5. **Docs**
   - ADR 0003: ids are content fingerprints for all routes; backup is one GPX file; recorded routes are also written as GPX files on Android.
   - `CONTEXT.md` Backup, `requirements.md` item 7 and the "Backup format" note, `AGENTS.md` (`storage/` and "pure logic" lines).
6. **Owner, once after installing:** Export all → check the file → Delete all → Import it. Recorded routes come back with fingerprint ids. Old JSON backups can no longer be restored; export a GPX first.

## Risks to check on the device

- After a reinstall the app no longer owns old files in `Documents/Unfogged`. New files with new names should still work; check it.
- The Android save picker may not like `application/gpx+xml` (wrong extension or no Files entry). Fall back to `application/octet-stream`.

## Acceptance

- Vitest: GPX round trip and `finishRoute` as in steps 1 and 2.
- Device: record, stop → a GPX file appears in `Documents/Unfogged` and opens in another GPX app.
- Device: export all, uninstall, reinstall, import the export → all routes are back with the right source, fog matches. Importing again adds 0.
- Exporting a single route saves one GPX file that imports back as the same route (0 added if it still exists).
- Desktop browser: export all downloads one GPX file; importing it into an empty browser profile restores the routes.

## Out of scope

Syncing, cloud storage, reading the folder automatically on start, editing GPX files outside the app, Android 10 and older.
