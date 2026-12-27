# 24 Move GPX import into routes

## Goal

Keep the default map screen focused by combining route management and GPX import.

## Scope

- Remove the standalone Import GPX toolbar button.
- Add Import GPX to the Routes panel, including when there are no routes.
- After parsing routes, fit the map to them and close the panel. Keep existing import feedback.

## Acceptance

- Import remains available from the Routes panel when the route list is empty.
- Successful and partial imports show the existing result message and fit the map to parsed routes.
- Invalid files show an error without closing the panel.
