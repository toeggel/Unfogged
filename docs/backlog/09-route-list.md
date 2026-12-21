# 09 Route list and delete

## Goal

See and manage all routes.

## Scope

- **Routes** toolbar button opens a simple sheet/panel listing the routes, newest first (undated last).
- Each row shows the name, the date (or "date unknown"), and recorded/imported.
- Tap a row to close the list, fit the map to that route's bounds and highlight it. Show its name, date, Delete and Close actions until dismissed or deleted.
- Each row has a delete button. A "Delete all" button sits at the bottom. Both use `confirm()`.

## Out of scope

Editing, renaming, search, statistics.

## Acceptance

- The list updates live after import, delete and recording.
- Usable on a phone-sized screen with ~50 routes (scrolls).
