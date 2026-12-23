# Work batches

Local issue tracker. Each batch of work is one folder, worked through the main flow: grill → spec (if needed) → tickets → implement.

| Batch                                                                   | Kind          | Status      | Spec | PRs                      |
| ----------------------------------------------------------------------- | ------------- | ----------- | ---- | ------------------------ |
| [01-first-version](01-first-version/)                                   | first version | done        | yes  | #1–#14                   |
| [02-play-feel](02-play-feel/)                                           | fixes         | done        | no   | #15–#18                  |
| — (outside a batch)                                                     | fixes, deploy | done        | —    | #19–#22                  |
| [03-readability](03-readability/)                                       | fixes         | done        | no   | #24 (plan), #25–#32      |
| [04-clear-hands](04-clear-hands/)                                       | fixes         | done        | no   | #33, #34 (plan), #35–#38 |
| [05-drag-help](05-drag-help/)                                           | feature       | done        | no   | #39 (plan), #42          |
| [06-drag-minutes](06-drag-minutes/)                                     | feature       | done        | yes  | #40, #41 (plan), #43     |
| [07-teach-popup](07-teach-popup/)                                       | fixes         | done        | yes  | #44 (plan), #45          |
| [08-play-store](08-play-store/)                                         | feature       | done        | yes  | #46 (plan), #47          |
| [09-privacy-in-app](09-privacy-in-app/)                                 | feature       | done        | no   | #49                      |
| [10-footer-and-privacy](10-footer-and-privacy/)                         | fixes         | done        | no   | #50                      |
| [11-theme-switch](11-theme-switch/)                                     | fixes         | done        | no   | #52                      |
| [12-privacy-one-page](12-privacy-one-page/)                             | fixes         | done        | no   | #53 (plan), #54          |
| [13-app-name](13-app-name/)                                             | feature       | done        | no   | #55 (plan), #56          |
| [14-hours-13-24](14-hours-13-24/)                                       | feature       | done        | no   | #58                      |
| [15-drag-hours-minutes-summary-fix](15-drag-hours-minutes-summary-fix/) | fixes         | done        | no   | #59 (plan), #60          |
| [16-filled-clock](16-filled-clock/)                                     | feature       | done        | no   | #62                      |
| [17-drag-drops-hold](17-drag-drops-hold/)                               | fixes         | done        | no   | #63                      |
| [18-store-shots](18-store-shots/)                                       | store art     | done        | no   | #64                      |
| [19-small-screen-phone](19-small-screen-phone/)                         | fixes         | done        | yes  | #68 (plan), #70          |
| [20-play-update](20-play-update/)                                       | feature       | done        | no   | #73                      |
| [21-tester-fixes](21-tester-fixes/)                                     | fixes         | done        | no   | #74, #75                 |
| [22-old-webview](22-old-webview/)                                       | fixes         | done        | no   | #76                      |
| [23-privacy-static-page](23-privacy-static-page/)                       | fixes         | done        | no   | #78                      |
| [24-privacy-in-app](24-privacy-in-app/)                                 | fixes         | done        | no   | #79                      |
| [25-no-app-scroll](25-no-app-scroll/)                                   | fixes         | done        | no   | #80                      |
| [26-version-name](26-version-name/)                                     | fixes         | done        | no   | #81                      |
| [27-privacy-version](27-privacy-version/)                               | feature       | done        | no   | #82                      |
| [28-name-required-six-languages](28-name-required-six-languages/)       | feature       | in progress | yes  | #85                      |
| [29-quick-time-entry](29-quick-time-entry/)                             | fixes         | done        | yes  | #89 (plan), #90          |
| [30-link-preview](30-link-preview/)                                     | fixes         | done        | no   | #91 (plan), #92          |
| [31-search-visibility](31-search-visibility/)                           | feature       | done        | no   | #93                      |
| [32-welcome-clock-old-webview](32-welcome-clock-old-webview/)           | fixes         | done        | no   | #94                      |
| [34-set-time-equal-boxes](34-set-time-equal-boxes/)                     | fixes         | in progress | no   | #96                      |
| [35-clock-games-13-24](35-clock-games-13-24/)                           | feature       | done        | no   | #99 (plan), #100         |
| [36-settings-group-spacing](36-settings-group-spacing/)                 | fixes         | done        | no   | #101, #102               |

Kinds: first version, feature, fixes. Status: planned, in progress, done.

## Naming

- Folder: `NN-<outcome>`, numbered in the order the work starts; the name says what the batch delivers, not "tweaks" or "fixes-2".
- Never renumber a batch once its PRs are merged.

## Inside a batch

- `request.md`: the raw input as given (a list of adjustments, screenshots it points to), unedited apart from ids. Only when the batch starts from such a list.
- `spec.md`: only when the batch needs one (shared rules, new terms, several tickets on the same screens).
- `issues/NN-<slug>.md`: one file per ticket, numbered from 01, with **Blocked by**, **Status** (todo / done) and a checklist. Worked in number order, respecting Blocked by.
- The last ticket syncs design and docs with the app: local boards in `docs/design/`, the online design canvas, the product brief, and this index. Blocked by every other ticket.
- `images/NN-<what>.png`: named after the ticket they belong to. Crop to the app; no desktop, tabs or bookmarks.

## When a batch starts or ends

- Add or update its row above.
- Each batch is built on one integration branch, `batch/NN-<outcome>`, off `main`, with a single PR to `main` that carries the plan too. Ticket branches (`feat/`, `fix/`, `docs/`) come off it, are merged back into it, and are deleted after the merge. Batches up to 06 used a branch per ticket off `main` and a separate `plan/<batch>` PR. 07 was the switch: its plan had already gone to `main` as its own PR (#44), and its build came in through `batch/07-teach-popup` (#45). From 08 on, the plan rides in the batch PR.
