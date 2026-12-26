# Unfogged

A personal map that reveals where you've walked and slowly fades back to fog over time. Your routes stay on your device.

```sh
npm install
npm run dev
npm run check
```

## Workflow

- `/resume` - see current progress, open PRs and the next ready ticket.
- `/next-ticket` - take the next ready ticket; pass a number to choose one.
- Ticket status and dependencies live in the [backlog](docs/backlog/README.md).

For Android builds, follow [the APK rebuild skill](.github/skills/rebuild-apk/SKILL.md).

Debug APKs use R8 to remove unused native code and reduce download size. Android keeps these builds debuggable
without obfuscation or code optimization. To inspect code that R8 removes, temporarily set `minifyEnabled false`
in [the debug build type](android/app/build.gradle).

CI debug APKs use the base64-encoded Android debug keystore in the `ANDROID_DEBUG_KEYSTORE` Actions secret.
Keep this key to allow updates; changing it requires reinstalling the app.
Fork pull requests run checks but do not build APKs because they cannot access the secret.
