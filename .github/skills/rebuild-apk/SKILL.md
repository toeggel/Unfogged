---
name: rebuild-apk
description: "Rebuild the Unfogged Android APK from the current web source: production build, Capacitor sync, then Gradle assembleDebug."
disable-model-invocation: true
argument-hint: "Optionally: 'release' for a release build instead of debug"
---

Rebuild the Android APK from the current web source. Run each step and stop if one fails, reporting the error.

1. Build and check the web app: `npm run check`
2. Sync into the Android project: `npx cap sync android`
3. Assemble the APK from the `android/` folder:
   - Debug (default): `cd android; ./gradlew assembleDebug`
   - If the user passed `release`: `cd android; ./gradlew assembleRelease`

Notes:

- On Windows use `./gradlew.bat` if `./gradlew` is not resolvable.
- Do not modify `capacitor.config.ts`, `android/local.properties`, or SDK settings — assume the environment is already configured per [README.md](../../README.md#capacitor--android-build).
- After a successful build, report the output APK path under `android/app/build/outputs/`.
