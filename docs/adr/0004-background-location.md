# 0004 Background location

Status: Accepted · 2026-12-20

## Decision

- Use `@capacitor-community/background-geolocation` for Android background fixes, with `@capacitor/local-notifications` to request notification permission.
- Enable Capacitor's Android legacy bridge for background updates. Use the browser geolocation API on the web.

## Result and limits

- On the owner's Android device, a screen-off walk produced 4,021 fixes over 34 minutes 36 seconds; the largest gap was 2.02 seconds.
- The recording notification was visible after enabling notifications. The notification permission prompt was also confirmed to work.
- Battery optimisation can stop background updates on some phones. Closing or killing the app can interrupt recording; the spike does not prove automatic recovery.
