import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

import { ffTransformHead } from '../../config.js';
import { generateOg } from '../../node/og.js';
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
