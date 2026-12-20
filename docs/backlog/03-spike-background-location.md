# 03 Spike: background location

## Goal

Prove that GPS recording keeps working on Android with the screen off for at least 30 minutes, and settle on the plugin. This is the riskiest part of the MVP; everything else is plain web code.

## Scope

1. Add `@capacitor-community/background-geolocation` (or a better-maintained alternative, if you find one that supports Capacitor 8). Set up the Android manifest permissions it needs: fine/coarse location, foreground service (+ location type) and post notifications.
2. Write a thin wrapper `src/recording/location.ts`: `start(onFix: (fix) => void): Promise<stop>`. A fix has `{ lat, lng, accuracy, time, alt? }` (`alt` in metres, when the device reports it). On the web, use `navigator.geolocation.watchPosition`.
3. Temporary spike screen: Start/Stop button and a live readout of the fix count, first/last fix time, largest gap between fixes, and last accuracy. Save the summary locally; do not save coordinates.
4. Open the PR. The owner installs the CI APK, walks 30+ minutes with the screen off, and reports back.
5. After the owner confirms, in the same PR: write ADR `0004-background-location.md` (plugin, result, known limits), remove the spike screen, its debug-only app ID and label, and its temporary CI branch trigger, and keep the wrapper and permissions.

## Acceptance

- The owner confirms that fixes keep arriving with the screen off, with no large gaps (no gap > 30 s while moving).
- A persistent notification is shown while recording.

## Notes

- Android walk test: 34 min 36 s, 4,021 fixes, largest gap 2.02 s with the screen off. The notification appeared after enabling notifications in Android settings; the runtime permission prompt still needs a device test.
- If the plugin fails, try one alternative. If that fails too, set status `blocked` with the findings; the fallback is Expo ([ADR 0001](../adr/0001-rewrite-on-existing-platform.md)).
- Battery optimisation may still kill the app on some phones; document it in the ADR, don't solve it.
- PR description must include the device test steps.

## Questions
