# 25 Consistent replay and routes panels

## Goal

Make the replay controls compact and readable, and give the Replay and Routes panels the same look and feel.

## Scope

- Replay and Routes share one bottom-panel style: attached to the bottom, same width, border and shadow.
- Both use the same header: title left, X close button right.
- Replay shows time in the header, a progress bar below it, then one row of controls. No seeking.
- Controls do not shift when the speed changes.
- Replay controls share one height and shape; only Play uses the accent colour.
- Panels slide up when opened, unless reduced motion is requested.

## Acceptance

- On desktop both panels are centered and equally wide.
- On a 390 px wide phone all replay controls fit in one row and remain easy to tap.
- Progress bar and time follow playback and restart. Routes without timed duration still show the existing message.
- Changing speed does not move other controls.
