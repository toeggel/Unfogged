# 14 Upgrade dependencies

## Goal

Review all project dependencies and upgrade to the latest stable versions, including major versions where compatible.

## Scope

- Inventory npm packages, Android build dependencies and tooling, and GitHub Actions. Check release notes and migration requirements before upgrading.
- Include Capacitor and its plugins; assess Capacitor 9 together rather than mixing incompatible major versions.
- Update manifests, lockfile, generated Capacitor configuration, and directly affected code as needed.
- Record any upgrade blocked by compatibility, with the reason and what would unblock it.

## Acceptance

- Every dependency is reviewed against its latest stable release. Any remaining older version has a documented reason.
- Formatting, `npm run check`, and the Android debug APK build pass; CI is green.
- On the phone, smoke-test GPX import, map/fog, screen-off recording, route deletion, and backup/save/restore.

## Compatibility notes

- Gradle 9.8.2 and AGP 9.4.1 are the versions shipped by the Capacitor 9.2 migration template. The separately latest Gradle 9.9.4 and AGP 9.5.3 releases were reviewed but not mixed with the template's tested migration pair.

## Out of scope

New features, unrelated refactoring, and global software installation without approval.
