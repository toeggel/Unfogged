# Backlog

One file per ticket. This table is the only place for status: `todo`, `blocked` or `done`.
Keep it sorted by ticket number. Dependencies are prerequisites, not preferred execution order.
After a long break, use `/resume` for a concise project recap and next step.

| #   | Ticket                                                              | Status | Depends on | Device test |
| --- | ------------------------------------------------------------------- | ------ | ---------- | ----------- |
| 01  | [Clean skeleton](01-clean-skeleton.md)                              | done   | –          |             |
| 02  | [CI and debug APK](02-ci.md)                                        | done   | 01         |             |
| 03  | [Spike: background location](03-spike-background-location.md)       | done   | 02         | yes         |
| 04  | [Route model and storage](04-route-model-and-storage.md)            | done   | 01         |             |
| 05  | [Map screen](05-map-screen.md)                                      | done   | 01         |             |
| 06  | [GPX import and route lines](06-gpx-import.md)                      | done   | 04, 05     |             |
| 07  | [Fog](07-fog.md)                                                    | done   | 06         | yes         |
| 08  | [Recording](08-recording.md)                                        | done   | 03, 07     | yes         |
| 09  | [Route list and delete](09-route-list.md)                           | done   | 04, 05     |             |
| 10  | [Backup and restore](10-backup-and-restore.md)                      | done   | 09         |             |
| 11  | [MVP acceptance](11-mvp-acceptance.md)                              | done   | all        | yes         |
| 12  | [Follow position while recording](12-follow-while-recording.md)     | done   | 08         | yes         |
| 13  | [Dark theme](13-dark-theme.md)                                      | done   | 09, 10, 12 |             |
| 14  | [Upgrade dependencies](14-upgrade-dependencies.md)                  | done   | –          | yes         |
| 15  | [Investigate UI and UX consistency](15-ui-ux-investigation.md)      | done   | –          |             |
| 16  | [Location unavailable during recording](16-location-unavailable.md) | done   | 08, 12     | yes         |
| 17  | [Improve code quality and maintainability](17-code-quality.md)      | done   | –          | yes         |
| 18  | [Cache Gradle dependencies in CI](18-gradle-cache.md)               | done   | –          |             |
| 19  | [Route safety: GPX files and stable ids](19-route-safety.md)        | done   | –          | yes         |
| 20  | [Replay: unfogging](20-replay-unfogging.md)                         | done   | –          | yes         |
| 21  | [Replay: glowing trails](21-replay-glowing-trails.md)               | done   | 20         | yes         |
| 22  | [Remove zoom snapping](22-smooth-map-zoom.md)                       | done   | –          | yes         |
| 23  | [Isolate map UI interactions](23-map-ui-interactions.md)            | done   | 20         | yes         |
| 24  | [Move GPX import into routes](24-routes-import.md)                  | done   | –          |             |
| 25  | [Compact replay bar](25-compact-replay-bar.md)                      | done   | 23         | yes         |

## Workflow (for agents)

1. Start from the latest `main` branch. Before switching, stop if the working tree is dirty. Fetch `origin`, switch to `main`, and fast-forward it to `origin/main`; stop if it cannot fast-forward.
2. Clean up local `tNN-*` branches only when a PR into `main` is merged, its head commit at merge matches the local branch tip, and its merge commit is in the updated `main`. Skip branches checked out in another worktree. Squash merges require `git branch -D` after these checks; never force-delete otherwise. If a check fails or the merged head cannot be verified, keep the branch.
3. Take the ticket the user names, or else the lowest-numbered `todo` ticket whose dependencies are all `done`. Create branch `tNN-short-name` (e.g. `t04-route-storage`).
4. Read the ticket, [requirements](../mvp/requirements.md), [ADRs](../adr/) and [AGENTS.md](../../AGENTS.md). Do only the ticket's scope.
5. A ticket is a goal, not a contract. If a simpler way reaches the goal, take it and mention it in the PR.
6. Run `npm run check` until it passes. For UI changes, check the result in the browser (`npm run dev`) with routes that exercise the change. An empty map proves nothing.
7. Get a review from a fresh subagent that has no implementation context. Give it only: "Follow `.github/skills/review/SKILL.md` for ticket NN against `main`." Fix the findings, have the reviewer recheck the fixes, and list the findings in the PR.
8. Set the ticket's status to `done` in this table, commit, push, and open a PR into `main`: `gh pr create --base main`. It only shows as done on `main` once merged. Follow the [PR skill](../../.github/skills/pr/SKILL.md).

**Blocked:** if an open question really blocks you, add it under `## Questions` in the ticket, set status `blocked`, and open a draft PR. Otherwise pick a sensible default and mention it.

**Decisions:** add a short ADR in [docs/adr](../adr/) for decisions that are non-obvious or hard to reverse.

**New work** found along the way becomes a new ticket file and row here, not scope creep.

## Notes

Only keep context here that is not already in a ticket, PR, ADR or the code. Remove notes once stale.

- Nothing yet.
