# Plan: fix the library audit

- Goal: fix findings L1 and L3 to L10 of the 2027-01-02 audit (`.claude/context/audits/2027-01-02-library.md`).
- Spec: [spec.md](spec.md)
- Base branch: `develop`
- Branch: `fix/library-audit`
- Worktree: `H:\frontfactory\vitepress-theme-library-audit`
- Commands: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build:playground` (required before Playwright).

## Rules for every step

- Do not touch `node/blog.js`, `node/rss.js`, `src/blog/`, `FfBlog.vue`, `FfPost.vue`.
- No new dependency.
- Write the test first and see it fail.
- Set the audit row(s) named in the step to `fixed` in `.claude/context/audits/2027-01-02-library.md` and tick the step.

## Steps

- [x] 1. Set up the unit tests of `node/`
    - files: `package.json`, `playwright.config.ts`, `tests/unit/site.js` (helper), `tests/unit/pages.test.js`, `tests/fixtures/site/` (small VitePress site)
    - test: characterization, green at once, no red: `pageUrl` with `base`, `rewrites` and `cleanUrls`; the `feed.xml` items of the fixture (title, link, date, author, categories), written to a temporary directory.
    - change: script `test:unit` = `node --test "tests/unit/**/*.test.js"`, `test` = `npm run test:unit && playwright test`; Playwright gets `testMatch: '**/*.spec.ts'` so it ignores the unit files; tests stay outside `node/`, which is published. The fixture has a root and a `fr` locale with its own title, a dated blog post, a subfolder page, a rewrite and a dynamic route `items/[id].md` with its paths file. The helper resolves it with VitePress `resolveConfig`, which sets the `VITEPRESS_CONFIG` global that `createContentLoader` needs.
    - check: `npm run test:unit` passes, `npx playwright test --list` still lists the same 88 tests.
    - model: sonnet

- [x] 2. Read pages with the VitePress loader (L1, L5)
    - files: `node/pages.js`, `node/llms.js`, `node/og.js`, `config.js`, `tests/unit/pages.test.js` plus fixture pages
    - test: fixture pages with `llms: false # note`, `og: false # note`, `llms: "false"`, and a folded `description: >-`; the first and third are absent from `llms.txt` and `llms-full.txt`, the description is the folded text, `ffTransformHead` adds no og tag for the second; fails today on the comments and on `>-`.
    - change: `readPages` uses `createContentLoader(..., { includeSrc: true })` and keeps its own page-to-file mapping (the loader result has no source path: call `load()` once with the absolute file paths, results keep their order), `data` being the real frontmatter, `title` and `description` converted to strings (an unquoted YAML date arrives as a `Date`); one helper `isOptedOut(frontmatter, key)` accepts `false` and `'false'` and is used by llms, `generateOg` and `ffTransformHead`; `parseSource` is replaced by `stripFrontmatter`, used by `readPages` and `ffTransformPageData` with the same output as today.
    - check: `npm run test:unit`, and the step 1 feed test unchanged.
    - audit: L1, L5
    - model: sonnet

- [x] 3. No image tags on dynamic routes (L4)
    - files: `config.js`, `node/pages.js`, `tests/unit/head.test.js`
    - test: `ffTransformHead` for a dynamic route page has `og:title` and `og:description` but no `og:image`, `og:image:width`, `og:image:height`, `twitter:card`; a plain page and a rewritten page keep all of them; the dynamic case fails today.
    - change: `hasSource` also requires the source path to be in `siteConfig.pages`; for a dynamic route `pageData.filePath` is the template, which is not in `siteConfig.pages`.
    - check: `npm run test:unit`
    - audit: L4
    - model: sonnet

- [x] 4. Right fallback titles (L6)
    - files: `node/pages.js`, `tests/unit/pages.test.js` plus fixture pages
    - test: an untitled `guide/index.md` gives `guide`, an untitled `fr/index.md` gives the `fr` locale title, a `# comment` in a ``` or ~~~ fence is not a title, `# Title {#id}` gives `Title`; all fail today.
    - change: page heading logic local to `node/pages.js`, per the spec; locale roots are matched on the rewritten path; `node/blog.js` untouched.
    - check: `npm run test:unit`
    - audit: L6, with the note "the client blog index keeps the fence and {#id} defects, blog left alone with L2"
    - model: sonnet

- [x] 5. Collision-free OG image names (L7)
    - files: `node/pages.js`, `node/og.js`, `config.js`, `tests/unit/og.test.js`
    - test: `a/b.md` and `a-b.md` give two different files, `og/a/b.png` and `og/a-b.png`, and each `og:image` URL matches a file written by `generateOg`; fails today.
    - change: `ogSlug` becomes `ogPath`, which keeps the folders of the rewritten path; `generateOg` creates the subfolders; the head uses the same function.
    - check: `npm run test:unit`
    - audit: L7
    - model: sonnet

- [x] 6. Current colors on OG cards (L9)
    - files: `node/og.js`, `tests/unit/og.test.js`
    - test: `ogColors()` equals the light paper, ink, ink-muted, rule and accent read from `src/styles/_tokens.scss`, and `ogColors(name)` has the light accent of each entry of `$presets`; fails today.
    - change: exported `ogColors(preset)`, passed to the card by `generateOg` from `ff.preset`; an unknown preset gives the default accent.
    - check: `npm run test:unit`
    - audit: L9
    - model: sonnet

- [x] 7. Always an h1 in the hero (L3)
    - files: `src/components/FfHero.vue`, `tests/unit/hero.test.js` plus a fixture home page
    - test: the built HTML of a home page whose hero has only `name` contains one h1 with that name; a hero with name and text keeps name as the kicker `p` and text as the h1; the first case fails today.
    - change: without text, name is rendered as the h1 with classes `ff-hero-title ff-display`, and no kicker.
    - check: `npm run test:unit`, `npm run typecheck`
    - audit: L3
    - model: sonnet

- [x] 8. Accent preset in dev (L8)
    - files: `src/layout/FfLayout.vue`, `tests/dev.spec.ts`, fixture config
    - test: Playwright, `desktop-light` project only: start the fixture with VitePress `createServer` on a free port, expect `data-ff-preset` on `html` to be the configured preset, close the server; fails today.
    - change: on the client only, `FfLayout` keeps `document.documentElement.dataset.ffPreset` in sync with `options.preset` and removes it when unset; the inline head script stays.
    - check: `npm run build:playground`, then `npx playwright test tests/dev.spec.ts`, `npm run typecheck`
    - audit: L8
    - model: sonnet

- [x] 9. Interaction tests (L10)
    - files: `tests/interactions.spec.ts`
    - test: on the playground: dismissing the banner hides it and it stays hidden after a reload; a feedback answer shows the thanks and sends the request, with `https://example.com/feedback` mocked by `page.route` so nothing leaves the machine; the hero command copy and the page "Copy as Markdown" put the expected text in the clipboard and give the copied feedback.
    - change: none in the library. These tests cover existing behavior: to prove each one can fail, break the code temporarily, see it red, restore. A real defect found is reported, not fixed here.
    - check: `npx playwright test tests/interactions.spec.ts`
    - audit: L10
    - model: sonnet

- [x] 10. Update the guide
    - files: `playground/guide/configuration.md`, and the `config.d.ts` and `src/types.ts` comments if they describe the changed behavior
    - test: none (docs)
    - change: OG section: the image path follows the page path, colors follow `ff.preset`, no image on dynamic routes; say that `llms: false` and `og: false` accept usual YAML. Only where the text is now wrong or incomplete.
    - check: `npm run build:playground`, `npm run lint`
    - model: sonnet

- [x] 11. Whole-feature check
    - files: none but `plan.md`
    - check: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run build:playground`, `npm test` all pass; the 84 Playwright tests of the baseline still pass; `playground/.vitepress/dist/feed.xml` equals `C:\Users\boris\AppData\Local\Temp\claude\s\004305501630\scratchpad\baseline\feed.xml` apart from `lastBuildDate`; `npm pack --dry-run --ignore-scripts` lists no test file; no dependency added in `package.json`.
    - model: sonnet

## Rulings

- step 2: titles and descriptions are collapsed to one line, since llms.txt has one line per page. If wrong: drop the replace in toText.
- step 4: an untitled index.md rewritten to another file name takes that name. If wrong: one condition in fallbackTitle.
- step 6: OG cards read the top-level ff.preset only, as the preset is site-wide. If wrong: resolve the preset per page in generateOg.
