import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createContentLoader } from 'vitepress';
import { resolveOption } from './options.js';

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/**
 * A page's Markdown without its frontmatter block, trimmed.
 *
 * @param {string} source
 */
export function stripFrontmatter(source) {
    return source.replace(FRONTMATTER, '').trim();
}

/**
 * Whether a page turns a generated output off, as in `llms: false` or `og: 'false'`.
 *
 * @param {Record<string, unknown>} frontmatter
 * @param {string} key
 */
export function isOptedOut(frontmatter, key) {
    return frontmatter[key] === false || frontmatter[key] === 'false';
}

/** The path of a page once `rewrites` is applied. */
const rewrittenPath = (siteConfig, page) => siteConfig.rewrites?.map?.[page] ?? page;

/**
 * Public URL path of a page: honours `rewrites`, `cleanUrls` and `base`.
 *
 * @param {import('vitepress').SiteConfig} siteConfig
 * @param {string} page Path relative to `srcDir`.
 */
export function pageUrl(siteConfig, page) {
    let url = rewrittenPath(siteConfig, page).replace(/\.md$/, '').replace(/(^|\/)index$/, '$1');

    if (url && !url.endsWith('/') && !siteConfig.cleanUrls) {
        url += '.html';
    }

    return `${siteConfig.site.base}${url}`;
}

/** Site hostname without a trailing slash, from an explicit value or the sitemap option. */
export function hostnameOf(siteConfig, explicit) {
    const hostname = explicit ?? siteConfig.userConfig?.sitemap?.hostname;

    return hostname?.replace(/\/+$/, '');
}

/**
 * Same as `hostnameOf`, but throws when there is none: a feed or an image URL must be absolute.
 * `optionPath` names the option to set, such as `ff.og`.
 */
export function requireHostname(siteConfig, explicit, optionPath) {
    const hostname = hostnameOf(siteConfig, explicit);

    if (!hostname) {
        throw new Error(`[vitepress-theme] \`${optionPath}\` needs an absolute address: set \`${optionPath}.hostname\` or \`sitemap.hostname\`.`);
    }

    return hostname;
}

/**
 * Whether a page is one of the site's pages and has a source file on disk. Dynamic routes and
 * generated pages do not: the template of a dynamic route is on disk but is not a page.
 *
 * @param {import('vitepress').SiteConfig} siteConfig
 * @param {string} page Path relative to `srcDir`.
 */
export function hasSource(siteConfig, page) {
    return siteConfig.pages.includes(page) && existsSync(join(siteConfig.srcDir, page));
}

/** A frontmatter scalar as one line of text: YAML also yields numbers, booleans and dates. */
const toText = value => String(value ?? '').replace(/[ \t\r\n]+/g, ' ').trim();

// A backtick fence cannot have a backtick in its info string: such a line is inline code.
const FENCE_OPENING = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/;
const FENCE_CLOSING = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;

/**
 * Text of the first `# heading` of a Markdown body outside fenced code, without its custom anchor.
 *
 * @param {string} body
 */
function pageHeading(body) {
    let fence;

    for (const line of body.split(/\r?\n/)) {
        if (fence) {
            // Closed by the same character, at least as many times.
            if (FENCE_CLOSING.exec(line)?.[1].startsWith(fence)) {
                fence = undefined;
            }

            continue;
        }

        fence = FENCE_OPENING.exec(line)?.[1];

        const heading = /^#\s+(.+)$/.exec(line)?.[1];

        if (heading) {
            return heading.trim().replace(/\s*\{#[^{}\s]+\}$/, '');
        }
    }
}

/**
 * Title of a page that gives none: the file name, but an `index.md` is named after its folder, and
 * the home page of the site or of a locale after the site.
 */
function fallbackTitle(siteConfig, page) {
    const { title, locales } = siteConfig.site;
    const folders = rewrittenPath(siteConfig, page).split('/');

    const file = folders.pop();

    if (file !== 'index.md') {
        const name = page.replace(/\.md$/, '').split('/').pop();

        // A rewritten index.md takes its new name: `index` would name nothing.
        return name === 'index' ? file.replace(/\.md$/, '') : name;
    }

    if (!folders.length) {
        return title;
    }

    // As VitePress does, a locale is matched on the folder its key names.
    const dir = folders.join('/');

    if (dir !== 'root' && Object.hasOwn(locales ?? {}, dir)) {
        return locales[dir].title ?? title;
    }

    return folders.at(-1);
}

/**
 * Every Markdown page of the site, source read and frontmatter parsed. `404.md` is left out.
 *
 * @param {import('vitepress').SiteConfig} siteConfig
 */
export async function readPages(siteConfig) {
    // A dynamic route or generated page has no source to read.
    const sources = siteConfig.pages.filter(page => page !== '404.md' && hasSource(siteConfig, page));

    // The loader reads and parses like VitePress itself. Its results carry no source path, but they
    // keep the order of the files given.
    const loaded = await createContentLoader([], {
        includeSrc: true
    }).load(sources.map(page => join(siteConfig.srcDir, page)));

    return sources.map((page, i) => {
        const { src, frontmatter } = loaded[i];
        const body = stripFrontmatter(src);

        // The feed takes the excerpt as it is, and only accepts text.
        const data = (frontmatter.excerpt ?? null) === null
            ? frontmatter
            : {
                ...frontmatter,
                excerpt: toText(frontmatter.excerpt)
            };

        return {
            page,
            data,
            body,
            url: pageUrl(siteConfig, page),
            title: toText(data.title) || pageHeading(body) || fallbackTitle(siteConfig, page),
            description: toText(data.description)
        };
    });
}

/**
 * Path (without extension) of a page's generated image under `og/`, folders kept so no two pages
 * share one.
 *
 * @param {string} page Path once `rewrites` is applied.
 */
export function ogPath(page) {
    return page.replace(/\.md$/, '');
}

/**
 * Settings of `ff.og`, validated. `satori` cannot draw without a font, and the image URL must be
 * absolute for crawlers, so both are required: fail with a message that says what to add.
 */
export function ogOptions(siteConfig) {
    const og = siteConfig.site.themeConfig?.ff?.og;
    const config = resolveOption(og) ?? {};
    const fonts = config.fonts ?? [];

    if (!fonts.length) {
        throw new Error('[vitepress-theme] `ff.og` needs at least one font: set `ff.og.fonts` (TTF, OTF or WOFF files).');
    }

    return {
        fonts,
        hostname: requireHostname(siteConfig, config.hostname, 'ff.og')
    };
}
