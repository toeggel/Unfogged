# 22 Smooth map zoom

## Goal

Zoom smoothly without snapping to whole zoom levels.

## Scope

- Enable Leaflet zoom animation and disable zoom rounding.
- Keep fog aligned and covering the viewport throughout zoom animations, including zooming out.
- Preserve panning, recording follow behavior and saved map views.

## Acceptance

- Wheel and pinch gestures retain fractional zoom levels.
- Fog and route lines stay aligned during zoom and after panning.
- Zooming out never exposes unfogged viewport edges.
- `npm run check` passes.
- Check pinch feel on Android.

## Validation

- `npm run check`: 59 tests pass, typecheck and build pass.
- Browser at 390 x 844: wheel and pinch keep fractional zoom; synthetic corridors remain aligned during animated zoom-out, with full fog coverage and a viewport-sized bitmap.
- Android gesture feel still needs a device check.
