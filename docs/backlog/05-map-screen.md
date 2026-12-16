# 05 Map screen

## Goal

A full-screen map that is the app's only screen, with a small bottom toolbar that later tickets add buttons to.

## Scope

- Leaflet map (react-leaflet) filling the viewport, with OSM tiles and the attribution.
- Remember the last view (center, zoom) in `localStorage`. Without a saved view, show the world view (zoom 2). No hardcoded home location.
- **Locate** button: get the position once and fly there (zoom ~16). Show a simple dot for the current position. No auto-follow.
- Bottom toolbar component `src/ui/Toolbar.tsx`, with Locate as its first button. Keep it thumb-friendly and readable on a phone.
- Settings `zoomAnimation: false` (needed by the canvas fog in ticket 07).

## Out of scope

Fog, routes, recording.

## Acceptance

- It works in a mobile-sized browser viewport.
- After a reload the map opens at the last view.
- Locate works in the browser (permission prompt) and on Android (location permission).
