// Small site the unit tests of `node/` run against. It is resolved, never built.
export default {
    title: 'Fixture',
    description: 'Fixture site',
    base: '/docs/',
    sitemap: {
        hostname: 'https://example.com'
    },
    rewrites: {
        'guide/old-name.md': 'guide/new-name.md'
    },
    locales: {
        root: {
            label: 'English',
            lang: 'en-US'
        },
        fr: {
            label: 'Français',
            lang: 'fr-FR',
            title: 'Fixture FR'
        }
    },
    themeConfig: {
        ff: {
            blog: {
                rss: true,
                authors: {
                    jane: {
                        name: 'Jane Doe',
                        email: 'jane@example.com'
                    }
                }
            }
        }
    }
};
