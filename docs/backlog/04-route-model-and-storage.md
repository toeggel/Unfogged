# 04 Route model and storage

## Goal

The route model and its persistence ([ADR 0003](../adr/0003-local-storage-and-backup.md)), so later tickets only call a small API.

## Scope

`src/routes/route.ts`:

```ts
interface RoutePoint {
  lat: number;
  lng: number;
  time?: number;
  alt?: number; // metres; kept for a possible illustrated map, can't be recovered later
}
interface Route {
  id: string;
  name: string;
  source: "recorded" | "imported";
  segments: RoutePoint[][];
  startedAt?: number;
  endedAt?: number;
  recording?: boolean;
}
```

- `visitTime(route)` = `endedAt ?? startedAt`; `undefined` means the date is unknown.
- `fingerprint(segments)`: a deterministic string hash of the rounded coordinates and times (a small sync hash such as cyrb53 is enough; no crypto).

`src/storage/db.ts` (Dexie, table `routes`, primary key `id`, index `startedAt`):

- `useRoutes()`: a live query returning all routes.
- `putRoute(route)`, `addRoutesIfAbsent(routes): Promise<number>` (returns how many were added), `deleteRoute(id)`, `deleteAllRoutes()`.

## Out of scope

UI. Migrations.

## Acceptance

Vitest (with `fake-indexeddb`) covers:

- `addRoutesIfAbsent` skips existing ids and returns the added count.
- The fingerprint is stable for the same input and differs for different input.
- `visitTime` falls back correctly.
