# Progress notes

## 2026-11-30 22:40 CST: first post from the blogedit Writing tab

- Done: "A Golden Age Of Building" published from the dashboard's Writing tab (commit bd2818e), then moved to
  /writing/a-golden-age-of-building/ with a redirect from /writing/test-post/ (82b187e). Dev server renders drafts
  (0e2e802, production unchanged). CLAUDE.md notes the Writing tab and the node 22 dev-server container (b5904d9).
- Decisions: Claude, not reviewed: the dev server runs as the Docker container `site-astro-dev` (node 22), since the
  host Node is 20 (see CLAUDE.md).
- Left / next: `site-components` (components for blogedit Plan 2).
