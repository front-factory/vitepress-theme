import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import {
    readFile,
    writeFile
} from 'node:fs/promises';

import { join } from 'node:path';
import { test } from 'node:test';

import { ffTransformHead } from '../../config.js';

import {
    generateOg,
    ogColors
} from '../../node/og.js';

import { readPages } from '../../node/pages.js';

import {
    loadSite,
    onePageSite,
    tempDir
} from './site.js';

const font = join(import.meta.dirname, '..', '..', 'playground', '.vitepress', 'fonts', 'JetBrainsMono-Regular.ttf');

const hostname = 'https://example.com';
const base = '/docs/';

/** A site served under a base, with `ff.og` on. */
const ogSite = site => ({
    ...site,
    site: {
        ...site.site,
        base,
        themeConfig: {
            ff: {
                og: {
                    hostname,
                    fonts: [
                        {
                            name: 'JetBrains Mono',
                            path: font,
                            weight: 400
                        }
                    ]
                }
            }
        }
    }
});

/** The file, relative to `outDir`, that the `og:image` tag of a source page points to. */
function imageOf(site, source) {
    // As VitePress does, `page` is the rewritten path and `filePath` the source one.
    const page = site.rewrites.map[source] ?? source;

    const head = ffTransformHead({
        siteData: site.site,
        siteConfig: site,
        page,
        pageData: {
            filePath: source,
            frontmatter: {}
        }
    });

    const url = head.find(([
        ,
        attributes
    ]) => attributes.property === 'og:image')[1].content;

    const prefix = `${hostname}${base}`;

    assert.equal(url.startsWith(prefix), true, url);

    return url.slice(prefix.length);
}

test('pages whose paths differ by a folder get their own image', async (t) => {
    const fixture = await onePageSite(t, 'a/b.md', '# Nested\n');

    await writeFile(join(fixture.srcDir, 'a-b.md'), '# Flat\n');

    const site = ogSite({
        ...fixture,
        pages: [
            'a/b.md',
            'a-b.md'
        ]
    });

    await generateOg(site, await readPages(site));

    assert.equal(imageOf(site, 'a/b.md'), 'og/a/b.png');
    assert.equal(imageOf(site, 'a-b.md'), 'og/a-b.png');
    assert.equal(existsSync(join(site.outDir, 'og', 'a', 'b.png')), true);
    assert.equal(existsSync(join(site.outDir, 'og', 'a-b.png')), true);
});

test('the og:image of every fixture page, rewritten ones included, is a written file', async (t) => {
    const outDir = await tempDir(t);

    const site = ogSite({
        ...await loadSite(),
        outDir
    });

    const pages = await readPages(site);

    assert.equal(pages.some(({ page }) => site.rewrites.map[page]), true);

    for (const { page, data } of pages) {
        if (data.og === false || data.og === 'false') {
            continue;
        }

        await t.test(page, async (t) => {
            const drawn = await tempDir(t);

            await generateOg({
                ...site,
                outDir: drawn
            }, pages.filter(other => other.page === page));

            assert.equal(existsSync(join(drawn, imageOf(site, page))), true);
        });
    }
});

const tokens = await readFile(join(import.meta.dirname, '..', '..', 'src', 'styles', '_tokens.scss'), 'utf8');

/** The first capture of `pattern` in `source`; fails rather than let a comparison pass on nothing. */
function find(source, pattern) {
    const match = source.match(pattern);

    assert.ok(match, `${pattern} not found in _tokens.scss`);

    return match[1];
}

const light = find(tokens, /^\$light: \(([\s\S]*?)^\);/m);
const presets = find(tokens, /^\$presets: \(([\s\S]*?)^\);/m);

const color = name => find(light, new RegExp(`"${name}": (#[0-9a-f]+)`));

test('the card colors are those of the light scheme', () => {
    assert.deepEqual(ogColors(), {
        paper: color('paper'),
        ink: color('ink'),
        muted: color('ink-muted'),
        rule: color('rule'),
        accent: color('accent')
    });
});

test('each accent preset gives the card its light accent', async (t) => {
    const names = [
        ...presets.matchAll(/^ {4}"([^"]+)": \(/gm)
    ].map(([
        ,
        name
    ]) => name);

    assert.notEqual(names.length, 0, 'no preset found in _tokens.scss');

    for (const name of names) {
        await t.test(name, () => {
            const accent = find(presets, new RegExp(`"${name}": \\(\\s*"light": \\((#[0-9a-f]+)`));

            assert.deepEqual(ogColors(name), {
                ...ogColors(),
                accent
            });
        });
    }
});

test('an unknown preset keeps the default accent', () => {
    for (const name of [
        'nope',
        'constructor',
        'toString',
        '__proto__'
    ]) {
        assert.deepEqual(ogColors(name), ogColors(), name);
    }
});

test('the card is drawn with the preset of the site', async (t) => {
    const fixture = await onePageSite(t, 'page.md', '# Page\n');

    const site = ogSite({
        ...fixture,
        pages: [
            'page.md'
        ]
    });

    const pages = await readPages(site);

    const draw = async (preset) => {
        const outDir = await tempDir(t);

        site.site.themeConfig.ff.preset = preset;

        await generateOg({
            ...site,
            outDir
        }, pages);

        return readFile(join(outDir, 'og', 'page.png'));
    };

    const plain = await draw(undefined);
    const crimson = await draw('crimson');

    assert.equal(plain.equals(crimson), false);
});
