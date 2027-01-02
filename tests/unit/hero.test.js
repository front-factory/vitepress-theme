import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { build } from 'vitepress';

import { tempDir } from './site.js';

const root = join(import.meta.dirname, '..', 'fixtures', 'theme');
const style = join(import.meta.dirname, '..', '..', 'dist', 'style.css');

let outDir;

before(async (t) => {
    assert.ok(existsSync(style), 'dist/style.css is missing: run `npm run build:css` first');

    outDir = await tempDir(t);

    await build(root, {
        outDir
    });
});

/** The h1 elements and the hero kickers of a built page. */
async function heroOf(page) {
    const html = await readFile(join(outDir, page), 'utf8');

    return {
        headings: html.match(/<h1[\s>].*?<\/h1>/gs) ?? [],
        kickers: html.match(/<p[^>]*ff-hero-kicker[^>]*>.*?<\/p>/gs) ?? []
    };
}

test('a hero with only a name has it as its h1, without kicker', async () => {
    const { headings, kickers } = await heroOf('index.html');

    assert.equal(headings.length, 1);
    assert.match(headings[0], /class="ff-hero-title ff-display"[^>]*>Only a name</);
    assert.deepEqual(kickers, []);
});

test('a hero with name and text has the name as kicker and the text as h1', async () => {
    const { headings, kickers } = await heroOf('full.html');

    assert.equal(headings.length, 1);
    assert.match(headings[0], /class="ff-hero-title ff-display"[^>]*>Headline</);
    assert.equal(kickers.length, 1);
    assert.match(kickers[0], />Product</);
});
