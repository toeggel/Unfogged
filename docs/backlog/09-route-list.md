# 09 Route list and delete

## Goal

See and manage all routes.

## Scope

- **Routes** toolbar button opens a fixed bottom-half panel listing the routes, newest first (undated last), with the map visible above.
- Each row shows the name, the date (or "date unknown"), and recorded/imported.
- Tap a row to highlight it and fit its route in the visible map. Keep the list open for comparing routes. Closing the list clears the highlight.
- Each row has a delete button. A "Delete all" button sits at the bottom. Both use `confirm()`.

## Out of scope

Editing, renaming, search, statistics.

## Acceptance

- The list updates live after import, delete and recording.
- Usable on a phone-sized screen with ~50 routes (scrolls).
