import {
    defineConfig,
    globalIgnores
} from 'eslint/config';

import frontFactory from '@front-factory/eslint-config';

export default defineConfig([
    globalIgnores([
        'types/**',
        'playground/.vitepress/cache/**',
        'playground/.vitepress/dist/**'
    ]),
    {
        extends: [
            frontFactory()
        ]
    },
    {
        // Api/Card/Kbd/Steps are the theme's public markdown components — registered and
        // consumed under these exact short names (`<Kbd>`, `<Steps>`...). Renaming them to
        // satisfy these rules would break every site's markdown.
        files: [
            'src/content/**/*.vue'
        ],
        rules: {
            'vue/multi-word-component-names': 'off',
            'vue/no-reserved-component-names': 'off'
        }
    },
    {
        // v-html here renders strings from themeConfig.ff (banner/hero/feature/footer/card
        // text), authored by the site owner in their own VitePress config — not third-party or
        // end-user input. Sanitizing would be misdirected; the trust boundary is the config file.
        files: [
            '**/*.vue'
        ],
        rules: {
            'vue/no-v-html': 'off'
        }
    }
]);
