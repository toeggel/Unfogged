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
