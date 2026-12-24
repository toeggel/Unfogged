# 16 Location unavailable during recording

## Goal

Make location unavailability visible without interrupting recording or losing saved fixes.

## Scope

- Surface location errors in the recording UI instead of throwing from the location callback.
- Show one location-unavailable message and clear it when a new fix arrives.
- Preserve already recorded fixes when location becomes unavailable.

## Acceptance

- Device test: start recording with location services disabled; the app gives clear feedback and does not fail silently.
- Enable location services and confirm tracking resumes automatically.
- Disable location services during recording; the app reports the interruption and keeps saved fixes.
