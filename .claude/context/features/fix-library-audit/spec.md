## Goal

Fix the findings L1 and L3 to L10 of `.claude/context/audits/2027-01-02-library.md`, so that the generated files (llms, RSS, OG) say what the pages say, and the client defects are gone.

## Context

Baseline 8ee4a2b: typecheck, lint and playground build pass, Playwright 84 passed / 4 skipped.

`node/pages.js` reads frontmatter with a hand-written parser, used by llms, RSS and OG, and by `ffTransformPageData` to strip the frontmatter.

L2 is deferred by the user.

## Approach

- L1, L5: read pages in `readPages` with VitePress's `createContentLoader` (`includeSrc`), which parses with gray-matter; the peer dependency is already there. Chosen over adding a YAML dependency (would be the first direct one) and over extending the hand-written parser (other YAML cases stay wrong). Values become real YAML values. One shared opt-out helper accepts `false` and the quoted string `'false'` (the quoted form already excludes a page from llms today), used by llms, OG drawing and the OG head tags. `parseSource` is replaced by a function that only strips the frontmatter.
- L3: in `FfHero`, `name` is rendered as the h1 when there is no `text`, with the title style; with `text`, markup is unchanged.
- L4: no `og:image`, `og:image:width`, `og:image:height` and `twitter:card` on dynamic route pages; `og:title` and `og:description` stay. Chosen over drawing those images (more code, longer build).
- L6: in `node/pages.js` only: headings inside fenced code are ignored, a trailing `{#id}` is removed. Fallback title of an `index.md` without title: for the root of a locale, the locale's title (else the site title); otherwise the folder name. `node/blog.js` is not modified.
- L7: OG images keep the page path: `og/a/b.png` instead of `og/a-b.png`. File writing and head tag share the same function.
- L8: the client also sets `data-ff-preset` on the html element, so the preset applies in dev; the inline head script stays for the first paint in the build.
- L9: OG cards use the current light palette of `src/styles/_tokens.scss` (paper `#f3f1ec`, ink `#1b1a18`, ink-muted `#4f4b45`, rule `#e2dfd8`, accent `#1b6f75`) and, when `ff.preset` is set, the light accent of that preset. `node/` cannot read Sass, so the values are repeated in JS and a test compares them with `_tokens.scss`.
- L10: unit tests of `node/` with Node's built-in runner (`node:test`, no dependency), plus Playwright tests for banner dismissal, feedback and copy. `npm test` runs both.

## Behavior

- L1: a page with `llms: false # note` is left out of `llms.txt` and `llms-full.txt`; a page with `og: false # note` gets no image.
- L3: a home page whose hero has only `name` has an h1 with that name.
- L4: a page of a dynamic route such as `[id].md` has `og:title` and `og:description`, and no tag pointing to an image that is never drawn.
- L5: `description: >-` followed by indented text shows that text in `llms.txt` and on the OG card, not `>-`.
- L6: an untitled `guide/index.md` is titled `guide`, not `index`; a `# ...` comment inside a code fence does not become the title; `# Title {#id}` gives `Title`.
- L7: `a/b.md` and `a-b.md` each get their own image (`og/a/b.png`, `og/a-b.png`). The public URL of OG images changes for pages in subfolders; old URLs stop answering after the next deploy.
- L8: with `ff.preset` set, the preset applies in `vitepress dev` as it does in the build.
- L9: OG cards use the current light palette (accent `#1b6f75` instead of `#2745cf`), with the light accent of `ff.preset` when it is set.

The RSS feed shares the page reading, so it benefits from L1, L5 and L6.

## Out of scope

- L2 and any change to `node/blog.js`, `node/rss.js`, `src/blog/`, `FfBlog` and `FfPost`.
- Images for dynamic routes.
- Per-locale feeds.
- A new dependency.
- Dark OG cards.

## Success criteria

- Each fixed finding has a test that failed before its fix.
- typecheck, lint, playground build and `npm test` pass; the 84 existing Playwright tests still pass.
- The playground `feed.xml` is identical to the baseline, build date (`lastBuildDate`) aside.
- `package.json` has no new dependency.
- The guide documents the behavior changes where it describes these options (EN, and FR where the page exists).
- Each fixed row of the audit is `fixed`.
