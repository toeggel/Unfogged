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
   44 px high, while short route rows are about 68 px high and delete-all text is visually small.
   This is coherent enough for touch, but not a clearly established control-size system.
   Evidence: 390 x 844 route-panel measurements: close 64 x 44 px, footer 388 x 45 px.
   Follow-up inspection found the main issue is fit, not a universal target size: toast dismiss has square hover
   corners inside a rounded toast, and route delete is a 52 x 44 px block shorter than the route row.
   Keep 44 px minimum targets and the existing 48/56 px floating map controls. See the implementation plan below.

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

## Implementation plan

Keep the current layout and behavior; make the existing buttons fit their surroundings rather than applying one
universal button shape or size.

1. **Toast dismiss** in [Toolbar.tsx](../../src/ui/Toolbar.tsx)
   - Use a fixed 44 x 44 px, non-shrinking, flex-centered target with 8 px corners.
   - Replace the text glyph with a centered 20 px stroke cross using the existing SVG conventions.
   - Keep the current toast padding, 12 px outer corners, severity colors and dismiss label.
   - Let long messages wrap without squeezing the button or overflowing the viewport.
   - Preserve error persistence and the existing success timeout.

2. **Route delete** in [RouteList.tsx](../../src/ui/RouteList.tsx)
   - Use a full-height rectangular action on the right, at least 44 px wide, with a centered 24 px trash icon.
   - Keep route selection and delete as separate buttons, with no overlapping hit areas.
   - Match the row height even when the route name wraps.
   - Preserve selected-row text contrast, its inset focus outline and the delete confirmation.

3. **Panel actions and interaction feedback**
   - Keep Close, Delete all, Backup and Restore as text buttons with a minimum 44 px height.
     Use 8 px corners and horizontal padding, not circles or full-width bars.
   - Add small vertical/footer spacing so highlighted buttons do not touch the panel border.
     Preserve the safe-area inset and let the existing flex layout distribute actions.
   - Use `surface-hover` for enabled neutral hover feedback and a distinct held-down `active` state.
   - On selected rows, use a subtle `on-accent` overlay instead of a dark-surface hover block.
     Preserve the orange selection and dark text during hover and press.
   - Retain the map buttons' circular 48/56 px shapes. Improve neutral hover and add transient press
     feedback without replacing the route-line toggle fill or recording ring.
   - Disabled controls must not gain hover/active feedback. Keep existing focus-visible outlines.
     Ordinary action buttons do not need `aria-pressed`; retain it only for existing toggle states.

4. **Keep the implementation local**
   - Edit the two existing UI files using Tailwind and existing color tokens.
   - Reuse the current icon wrapper where it helps; no generic Button component, variants API or new dependency.
   - Do not change the panel's half-height layout, route-row selection area, empty-state copy, attribution,
     backup/import logic or recording behavior.

## Implementation acceptance and validation

- Inspect 320 x 844, 390 x 844 and 1280 x 900 with short and multiline toasts, short and wrapping route names,
  selected/unselected rows, and empty/populated lists.
- Measure toast dismiss as 44 x 44 px and route delete as at least 44 px wide and full row height; verify centered
  20 px and 24 px icons respectively, no overlapping targets, and no horizontal overflow.
- Check mouse hover and held press visually: shapes stay inside their containers; selection remains clear.
- Check Tab/Shift+Tab and Enter/Space: visible unclipped focus, expected action, no accidental route selection
  when deleting. Confirm Escape still closes the panel and canceling deletion keeps the route.
- Check disabled controls, message dismissal, success timeout, toggle state and recording visuals are unchanged.
- On Android, tap dismiss/delete and scroll long route names; verify comfortable targets and safe-area spacing.
  Browser emulation alone does not establish this.
- Capture before/after toast and route-row screenshots, review the diff, and run `npm run check`.
  No new unit tests for styling-only UI glue.
