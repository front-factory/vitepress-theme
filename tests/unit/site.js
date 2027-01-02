import { join } from 'node:path';
import { resolveConfig } from 'vitepress';

const root = join(import.meta.dirname, '..', 'fixtures', 'site');

/**
 * The resolved config of the fixture site. `resolveConfig` also sets the `VITEPRESS_CONFIG` global
 * that `createContentLoader` needs.
 */
export function loadSite() {
    return resolveConfig(root);
}
