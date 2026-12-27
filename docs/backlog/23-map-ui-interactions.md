# 23 Isolate map UI interactions

## Goal

Use normal browser cursors and interactions over app UI. Grab/pan belongs to exposed map space, not panels,
messages or controls. Fix event ownership, not just the cursor.

Do this after [20](20-replay-unfogging.md), before adding the glowing-trails controls in [21](21-replay-glowing-trails.md).

## Investigation

Inspected `main` and the replay branch, Leaflet's handlers and react-leaflet's context. Browser checks used an
isolated local origin at 800 x 600, no personal routes, and a temporary synthetic overlay probe.

- **Shared cause:** [MapScreen.tsx](../../src/map/MapScreen.tsx) renders app UI inside Leaflet's DOM container.
  `.leaflet-grab` sets an inherited grab cursor. Map drag, wheel, double-click and touch handlers also receive
  events bubbling from that UI.
- **Replay bar: confirmed interaction bug.** On the replay branch, dragging its elapsed-time text activated
  `leaflet-dragging`, changed the map center and selected no text. The text's computed cursor was `grab`.
- **Route list: mostly a cursor issue, not the same drag bug.**
  [RouteList.tsx](../../src/ui/RouteList.tsx) already uses Leaflet's native click/scroll isolation.
  Its heading inherited `grab`, but text selection worked and wheeling over the panel left the map view unchanged.
  Route rows are buttons: their pointing-hand cursor and click-to-select behavior are intentional.
- **Toolbar/messages:** [Toolbar.tsx](../../src/ui/Toolbar.tsx) has no equivalent native event isolation.
  The synthetic in-map probe showed that even a working button also fired Leaflet map mouse/click events;
  dragging text panned and wheeling over the overlay zoomed.
- **Recording status:** [RecordingStatus.tsx](../../src/ui/RecordingStatus.tsx) inherits its parent's
  `pointer-events-none`. It intentionally passes interaction through to the map. Preserve that behavior.
- **Why text selection fails:** Leaflet's `Draggable._onDown` disables text selection for the document as soon as
  it receives mouse/touch down, before an actual drag. Merely changing the cursor does not prevent this.
  A React bubbling `onMouseDown` with `stopPropagation` was also too late in the probe.

### Options checked

1. **Keep UI inside the map:** a cursor reset plus native `DomEvent.disableClickPropagation` and
   `disableScrollPropagation` worked in the probe: text selected, the list scrolled and buttons worked without
   moving the map. However, every overlay needs the convention and listener lifecycle; cursor-only fixes are incomplete.
2. **Recommended: portal app UI to a sibling overlay outside Leaflet's DOM.**
   A real React portal probe retained `useMap`, button handlers and React ancestor events, but did not send
   UI mouse, wheel, double-click or context-menu events to Leaflet. Text selection and list scrolling worked;
   exposed map space still dragged and zoomed. A button using `useMap().panTo` still controlled the same map.

React context follows the React tree, while CSS inheritance and native event propagation follow the DOM tree.
Portals therefore avoid moving map actions into props or duplicating Leaflet context.
They do **not** stop React synthetic bubbling; avoid adding map-gesture handlers to common React ancestors.

The portal probe establishes feasibility, not a finished fix. Full app portal integration, touch/pinch,
dialog focus/lifecycle and Android behavior remain implementation validation.

## Implementation direction

- Add one small shared portal seam for app UI, targeting a stable sibling of the map inside the existing
  positioned `main`. Keep its React children under `MapContainer` so `useMap` still works.
- Portal the toolbar subtree, including messages, the route dialog and file input, and the replay controls.
  Keep fog, route lines, position marker and Leaflet attribution on the map. Preserve replay feature ownership.
- The full-size overlay host must have `pointer-events-none`; enable pointer events only on actual controls
  and panels. Empty margins and gaps between floating buttons must still hit the map.
- Use ordinary browser cursor defaults outside the map: arrow on passive surfaces, text cursor where selectable,
  pointing hand on enabled buttons. Keep disabled states and existing global button styling.
- Remove redundant Leaflet click/scroll isolation from UI moved outside the map. Do not globally disable map
  dragging, suppress browser default events, or introduce mouse-enter/leave toggling of map handlers.
- Preserve safe-area layout, nonmodal route-dialog behavior, Escape, attribution placement/restoration,
  route fitting/highlighting, import/locate actions and recording-status pass-through.
  Check explicit typography where removing inherited Leaflet styles changes it.

## Acceptance and validation

- At 390 x 844 and desktop size, no app panel/message inherits `grab`; enabled buttons retain the pointing hand,
  selectable text selects normally, and exposed map space retains grab/pan.
- Dragging/selecting text, dragging from buttons, double-clicking, context-menu interaction and wheeling over
  replay/messages/route list do not trigger map gestures or map click/drag events.
  Explicit commands such as locating or fitting a selected route must still move the map.
- Scrolling a long route list stays in the list, including at its ends. Clicking a route still fits/highlights it;
  export/delete remain separate actions. No new route-name copy feature is required.
- Buttons still respond to click, Enter and Space. Tab/Shift+Tab and text-editing keys do not accidentally operate
  the map; Escape closes the route dialog and focus remains usable after close.
- Map drag/wheel and touch pan/pinch still work on exposed map and between floating controls. Touch interaction
  on panels must not move the map. Check Android as well as browser emulation.
- Repeatedly open/close routes and replay; verify no duplicate hosts/listeners, lost `useMap` context,
  hidden attribution, blocked map areas or changed replay restoration.
- Run `npm run check`. Verify real browser event behavior, not CSS or synthetic propagation alone;
  capture before/after cursor and map-event observations. Do not add UI-glue unit tests just for coverage.

## Out of scope

UI redesign, new control frameworks/dependencies, route data changes, replay rendering/performance changes,
and forcing an arrow cursor onto the draggable map.
