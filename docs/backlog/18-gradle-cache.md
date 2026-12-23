# 18 Cache Gradle dependencies in CI

## Goal

Reduce repeated Gradle dependency downloads in the APK workflow.

## Scope

- Enable Gradle dependency caching in the CI Java setup.

## Acceptance

- The APK workflow restores and saves the Gradle cache.
- `npm run check` passes.
