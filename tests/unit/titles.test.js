import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readPages } from '../../node/pages.js';
import { onePageSite } from './site.js';

/** The title `readPages` gives to a page with this source, on a site with some settings replaced. */
async function titleOf(t, page, source, override) {
    const site = await onePageSite(t, page, source);

    const [
        read
    ] = await readPages({
        ...site,
        ...override?.(site)
    });

    return read.title;
}

test('an untitled index.md is named after its folder', async (t) => {
    assert.equal(await titleOf(t, 'guide/index.md', 'Text.\n'), 'guide');
    assert.equal(await titleOf(t, 'fr/guide/index.md', 'Text.\n'), 'guide');
});

test('an untitled locale root takes the locale title, else the site title', async (t) => {
    assert.equal(await titleOf(t, 'fr/index.md', 'Text.\n'), 'Fixture FR');

    const untitled = ({ site }) => ({
        site: {
            ...site,
            locales: {
                fr: {
                    label: 'Français'
                }
            }
        }
    });

    assert.equal(await titleOf(t, 'fr/index.md', 'Text.\n', untitled), 'Fixture');
});

test('the fallback of an index.md follows the rewritten path', async (t) => {
    const rewritten = (to, from = 'pkg/readme.md') => () => ({
        rewrites: {
            map: {
                [from]: to
            }
        }
    });

    assert.equal(await titleOf(t, 'pkg/readme.md', 'Text.\n', rewritten('index.md')), 'Fixture');
    assert.equal(await titleOf(t, 'pkg/readme.md', 'Text.\n', rewritten('fr/index.md')), 'Fixture FR');
    assert.equal(await titleOf(t, 'pkg/readme.md', 'Text.\n', rewritten('api/index.md')), 'api');
    assert.equal(await titleOf(t, 'pkg/index.md', 'Text.\n', rewritten('guide/overview.md', 'pkg/index.md')), 'overview');
});

for (const [
    name,
    source
] of [
        [
            'a ``` fence',
            '```sh\n# comment\n```\n\n# Title\n'
        ],
        [
            'a ~~~ fence',
            '~~~\n# comment\n~~~\n\n# Title\n'
        ],
        [
            'a longer, indented fence holding a shorter one',
            '   ````md\n```\n# comment\n~~~~\n   `````\n\n# Title\n'
        ]
    ]) {
    test(`a comment in ${name} is not the title`, async (t) => {
        assert.equal(await titleOf(t, 'page.md', source), 'Title');
    });
}

test('an unclosed fence runs to the end', async (t) => {
    assert.equal(await titleOf(t, 'page.md', '```\n# comment\n'), 'page');
});

test('the custom anchor of a heading is not part of the title', async (t) => {
    assert.equal(await titleOf(t, 'page.md', '# Title {#id}\n'), 'Title');
    assert.equal(await titleOf(t, 'page.md', '# The `{a}` option {#a}\r\n'), 'The `{a}` option');
});
