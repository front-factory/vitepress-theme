# Configuration

Everything the theme draws comes from custom properties and from the options under `themeConfig.ff`. Redeclare the properties you care about in your own stylesheet and leave the rest alone.

::: info Native VitePress options
This page only covers the options added by the theme. Every native VitePress option, such as `nav`, `sidebar`, `search`, `editLink`, `footer` or `outline`, still works and is set as usual in `themeConfig`, or per page in the frontmatter (for example `editLink: false`). See the [VitePress default theme reference](https://vitepress.dev/reference/default-theme-config).
:::

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `preset` | — | Ready-made accent. See [Rebranding](#rebranding). |
| `banner` | — | Dismissible bar above the navigation. See [Banner](#banner). |
| `navOrder` | `'menu-first'` | Order of search and menu. See [Navigation](#navigation). |
| `navSticky` | `true` | Pins the top bar. See [Navigation](#navigation). |
| `sidebarNumbers` | `true` | Numbers the sidebar sections 01, 02, 03. See [Navigation](#navigation). |
| `footerColumns` | `[]` | Link columns in the site footer. See [Footer](#footer). |
| `footerSocial` | `true` | Social icons beside the footer columns. See [Footer](#footer). |
| `backToTop` | `true` | Floating back-to-top control. See [Back to top and progress](#back-to-top-and-progress). |
| `progress` | `false` | Reading-progress bar. See [Back to top and progress](#back-to-top-and-progress). |
| `versions` | — | Version menu beside the site name. See [Versions](#versions). |
| `meta` | `true` | Kicker above each page title; unset shows every item, `false` hides it, an object turns off single items. See [Kicker](#kicker). |
| `feedback` | — | "Was this page helpful?" widget. See [Feedback](#feedback). |
| `pageActions` | `{ copyLink: true }` | Page actions menu: "Copy link" only by default; `true` turns on every action, `false` hides the menu. See [Page actions](#page-actions). |
| `copyMarkdown` | `false` | Deprecated: use `pageActions: { copyMarkdown: true }`. |
| `llms` | `false` | Writes `llms.txt` and `llms-full.txt`. See [llms.txt](#llms-txt). |
| `og` | — | Open Graph image per page and the matching head tags. See [Open Graph images](#open-graph-images). |
| `blog` | — | Blog index, post header and RSS feed. See [Blog](#blog). |
| `labels` | — | Overrides for every string the theme adds. See [Translating](#translating). |

::: warning Trusted HTML
Banner text, hero title, tagline and quote, feature title and details, footer message and copyright, and card icons all render as HTML (`v-html`), not escaped text: a `<strong>` or a hand-written `<a>` shows up as markup. The trust boundary is the config file itself. These strings are meant to come from whoever writes `themeConfig.ff`, not from a reader, a comment or a CMS field someone else can edit. If a site pipes such input into these fields, sanitize it before it reaches the config; the theme does not.
:::

## Appearance

### Rebranding

Every value is a `--ff-*` custom property. Point the accent at your own colour and the whole site follows. For a ready-made accent instead, set `preset` to `emerald`, `crimson`, `violet` or `amber`; it is applied on `<html>` before the first paint.

Load your stylesheet from the theme entry, after the theme:

```ts
// .vitepress/theme/index.ts
import Theme from '@frontfactory/vitepress-theme'
import './custom.css'

export default Theme
```

```css
/* .vitepress/theme/custom.css */
:root {
    --ff-color-accent: #0071d7;
    --ff-color-accent-hover: #0058a8;
    --ff-color-accent-contrast: #fff;
    --ff-color-accent-soft: rgb(0 113 215 / 9%);
    --ff-color-accent-glow: rgb(0 113 215 / 16%);
}

.dark {
    --ff-color-accent: #58baff;
    --ff-color-accent-hover: #8ed0ff;
    --ff-color-accent-contrast: #06121e;
    --ff-color-accent-soft: rgb(88 186 255 / 13%);
    --ff-color-accent-glow: rgb(88 186 255 / 20%);
}
```

::: warning
A `preset` wins over an accent set on `:root`, because its selector, `:root[data-ff-preset]`, is more specific. Drop the preset when you set your own accent, or target `:root[data-ff-preset="…"]` instead.
:::

Neutrals are overridden the same way, per scheme. Keep the accent at 4.5:1 or more against `--ff-color-paper` and against `--ff-color-accent-contrast`; the presets are picked to that bar.

```css
:root {
    --ff-color-paper: #fafaf8;
    --ff-color-secondary: #ecebe6;
    --ff-color-ink: #1a1a18;
}

.dark {
    --ff-color-paper: #111110;
    --ff-color-secondary: #1c1c1a;
    --ff-color-ink: #ecebe6;
}
```

### Tokens

`dist/style.css` lists them all, grouped, at the top of the file.

The palette follows a 60/30/10 split. The paper is about 60 of the page; the secondary neutral is about 30, carrying the sponsor surfaces, so they stand out by value, not hue; the accent is about 10, kept for links, buttons and markers.

| Token | Role | Light | Dark |
| --- | --- | --- | --- |
| `--ff-color-paper` | Page background | `#f3f1ec` | `#141413` |
| `--ff-color-surface` | Raised panels: code blocks, cards, keys, hero panel, team members, back-to-top, search box | `#fbfaf7` | `#1a1a18` |
| `--ff-color-surface-alt` | Inline code, switches, hover backgrounds | `#eeebe5` | `#242321` |
| `--ff-color-secondary` | Sponsors | `#e9e6df` | `#1f1e1c` |
| `--ff-color-ink` | Body text | `#1b1a18` | `#ecebe6` |
| `--ff-color-ink-muted` | Secondary text | `#4f4b45` | `#b8b4ac` |
| `--ff-color-ink-faint` | Labels and metadata | `#66625b` | `#9a968e` |
| `--ff-color-rule` | Hairlines | `#e2dfd8` | `#2a2927` |
| `--ff-color-rule-strong` | Emphasised rules and borders | `#cfcbc2` | `#3d3b38` |
| `--ff-color-accent` | The one brand colour | `#1b6f75` | `#85ced1` |
| `--ff-color-accent-hover` | Hover and pressed state | `#155a5f` | `#a6dee0` |
| `--ff-color-accent-contrast` | Text on accent fills | `#fff` | `#0b1f20` |
| `--ff-color-accent-soft` | Tinted washes, hover backgrounds | `rgb(27 111 117 / 9%)` | `rgb(133 206 209 / 13%)` |
| `--ff-color-accent-glow` | Hero glow | `rgb(27 111 117 / 16%)` | `rgb(133 206 209 / 20%)` |
| `--ff-color-success` | Status colour | `#1c7a52` | `#4ac48b` |
| `--ff-color-warning` | Status colour | `#8a5a00` | `#e0a942` |
| `--ff-color-danger` | Status colour | `#b32835` | `#f0707f` |
| `--ff-font-display` | Headings, titles, card and pager titles | — | — |
| `--ff-font-mono` | Labels, metadata, code | — | — |
| `--ff-size-hero` / `-h1` / `-h2` / `-h3` | Type scale | — | — |
| `--ff-layout-content` | Reading measure | — | — |
| `--ff-layout-wide` | Home and container width | — | — |
| `--ff-radius-sm` / `-md` | Corner radii | — | — |
| `--ff-rule-width` / `--ff-rule-accent-width` | Rule weights | — | — |
| `--ff-hero-glow-opacity` | Hero light washes, `0` (off) by default | — | — |
| `--ff-motion-duration` / `-slow` / `-enter` | Hover, slow and hero entrance timings | — | — |
| `--ff-motion-ease` | Easing shared by every transition | — | — |

### Fonts

```css
:root {
    --ff-font-display: 'Montserrat', var(--vp-font-family-base);
}
```

::: danger
Loading a display face over the network without `font-display: swap` blocks the first paint of every page title.
:::

## Layout

### Navigation

`navOrder` defaults to `'menu-first'`, which pins the menu against the title; `'search-first'` restores the default VitePress theme's own order. It has no effect on the mobile bar, which always falls back to the hamburger. `navSticky: false` lets the bar, and the banner above it, scroll away with the page. The sidebar sections are numbered 01, 02, 03 from the stylesheet; `sidebarNumbers: false` hides the numbers.

### Footer

`footerColumns` adds link columns to the site footer, on the home and page layouts. `footerSocial` (default `true`) adds a column of `themeConfig.socialLinks` icons, pinned to the right of those columns.

```ts
footerColumns: [
    { title: 'Docs', items: [{ text: 'Guide', link: '/guide/' }] }
]
```

### Banner

A dismissible bar above the navigation.

```ts
banner: {
    id: 'v5',
    text: 'Version 5 is out.',
    link: '/whats-new',
    linkText: 'Read the notes',
    variant: 'accent',
    gradient: true,
    icon: '🎉'
}
```

`variant` is `ink` (the flat default), `accent`, `success`, `warning`, `danger`, `rainbow` or `glow` (a dark bar lit from the accent to the warning hue, in mono capitals). `gradient: true` fades the bar toward a second shade; `rainbow` and `glow` are always gradients.

`glow` derives its two hues from `--ff-color-accent` and `--ff-color-warning`, so changing either recolours it, and uses CSS relative colour syntax (`oklch(from …)`). In a browser without it the bar falls back to its flat near-black base, with the same white text.

::: warning
Changing `banner.id` brings the bar back for readers who dismissed the previous one. That is the point — reuse an id and it stays hidden.
:::

### Back to top and progress

`backToTop` (default `true`) is the floating return-to-top control; its tooltip reuses the default theme's `returnToTopLabel` when set. `progress: true` adds a thin reading-progress bar at the very top of the viewport.

### Wide layout

`wide: true` in a page's frontmatter widens the text column to the full band and hides the outline, for wide tables and API listings. See [Wide layout](/guide/wide).

### Versions

```ts
versions: {
    current: 'v2',
    items: [{ text: 'v1', link: 'https://v1.example.com' }]
}
```

`current` is the text of the menu button; `items` are `{ text, link }` entries, one per other version of the docs. `labels.versionSwitcher` starts the menu's accessible name, followed by `current` so the name contains the visible text.

## Page

### Kicker

The line printed above every page title: section name (read from the sidebar), reading time and last update. `meta: false` drops it; each item defaults to `true`, and `false` hides just that item.

```ts
meta: {
    section: true,
    readingTime: true,
    wordsPerMinute: 200,
    lastUpdated: true
}
```

`lastUpdated` needs `lastUpdated: true` in the site config. The stamp is formatted with `Intl.RelativeTimeFormat` in the page's own `lang`.

### Feedback

A "Was this page helpful?" widget under each doc page. `feedback` is `true` or `{ url, question }`; `question` replaces the label.

Each vote is sent to `url` with `navigator.sendBeacon`, as the JSON string `{ page, value, lang }`: `value` is `'yes'` or `'no'` and `page` is the source path. It also fires an `ff:feedback` event on `window`, with the same object in `detail`, so a site can forward it to its own analytics:

```ts
window.addEventListener('ff:feedback', (event) => console.log(event.detail))
```

### Page actions

A split button in the page kicker. By default only "Copy link" is on; `pageActions: true` turns on every action and `pageActions: false` hides the menu. For finer control, pass an object (only the flags you set are on):

```ts
pageActions: {
    copyMarkdown: true,
    copyLink: true,
    share: ['x', 'linkedin', 'bluesky', 'mastodon'],
    mastodonInstance: 'mastodon.social'
}
```

The main part of the button copies the page link, or the Markdown when `copyLink` is off; the chevron opens a menu with "Copy as Markdown" (the page source, frontmatter removed) and the share links. With neither copy enabled, a single "Share" button opens the menu. Copied and shared URLs omit the query and the hash. The menu is hidden on the home layout.

Mastodon has no universal share intent, so its link opens the share page of `mastodonInstance`. Share links open in a new tab, with the page title and its URL.

The Markdown source is read at build time by `ffTransformPageData` (see [Custom build hooks](#custom-build-hooks)). Without the option the helper does nothing, so no source text reaches the bundle.

## Home page

Standard VitePress home frontmatter, read with an editorial hierarchy: `hero.name` becomes the kicker, `hero.text` the headline; with a `name` alone, the name is the headline. Three additions fill the page out, all typed by the exported `HeroExtras` interface:

- `hero.command` puts an install panel in the second column of the hero, carrying the command and the actions. The box and its "Install" heading only print when there are actions to go with the command; with none, it is the bare command line, borderless outside its own. It is sized to the panel's own fixed box.
- `hero.quote` prints a short line under the tagline, ruled and set in italics like a markdown blockquote. Inline HTML works, so a term inside it can carry its own `<strong>`.
- `hero.meta` prints a colophon strip under the hero.

Add `hero.image` (standard VitePress frontmatter, any `<img>` source including a gif) or fill the `home-hero-image` slot, and that image claims the second column instead, split 50/50 with the text rather than the panel's narrower share. The panel then drops under the text on the left, always bare there since the actions already sit under the text either way.

`hero.command` also takes an array of `{ label, value }` tabs instead of a single string, one command per package manager say. A tab strip, styled like the theme's `::: code-group` tabs, prints above the line, and the copy button always follows the active tab:

```yaml
hero:
  command:
    - label: npm
      value: npm install my-project
    - label: pnpm
      value: pnpm add my-project
    - label: bun
      value: bun add my-project
```

A complete home page:

```yaml
---
layout: home

hero:
  name: My project
  text: A headline that carries the page.
  tagline: One or two sentences of standfirst.
  command: npm install my-project
  quote: <strong>My project</strong> — what the name means, in one line.
  meta:
    - label: Licence
      value: MIT
    - label: Version
      value: 1.4.x
    - label: Dependencies
      value: None
  actions:
    - theme: brand
      text: Get started
      link: /guide/
features:
  - title: Numbered automatically
    details: Feature cells count themselves.
---
```

The hero can also carry two soft washes of light, one accent and one neutral, behind the headline. They are off by default; raise `--ff-hero-glow-opacity`, which drives both at once and takes any value between `0` and `1`. Their colours come from `--ff-color-accent-glow` and `--ff-color-accent-soft`, per scheme.

```css
:root {
    --ff-hero-glow-opacity: 1;
}
```

### Sponsors

The theme restyles the default theme's `VPHomeSponsors` component, so a sponsors section drops into the page body like any other content. It takes no frontmatter: import `VPHomeSponsors` from `vitepress/theme` and pass it props, as the playground home page does.

```md
<script setup>
import { VPHomeSponsors } from 'vitepress/theme'
const sponsors = [
  { tier: 'Gold Sponsors', items: [{ name: 'Acme Corp', img: '/acme.png', url: 'https://example.com' }] }
]
</script>

<VPHomeSponsors
  message="Thanks to the people funding this project."
  action-link="https://github.com/sponsors"
  :data="sponsors"
/>
```

`data` is a list of tiers (`tier`, optional `size`, `items`) or a flat list of `{ name, img, url }` items. `message` is an optional line under the heading, and the action button only shows with `action-link`. The heading reads the `sponsors` label and the button reads `action-text`, falling back to the `sponsorsAction` label (see [Translating](#translating)).

## Build output

### llms.txt

`llms: true` writes two files to the output directory: `llms.txt`, an index (title, link and description of each page), and `llms-full.txt`, the Markdown of every page. Links are absolute when `sitemap.hostname` is set, and respect `base` and `cleanUrls`. `404.md`, dynamic routes and pages with `llms: false` are skipped.

A page's title is its frontmatter `title`, else its first level-1 heading outside code blocks. Failing both, an `index.md` takes the site title at the root, the locale's title at the root of a locale and its folder name elsewhere; any other page takes its file name. The same titles are drawn on the [Open Graph images](#open-graph-images).

### Open Graph images

`og` is an object `{ fonts, hostname? }`; `true` alone is rejected for lack of a font. At the end of the build, a 1200x630 PNG per page is drawn into `og/` (site name, page title, description, a rule in the accent colour), following the page path: `guide/page.md` gives `og/guide/page.png`. The cards use the theme's light colours, with the accent of the top-level `ff.preset` when set (one set under a locale is not read); your own CSS overrides are not read. `og:image`, `og:title`, `og:description` and `twitter:card: summary_large_image` are added to the page head. Pages of dynamic routes get no image: only `og:title` and `og:description`.

```ts
og: {
    hostname: 'https://example.com',
    fonts: [{ name: 'JetBrains Mono', path: '.vitepress/fonts/JetBrainsMono-Bold.ttf', weight: 700 }]
}
```

- `fonts` is a list of `{ name, path, weight?, style? }`. Files are TTF, OTF or WOFF (not WOFF2), `path` is relative to the VitePress root (the folder holding `.vitepress`), and the first font sets the family. This playground uses JetBrains Mono (OFL, licence in `.vitepress/fonts/`).
- `hostname` is the absolute address the image URLs start with. It defaults to `sitemap.hostname`.
- It needs the optional peer dependencies `satori` and `@resvg/resvg-js`: `npm install satori @resvg/resvg-js`.

### Blog

Posts are Markdown pages under `blog.dir` (default `blog`) with a `date` in their frontmatter. Give the index page, `blog/index.md`, `layout: blog` to list them, newest first; each post gets a header with its date, author and tags. See the [playground blog](/blog/).

```ts
blog: {
    dir: 'blog',
    authors: { ada: { name: 'Ada Lovelace', link: 'https://example.com/ada' } },
    rss: { hostname: 'https://example.com' }
}
```

```md
---
title: Hello, editorial
date: 2026-10-12
author: ada
tags: [theme, design]
excerpt: Shown in the list and in the feed.
---
```

| Frontmatter | Effect |
| --- | --- |
| `date` | Required for a page to count as a post. |
| `author` | A key of `blog.authors` (`{ name, link?, avatar? }`), or a plain name. |
| `tags` | List of tags, printed as labels. |
| `excerpt` | Summary shown in the list and in the feed. |

`rss` is `true` or `{ hostname?, copyright? }`. It writes `feed.xml` and adds the `<link rel="alternate">` tag. It needs the optional peer dependency `feed` (`npm install feed`) and an absolute address: `rss.hostname`, else `sitemap.hostname`.

## Custom build hooks

`extends: baseConfig` wires in three hooks:

- `ffTransformPageData` reads each page's Markdown source for "Copy as Markdown".
- `ffBuildEnd` writes `llms.txt`, `feed.xml` and the Open Graph images.
- `ffTransformHead` adds the accent preset and banner scripts, the RSS alternate link and the Open Graph tags.

VitePress replaces a hook declared by the site instead of merging it, so a site with its own `transformPageData`, `buildEnd` or `transformHead` calls the matching helper from it:

```ts
import baseConfig, {
    ffBuildEnd, ffTransformHead, ffTransformPageData
} from '@frontfactory/vitepress-theme/config'

export default defineConfig({
    extends: baseConfig,
    transformPageData(pageData, ctx) {
        // ...your own changes...
        return ffTransformPageData(pageData, ctx)
    },
    async buildEnd(siteConfig) {
        // ...your own work...
        await ffBuildEnd(siteConfig)
    },
    transformHead(ctx) {
        // returns the entries to merge with yours
        return [...ffTransformHead(ctx), ['meta', { name: 'author', content: 'Ada' }]]
    }
})
```

## Per-page frontmatter

| Frontmatter | Effect |
| --- | --- |
| `docMeta: false` | Drops the kicker. |
| `section: Guide` | Overrides the section name in the kicker. |
| `progress: false` | Hides the progress bar. |
| `feedback: false` | Hides the feedback widget. |
| `llms: false` | Leaves the page out of `llms.txt` and `llms-full.txt`. |
| `og: false` | Generates no Open Graph image for the page, and adds no `og:image` tag. |
| `wide: true` | Widens the text column to the full band and hides the outline. See [Wide layout](/guide/wide). |

The blog's own frontmatter (`date`, `author`, `tags`, `excerpt`) is listed under [Blog](#blog).

## Translating

Every string the theme adds lives in `themeConfig.ff.labels`, so it is declared per locale like any other default-theme label. `{0}` stands for the value the label describes.

```ts
locales: {
    root: { label: 'English', lang: 'en' },
    fr: {
        label: 'Français',
        lang: 'fr',
        themeConfig: {
            returnToTopLabel: 'Retour en haut',
            ff: {
                banner: { id: 'v5', text: 'La version 5 est sortie.', linkText: 'Lire les notes' },
                labels: {
                    bannerDismiss: 'Fermer l’annonce',
                    readingTime: '{0} min de lecture',
                    lastUpdated: 'Mis à jour {0}',
                    heroInstall: 'Installation',
                    heroCopied: 'Copié',
                    heroCopyLabel: 'Copier {0}',
                    backToTop: 'Haut',
                    footerSocial: 'Nous suivre',
                    newTab: 's’ouvre dans un nouvel onglet'
                }
            }
        }
    }
}
```

| Label | Default |
| --- | --- |
| `bannerDismiss` | `Dismiss announcement` |
| `readingTime` | `{0} min read` |
| `lastUpdated` | `Updated {0}` |
| `heroInstall` | `Install` |
| `heroCopied` | `Copied` |
| `heroCopyLabel` | `Copy {0}` |
| `backToTop` | `Top` |
| `returnToTop` | `Return to top` |
| `footerSocial` | `Follow` |
| `newTab` | `opens in a new tab` |
| `sponsors` | `Sponsors` |
| `sponsorsAction` | `Become a sponsor` |
| `apiSince` | `since {0}` |
| `apiDeprecated` | `deprecated` |
| `bannerCta` | `Read more` |
| `feedbackQuestion` | `Was this page helpful?` |
| `feedbackYes` | `Yes` |
| `feedbackNo` | `No` |
| `feedbackThanks` | `Thanks for your feedback` |
| `copyMarkdown` | `Copy as Markdown` |
| `copyMarkdownHint` | `Page source` |
| `pageActions` | `More page actions` |
| `copyLink` | `Copy link` |
| `linkCopied` | `Link copied` |
| `codeCopied` | `Copied` |
| `share` | `Share` |
| `shareOn` | `Share on {0}` |
| `versionSwitcher` | `Version` |
| `blogBy` | `By {0}` |
| `blogEmpty` | `No posts yet` |

The banner's `text` and `linkText` are content rather than labels, so they stay under `ff.banner`. The back-to-top tooltip reuses the default theme's `returnToTopLabel` when set, otherwise `returnToTop`.

### Per-locale options

A locale's `themeConfig` is laid over the root one. Objects merge key by key, so a locale's `ff` inherits every root option it does not set: repeat only what differs, usually `ff.labels`, `banner.text` and the other content strings. Arrays do not merge: a locale that declares `nav`, `footerColumns` or a sidebar array replaces the root array whole, so it must repeat every entry. An object `sidebar` keyed by path merges per path, so a locale can override one section and keep the others.

```ts
fr: {
    themeConfig: {
        // Replaces the root `nav` entirely.
        nav: [{ text: 'Guide', link: '/fr/guide/getting-started' }],
        ff: {
            // `progress`, `backToTop`... are inherited from the root `ff`.
            footerColumns: [{ title: 'Guide', items: [{ text: 'Prise en main', link: '/fr/guide/getting-started' }] }],
            labels: { backToTop: 'Haut' }
        }
    }
}
```

The playground's `fr` locale in `.vitepress/config.ts` is the worked example.

## JavaScript API

The package entry (`@frontfactory/vitepress-theme`) exports two composables, the default labels and the option types. The build helpers `ffTransformPageData`, `ffBuildEnd` and `ffTransformHead` come from `@frontfactory/vitepress-theme/config` and are covered in [Custom build hooks](#custom-build-hooks).

### Composables

- `useThemeOptions()` returns a computed `ThemeOptions`: the `themeConfig.ff` of the current locale, or `{}` when unset, so there is nothing to guard.
- `useLabels()` returns a computed `Required<ThemeLabels>`: every label, with the overrides from `ff.labels` laid over the defaults.

Both read VitePress's `useData()`, so they only work inside the theme's app: in a component, a layout slot or a theme extension, not in `.vitepress/config.ts`.

```vue
<script setup lang="ts">
import { useLabels, useThemeOptions } from '@frontfactory/vitepress-theme'

const labels = useLabels()
const options = useThemeOptions()
</script>

<template>
    <button v-if="options.backToTop !== false">{{ labels.backToTop }}</button>
</template>
```

`defaultLabels` is the map of English fallbacks, the same one listed under [Translating](#translating).

### Types

| Type | Describes |
|------|-----------|
| `ThemeConfig` | The `themeConfig` of the site: the default theme's config plus `ff`. |
| `ThemeOptions` | The `themeConfig.ff` object. |
| `ThemeLabels` | The strings the theme adds, set with `ff.labels`. |
| `BannerConfig` | `ff.banner`. |
| `FooterColumn`, `FooterLink` | A column of `ff.footerColumns` and one link in it. |
| `MetaConfig` | `ff.meta`. |
| `VersionsConfig` | `ff.versions`. |
| `FeedbackConfig` | `ff.feedback` when it is an object. |
| `OgConfig`, `OgFont` | `ff.og` and one of its fonts. |
| `BlogConfig`, `BlogAuthor`, `BlogRssConfig` | `ff.blog`, one author and the RSS settings. |
| `HeroExtras`, `HeroCommandTab`, `HeroMetaItem` | The theme's additions to the `hero` frontmatter, one install tab and one meta entry. |

`ThemeConfig` types the site config, so `ff` is checked:

```ts
import { defineConfig } from 'vitepress'
import type { ThemeConfig } from '@frontfactory/vitepress-theme'

export default defineConfig<ThemeConfig>({
    themeConfig: {
        ff: { progress: true }
    }
})
```

## Printing

No option needed. Printing a page drops the navigation, sidebar, outline, banner, back-to-top control, progress bar, feedback widget and previous/next links, forces the light palette — code included — even in dark mode, and prints the address after each external link.

## Troubleshooting

The theme tracks the VitePress 2 alphas closely: the default theme is still being restructured between them, and the layout overrides here are written against the version in `peerDependencies`. Keep the host project on the same alpha.

If a change to the theme does not show up, suspect a stale Vite cache before suspecting the CSS. The stylesheet is a built file living outside the site root, so `.vitepress/cache` can keep serving an old copy: delete it and restart. In the browser, `getComputedStyle(document.documentElement).getPropertyValue('--ff-layout-wide')` tells you which stylesheet you are actually looking at.
