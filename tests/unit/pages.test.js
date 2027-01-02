import assert from 'node:assert/strict';

import {
    mkdtemp,
    readFile,
    rm
} from 'node:fs/promises';

import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';

import { pageUrl, readPages } from '../../node/pages.js';
import { generateRss } from '../../node/rss.js';
import { loadSite } from './site.js';

let siteConfig;

before(async () => {
    siteConfig = await loadSite();
});

test('pageUrl applies base and rewrites, and adds .html', () => {
    assert.equal(pageUrl(siteConfig, 'index.md'), '/docs/');
    assert.equal(pageUrl(siteConfig, 'fr/index.md'), '/docs/fr/');
    assert.equal(pageUrl(siteConfig, 'guide/page.md'), '/docs/guide/page.html');
    assert.equal(pageUrl(siteConfig, 'guide/old-name.md'), '/docs/guide/new-name.html');
});

test('pageUrl leaves .html out with cleanUrls', () => {
    const clean = {
        ...siteConfig,
        cleanUrls: true
    };

    assert.equal(pageUrl(clean, 'index.md'), '/docs/');
    assert.equal(pageUrl(clean, 'guide/old-name.md'), '/docs/guide/new-name');
});

test('feed.xml lists the blog posts', async (t) => {
    const outDir = await mkdtemp(join(tmpdir(), 'ff-unit-'));

    t.after(() => rm(outDir, {
        recursive: true,
        force: true
    }));

    const site = {
        ...siteConfig,
        outDir
    };

    await generateRss(site, await readPages(site));

    const xml = await readFile(join(outDir, 'feed.xml'), 'utf8');
    // Items only: `lastBuildDate` changes at every run.
    const items = xml.match(/<item>[\s\S]*?<\/item>/g).map(item => item.replace(/\n\s*/g, ''));

    assert.deepEqual(items, [
        '<item>'
        + '<title><![CDATA[First post]]></title>'
        + '<link>https://example.com/docs/blog/first-post.html</link>'
        + '<guid isPermaLink="false">https://example.com/docs/blog/first-post.html</guid>'
        + '<pubDate>Sat, 14 Mar 2026 00:00:00 GMT</pubDate>'
        + '<description><![CDATA[The first post.]]></description>'
        + '<author>jane@example.com (Jane Doe)</author>'
        + '<category>release</category>'
        + '<category>theme</category>'
        + '</item>'
    ]);
});
