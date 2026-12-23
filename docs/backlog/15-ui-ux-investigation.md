# 15 Investigate UI and UX consistency

## Goal

Identify concrete usability and visual issues before deciding what to change. Mobile first; desktop should also look coherent.

## Scope

- Inspect all existing controls, panels, and messages in their actual screens and flows.
- Check button sizing, touch targets, spacing, icon alignment, and hover shapes. Look for missing or inconsistent hover, pressed, selected, disabled, and keyboard-focus states.
- Inspect phone-sized and desktop layouts, touch versus mouse interaction, and keyboard navigation. Hover must not be required for touch use.
- Capture reproducible findings with the affected element, viewport/input method, screenshot where useful, and user impact.
- Recommend small, prioritized fixes and identify overlap with ticket 13's dark theme.

## Acceptance

- A short findings report covers the existing UI on mobile and desktop, including the reported inconsistent hover shapes, missing hover feedback, and odd control sizing.
- Each issue has evidence and a proposed next step; distinguish bugs from optional polish.
- Review the findings with the owner before implementing UI changes. Agreed work becomes scoped follow-up tickets.

## Out of scope

Implementing a redesign, adding a component library, or changing controls before the investigation is reviewed.

## Findings

Inspected the map and route panel at 390 x 844 and 1280 x 900 with mouse and keyboard-style focus.
Screenshots confirm the map toolbar is usable at both sizes and the route panel is centered and readable on desktop,
while on phone it becomes a full-width bottom sheet.

1. **Bug: mouse hover feedback is inconsistent.**
   The toolbar uses only `enabled:hover:brightness-110`, route rows use `hover:bg-surface-hover`, and selected rows
   deliberately disable the normal hover class. Close, delete-all, backup and restore have no hover classes.
   This makes controls look like they belong to different interaction systems.
   Evidence: [Toolbar.tsx](../../src/ui/Toolbar.tsx), [RouteList.tsx](../../src/ui/RouteList.tsx), [styles.css](../../src/styles.css).
   Next step: define one existing-token hover treatment for text and icon buttons, and add an explicit pressed state.

2. **Bug: button states do not cover the same interactions.**
   Route-line and record controls expose `aria-pressed`, route rows expose selected state, and the global stylesheet
   provides keyboard focus. However, ordinary toolbar and route-panel buttons have no pressed state, and selected route
   rows have no selected hover behavior. Touch and keyboard users can infer less clearly whether an action activated.
   Evidence: [Toolbar.tsx](../../src/ui/Toolbar.tsx), [RouteList.tsx](../../src/ui/RouteList.tsx), [styles.css](../../src/styles.css).
   Next step: add only the missing `pressed`/`active` styling needed for toggle and destructive actions; keep hover
   secondary to the state text or icon.

3. **Polish: control sizes are mixed.**
   The map toolbar uses 48 px round actions and a 56 px record button. The route-panel close and footer controls are
   44 px high or 45 px high, while route rows are 64 px high and delete-all text is visually small.
   This is coherent enough for touch, but not a clearly established control-size system.
   Evidence: 390 x 844 route-panel measurements: close 64 x 44 px, footer 388 x 45 px.
   Next step: choose 48 px as the baseline touch target and 56 px for the primary record action, then apply that
   consistently to panel actions without enlarging route rows unnecessarily.

4. **Polish: the route-list panel can use stronger state and empty-state hierarchy.**
   The panel's 50% height and "No routes yet" text work, but the empty state has no small explanatory action and
   footer disabled text is low contrast. That is understandable for an empty app but can look broken.
   Evidence: [RouteList.tsx](../../src/ui/RouteList.tsx), observed at 390 x 844 and 1280 x 900.
   Next step: keep the simple empty state; add a short prompt only if the owner wants guidance, and style disabled
   footer actions consistently with their enabled states.

5. **Polish: Leaflet's native attribution remains a separate visual system.**
   At both sizes the attribution is small, light text in a compact control and is visually independent of the app
   toolbar. It is required for map licensing, not a candidate for redesign.
   Evidence: observed in the map view at 390 x 844 and 1280 x 900.
   Next step: leave attribution behavior intact, but include it in any final palette pass for readable contrast.

## Priority

- First follow-up: fix inconsistent hover/pressed states and focus-visible coverage in toolbar and route-panel controls.
- Second follow-up: standardize mobile touch targets and route-list disabled/selected states.
- Optional follow-up: refine the empty state and attribution contrast only if still noticeable after the first fixes.

## Dark-theme overlap

The existing `surface`, `surface-hover`, `outline`, `accent`, `danger`, `success`, `route-selected` and
`on-accent` tokens already cover hover, selection and focus needs. Ticket 13's dark-theme work should therefore share
the same palette and not introduce button-specific colors. New fixes should stay in Tailwind utilities plus the existing
global focus rule, and avoid a component library or custom interaction framework.
