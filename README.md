# Unfogged

A local-first map that shows where you have walked.

```sh
npm install
npm run dev
npm run check
```

For Android builds, follow [the APK rebuild skill](.github/skills/rebuild-apk/SKILL.md).

CI debug APKs use the base64-encoded Android debug keystore in the `ANDROID_DEBUG_KEYSTORE` Actions secret.
Keep this key to allow updates; changing it requires reinstalling the app.
Fork pull requests run checks but do not build APKs because they cannot access the secret.
