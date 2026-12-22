# 14 Location unavailable during recording

## Goal

Make recording's state clear and recoverable when location permission or services are unavailable.

## Scope

- Surface location errors in the recording UI instead of throwing from the location callback.
- Make it clear whether recording is receiving fixes, waiting for location, or needs the user to retry.
- Preserve already recorded fixes when location becomes unavailable.

## Acceptance

- Device test: start recording with location services disabled; the app gives clear feedback and does not fail silently.
- Enable location services and confirm recording resumes or the app gives a clear action to retry.
- Disable location services during recording; the app reports the interruption and handles recovery without losing saved fixes.
