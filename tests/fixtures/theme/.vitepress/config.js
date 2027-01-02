// Smallest site that renders with the theme: the unit tests read its built HTML, `dev.spec.ts` serves
// it in dev. Only the root locale declares an accent preset, `fr` is there to leave it.
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import baseConfig from '../../../../config.js';

export default {
    extends: baseConfig,
    title: 'Fixture',
    // The dev server cache stays out of the repository, `dev.spec.ts` removes it.
    cacheDir: join(tmpdir(), 'ff-theme-fixture-cache'),
    locales: {
        root: {
            label: 'English',
            lang: 'en-US',
            themeConfig: {
                ff: {
                    preset: 'violet'
                }
            }
        },
        fr: {
            label: 'Français',
            lang: 'fr-FR'
        }
    }
};
