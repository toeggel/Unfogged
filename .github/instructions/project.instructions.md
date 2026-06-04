---
applyTo: "src/**"
description: "Use for architecture, boundaries, and project-level implementation context in Unfogged; defines module responsibilities and deployment constraints."
---

# Unfogged Project Instructions

## Product Goal

Unfogged is an exploration-focused PWA that visualizes visited areas on a map by cutting route-based clear zones into a global fog layer.

## Current Stack

- Runtime: React 19 + Vite + TypeScript (strict)
- Styling: Tailwind CSS v4
- Mapping: Leaflet + React-Leaflet
- Geometry: Turf-based buffering, union, and difference
- Storage: IndexedDB via localforage

## Deployment Constraint

- Vite base path is configured to /Unfogged/ for GitHub Pages deployment.
- If deployment target changes, update [vite.config.mjs](../../vite.config.mjs) and related docs together.

## Architecture Boundaries

- src/components: map view and UI composition
- src/hooks: geolocation, live route, imported route lifecycle logic
- src/routes: GPX parsing and fog geometry transforms
- src/storage: persistence wrappers over localforage
- src/map: map-specific utility config and marker helpers
- src/utils: generic helpers

## Behavior Notes For Agents

- Core map/fog defaults are currently hardcoded in [src/components/MapView.tsx](../../src/components/MapView.tsx).
- Route geometry is derived from imported and live routes, then rendered through a mask + fog ring model.
- Geolocation-driven features must include graceful handling for denied/unsupported permissions.

## What Is In Scope Today

- GPX import, parsing, simplification, and visualization
- Live route collection and periodic persistence
- Fog mask rendering from buffered route geometry

## What Is Not Yet Standardized

- Lint and test automation scripts in package scripts
- User-facing settings for fog and map defaults
- Formalized service-worker offline tile strategy

## Related Docs

- [coding.instructions.md](./coding.instructions.md)
- [AI_AGENT_SUPPORT.md](../AI_AGENT_SUPPORT.md)
- [MAINTENANCE.md](./MAINTENANCE.md)

