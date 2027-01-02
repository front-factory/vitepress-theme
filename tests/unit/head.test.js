import assert from 'node:assert/strict';
import { join } from 'node:path';
import { before, test } from 'node:test';

import { ffTransformHead } from '../../config.js';
import { loadSite } from './site.js';

const font = join(import.meta.dirname, '..', '..', 'playground', '.vitepress', 'fonts', 'JetBrainsMono-Regular.ttf');

const textTags = [
    'og:title',
    'og:description'
];

const imageTags = [
    'og:image',
    'og:image:width',
    'og:image:height',
    'twitter:card'
];

let siteConfig;

before(async () => {
    const config = await loadSite();

    siteConfig = {
        ...config,
        site: {
            ...config.site,
            themeConfig: {
                ff: {
                    og: {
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
    };
});

/** Names of the tags added for a page, with a context shaped as VitePress gives it. */
function tagsOf(filePath, relativePath) {
    const head = ffTransformHead({
        siteData: siteConfig.site,
        siteConfig,
        page: relativePath,
        pageData: {
            filePath,
            relativePath,
            frontmatter: {}
        }
    });

    return head.map(([
        ,
        attrs
    ]) => attrs.property ?? attrs.name);
}

test('a dynamic route has the text tags but no image tags', () => {
    assert.deepEqual(tagsOf('items/[id].md', 'items/one.md'), textTags);
});

for (const [
    filePath,
    relativePath
] of [
        [
            'guide/page.md',
            'guide/page.md'
        ],
        [
            'guide/old-name.md',
            'guide/new-name.md'
        ]
    ]) {
    test(`${relativePath} has the text and image tags`, () => {
        assert.deepEqual(tagsOf(filePath, relativePath), [
            ...textTags,
            ...imageTags
        ]);
    });
}
