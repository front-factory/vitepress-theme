import {
    mkdir,
    readFile,
    writeFile
} from 'node:fs/promises';

import {
    dirname,
    join,
    resolve
} from 'node:path';

import {
    isOptedOut,
    ogOptions,
    ogPath
} from './pages.js';

const WIDTH = 1200;
const HEIGHT = 630;

// The default theme's light palette, so a card looks like the site it advertises. node/ cannot
// read Sass: the values are repeated here, and a test keeps them equal to src/styles/_tokens.scss.
const palette = {
    paper: '#f3f1ec',
    ink: '#1b1a18',
    muted: '#4f4b45',
    rule: '#e2dfd8',
    accent: '#1b6f75'
};

/** The light accent of each `ff.preset`. */
const presetAccents = {
    emerald: '#0f7a55',
    crimson: '#b4233c',
    violet: '#6d3fd1',
    amber: '#a35200'
};

/** @param {string} [preset] `themeConfig.ff.preset` */
export function ogColors(preset) {
    return {
        ...palette,
        ...Object.hasOwn(presetAccents, preset) && {
            accent: presetAccents[preset]
        }
    };
}

/** Satori element, as a plain object: no JSX, no build step. */
const el = (type, style, children) => ({
    type,
    props: {
        style,
        children
    }
});

function card({ siteTitle, title, description, family, colors }) {
    const { paper, ink, muted, rule, accent } = colors;

    const mono = {
        fontFamily: family,
        textTransform: 'uppercase',
        letterSpacing: 4,
        fontSize: 24,
        color: muted
    };

    return el('div', {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: WIDTH,
        height: HEIGHT,
        boxSizing: 'border-box',
        padding: 72,
        background: paper,
        fontFamily: family
    }, [
        el('div', {
            display: 'flex',
            alignItems: 'center',
            gap: 16
        }, [
            el('div', {
                width: 18,
                height: 18,
                background: accent
            }),
            el('div', mono, siteTitle)
        ]),
        el('div', {
            display: 'flex',
            flexDirection: 'column',
            gap: 28
        }, [
            el('div', {
                fontSize: title.length > 48 ? 60 : 76,
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: -2,
                color: ink
            }, title),
            ...description
                ? [
                    el('div', {
                        fontSize: 32,
                        lineHeight: 1.4,
                        color: muted
                    }, description.length > 140 ? `${description.slice(0, 137)}...` : description)
                ]
                : []
        ]),
        el('div', {
            display: 'flex',
            width: '100%',
            height: 3,
            flexShrink: 0
        }, [
            el('div', {
                width: 160,
                height: 3,
                flexShrink: 0,
                backgroundColor: accent
            }),
            el('div', {
                flexGrow: 1,
                height: 3,
                backgroundColor: rule
            })
        ])
    ]);
}

/**
 * Renders one PNG per page into `outDir/og/`. `satori` and `@resvg/resvg-js` are optional peer
 * dependencies, loaded only here. Pages are drawn one after the other: each render is CPU-bound,
 * so parallelism would only add memory.
 *
 * @param {import('vitepress').SiteConfig} siteConfig
 * @param {Awaited<ReturnType<typeof import('./pages.js').readPages>>} allPages Pages read once by the caller.
 */
export async function generateOg(siteConfig, allPages) {
    const { fonts } = ogOptions(siteConfig);

    let satori;
    let Resvg;

    try {
        [
            { default: satori },
            { Resvg }
        ] = await Promise.all([
            import('satori'),
            import('@resvg/resvg-js')
        ]);
    } catch {
        throw new Error('[vitepress-theme] `ff.og` needs `satori` and `@resvg/resvg-js`: run `npm install satori @resvg/resvg-js`.');
    }

    const loaded = await Promise.all(fonts.map(async ({ name, path, weight, style }) => ({
        name,
        data: await readFile(resolve(siteConfig.root ?? process.cwd(), path)),
        weight,
        style
    })));

    const { site } = siteConfig;
    const dir = join(siteConfig.outDir, 'og');
    const colors = ogColors(site.themeConfig.ff.preset);

    for (const { page, data, title, description } of allPages) {
        if (isOptedOut(data, 'og')) {
            continue;
        }

        const svg = await satori(card({
            siteTitle: site.title,
            title,
            description: description || site.description,
            family: loaded[0].name,
            colors
        }), {
            width: WIDTH,
            height: HEIGHT,
            fonts: loaded
        });

        const file = join(dir, `${ogPath(siteConfig.rewrites?.map?.[page] ?? page)}.png`);

        await mkdir(dirname(file), {
            recursive: true
        });

        await writeFile(file, new Resvg(svg).render().asPng());
    }
}
