# 06 GPX import and route lines

## Goal

Import GPX files into storage and show the stored routes as lines on the map.

## Scope

`src/routes/gpx.ts`: `parseGpx(xml: string, fileName: string): Route[]` (pure, uses `DOMParser`)

- One route per `<trk>` and one segment per `<trkseg>`. Treat `<rte>` and other elements as unsupported and ignore them.
- Drop points with invalid lat/lng. Keep only segments with at least 2 points. Drop tracks with no segments.
- Keep `<ele>` as `alt` when it is a valid number.
- `startedAt`/`endedAt` = min/max of the valid `<time>` values; leave them undefined if there are none. Never guess a date.
- `name` = `<trk><name>`, else the file name without its extension.
- `id` = `fingerprint(segments)`, `source: 'imported'`. No simplification.

UI:

- **Import** toolbar button. It opens a file picker (multiple `.gpx`), parses the files, calls `addRoutesIfAbsent`, then shows one message: "Imported X routes, Y duplicates, Z files failed". `alert` is fine.
- `src/map/RouteLines.tsx`: draws every route segment as a thin polyline. It is always on in this ticket; ticket 07 adds the toggle.

## Acceptance

Vitest with small inline GPX fixtures covers:

- multiple tracks/segments
- invalid points
- no times
- name fallback
- a closed loop staying intact (first point == last point is kept)

In the browser, importing the same file twice adds 0 the second time. The file picker works in the Android WebView.

## Notes

The owner's real GPX files can go in the git-ignored `public/routes/` for manual testing. Never commit them.
