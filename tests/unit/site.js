import {
    mkdir,
    mkdtemp,
    rm,
    writeFile
} from 'node:fs/promises';

import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { resolveConfig } from 'vitepress';

const root = join(import.meta.dirname, '..', 'fixtures', 'site');

/**
 * The resolved config of the fixture site. `resolveConfig` also sets the `VITEPRESS_CONFIG` global
 * that `createContentLoader` needs.
 */
export function loadSite() {
    return resolveConfig(root);
}

/** A temporary directory, removed when the test ends. */
export async function tempDir(t) {
    const dir = await mkdtemp(join(tmpdir(), 'ff-unit-'));

    t.after(() => rm(dir, {
        recursive: true,
        force: true
    }));

    return dir;
}

/** A copy of the fixture whose only page is a temporary one, so the other tests do not see it. */
export async function onePageSite(t, page, source) {
    const dir = await tempDir(t);

    await mkdir(dirname(join(dir, page)), {
        recursive: true
    });

    await writeFile(join(dir, page), source);

    return {
        ...await loadSite(),
        srcDir: dir,
        outDir: dir,
        pages: [
            page
        ]
    };
}
