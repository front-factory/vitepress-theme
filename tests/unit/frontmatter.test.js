import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import {
    mkdir,
    mkdtemp,
    readFile,
    rm,
    writeFile
} from 'node:fs/promises';

import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';

import { ffTransformHead, ffTransformPageData } from '../../config.js';
import { generateLlms } from '../../node/llms.js';
import { generateOg } from '../../node/og.js';
import { readPages } from '../../node/pages.js';
import { generateRss } from '../../node/rss.js';
import { loadSite } from './site.js';

const fonts = join(import.meta.dirname, '..', '..', 'playground', '.vitepress', 'fonts');

let siteConfig;
let pages;

before(async () => {
    siteConfig = await loadSite();
    pages = await readPages(siteConfig);
});

const pageOf = name => pages.find(({ page }) => page === name);

async function tempDir(t) {
    const dir = await mkdtemp(join(tmpdir(), 'ff-unit-'));

    t.after(() => rm(dir, {
        recursive: true,
        force: true
    }));

    return dir;
}

/** The fixture with some `themeConfig.ff` options replaced. */
const withFf = ff => ({
    ...siteConfig,
    site: {
        ...siteConfig.site,
        themeConfig: {
            ff
        }
    }
});

const ogSite = () => withFf({
    og: {
        fonts: [
            {
                name: 'JetBrains Mono',
                path: join(fonts, 'JetBrainsMono-Regular.ttf'),
                weight: 400
            }
        ]
    }
});

test('llms files leave out the opted-out pages and show the folded description', async (t) => {
    const outDir = await tempDir(t);

    await generateLlms({
        ...siteConfig,
        outDir
    }, pages);

    const index = await readFile(join(outDir, 'llms.txt'), 'utf8');
    const full = await readFile(join(outDir, 'llms-full.txt'), 'utf8');

    for (const text of [
        index,
        full
    ]) {
        assert.doesNotMatch(text, /llms-comment/);
        assert.doesNotMatch(text, /llms-quoted/);
    }

    assert.match(index, /folded\.html\): A description folded over two lines\.\n/);
});

test('a literal multi-line description stays on one line', () => {
    assert.equal(pageOf('literal.md').description, 'A description written on two lines.');
});

test('title and description are strings, missing or empty ones fall back', () => {
    assert.equal(pageOf('scalars.md').title, '2026');
    assert.equal(pageOf('scalars.md').description, '');
    assert.equal(pageOf('index.md').title, 'Home');
    assert.equal(pageOf('index.md').description, '');
});

for (const name of [
    'og-comment',
    'og-quoted'
]) {
    test(`ffTransformHead adds no og tag for ${name}.md`, () => {
        const site = ogSite();
        const page = `${name}.md`;

        const head = ffTransformHead({
            siteData: site.site,
            siteConfig: site,
            page,
            pageData: {
                filePath: page,
                frontmatter: pageOf(page).data
            }
        });

        assert.deepEqual(head, []);
    });
}

test('generateOg draws no image for the opted-out pages', async (t) => {
    const outDir = await tempDir(t);

    const drawn = [
        'folded.md',
        'og-comment.md',
        'og-quoted.md'
    ].map(pageOf);

    await generateOg({
        ...ogSite(),
        outDir
    }, drawn);

    assert.equal(existsSync(join(outDir, 'og', 'folded.png')), true);
    assert.equal(existsSync(join(outDir, 'og', 'og-comment.png')), false);
    assert.equal(existsSync(join(outDir, 'og', 'og-quoted.png')), false);
});

/** A copy of the fixture whose only page is a temporary one, so the other tests do not see it. */
async function onePageSite(t, page, source) {
    const dir = await tempDir(t);

    await mkdir(join(dir, 'blog'));
    await writeFile(join(dir, page), source);

    return {
        ...siteConfig,
        srcDir: dir,
        outDir: dir,
        pages: [
            page
        ]
    };
}

test('a non-text excerpt is published as text in the feed', async (t) => {
    const site = await onePageSite(t, 'blog/number.md', '---\ndate: 2026-03-14\nexcerpt: 42\n---\n');

    await generateRss(site, await readPages(site));

    const xml = await readFile(join(site.outDir, 'feed.xml'), 'utf8');

    assert.match(xml, /<description><!\[CDATA\[42\]\]><\/description>/);
});

test('no-break spaces are kept in a title', async (t) => {
    // U+00A0 and U+202F, as French punctuation takes them.
    const title = 'Pourquoi\u00a0? Parce que\u202f!';
    const site = await onePageSite(t, 'blog/nbsp.md', `---\ntitle: ${title}\n---\n`);

    const [
        page
    ] = await readPages(site);

    assert.equal(page.title, title);
});

test('ffMarkdown is the trimmed source without frontmatter, CRLF kept', async (t) => {
    const srcDir = await tempDir(t);

    await writeFile(join(srcDir, 'crlf.md'), '---\r\ntitle: A\r\n---\r\n\r\n# A\r\n\r\nText.\r\n');
    await writeFile(join(srcDir, 'plain.md'), '\n# B\n\n---\n\nText.\n');

    const site = {
        ...withFf({
            pageActions: true
        }),
        srcDir
    };

    const markdownOf = filePath => ffTransformPageData({
        filePath
    }, {
        siteConfig: site
    });

    assert.deepEqual(await markdownOf('crlf.md'), {
        ffMarkdown: '# A\r\n\r\nText.'
    });

    assert.deepEqual(await markdownOf('plain.md'), {
        ffMarkdown: '# B\n\n---\n\nText.'
    });
});
