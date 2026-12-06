# Progress notes

## 2026-12-05 22:56 CST: blog components and APA citations live

- Done: Callout, PullQuote, Video (click-to-load, data-URI poster, youtube-nocookie / Vimeo dnt), Audio, PdfEmbed, APA citations (rehype-citation as a Satteri hast plugin, `src/data/references.bib`, per-post `bibliography:`), footnote and References styling, print colours; Vitest harness (37 tests). Pushed to `main` by Samuel (31d3536). Existing pages build identically to before.
- Decisions: recorded in the blogedit add-on's SPEC §5.8 (homelab repo) and the design doc `addons/blogedit/plans/2026-12-02-site-components-design.md`; key one in CLAUDE.md: never add `markdown.rehypePlugins` (Claude, approved by Samuel, 2026-12-06).
- Left / next: none here; editor device checks are blogedit task `be-components-devices`.

## 2026-11-30 22:40 CST: first post from the blogedit Writing tab

- Done: "A Golden Age Of Building" published from the dashboard's Writing tab (commit bd2818e), then moved to
  /writing/a-golden-age-of-building/ with a redirect from /writing/test-post/ (82b187e). Dev server renders drafts
  (0e2e802, production unchanged). CLAUDE.md notes the Writing tab and the node 22 dev-server container (b5904d9).
- Decisions: Claude, not reviewed: the dev server runs as the Docker container `site-astro-dev` (node 22), since the
  host Node is 20 (see CLAUDE.md).
- Left / next: `site-components` (components for blogedit Plan 2).
