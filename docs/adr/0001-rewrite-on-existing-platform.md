# 0001 Rewrite on the existing platform

Status: Accepted · 2026-12-16

## Context

The prototype proved the idea, but its fog (polygon rings), persistence and state wiring are flawed ([prototype-findings](../mvp/prototype-findings.md)). The code is small, so a rewrite is cheap.

## Decision

- Rewrite from scratch on branch `rewrite`. `main` keeps the prototype until the rewrite is merged.
- Keep React, TypeScript, Vite, Tailwind, Leaflet (react-leaflet) and Capacitor (Android first, iOS still possible).
- Drop Turf and localForage. Add Dexie and Vitest.
- Native code for background location through a Capacitor plugin (chosen in ticket 03), plus a small local Android plugin for the system backup save-file picker. The share sheet does not reliably offer saving to Files; Android's document picker needs no storage permission or cache copy.

## Consequences

- No prototype code is carried over; it is reference only.
- If no plugin records reliably with the screen off, revisit the platform (e.g. Expo).
