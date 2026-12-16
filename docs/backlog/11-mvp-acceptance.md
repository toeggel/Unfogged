# 11 MVP acceptance

## Goal

Confirm the MVP meets [requirements](../mvp/requirements.md) on the phone and replace the prototype on `main`.

## Scope

1. The agent writes a short checklist in the PR description, one line per requirement section, each with a manual test step.
2. The owner runs it on the phone (fresh install, import own GPX, record a walk with the screen off, backup/restore).
3. The agent fixes small issues in this PR. Bigger issues become new tickets.
4. When the owner approves:
   - Update `docs/mvp/requirements.md` status.
   - Merge `rewrite` into `main` (the owner merges).

## Notes

`deploy.yml` will publish the web build to GitHub Pages after the merge. That's fine (it no longer contains any personal routes). Delete it if the web version isn't wanted.
