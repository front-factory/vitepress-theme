// @ts-expect-error No @types/node in the project.
import { rm } from 'node:fs/promises';
// @ts-expect-error No @types/node in the project.
import { tmpdir } from 'node:os';
import { expect, test } from '@playwright/test';
import { createServer } from 'vitepress';

// @ts-expect-error No @types/node in the project.
const root = `${import.meta.dirname}/fixtures/theme`;

test('in dev, html carries the accent preset of the current locale', async ({ page }, testInfo) => {
    // One server is enough: the attribute depends on neither the scheme nor the viewport.
    test.skip(testInfo.project.name !== 'desktop-light');

    const server = await createServer(root, {
        port: 0
    });

    try {
        await server.listen();

        const address = server.httpServer!.address() as {
            port: number;
        };

        await page.goto(`http://localhost:${address.port}/`);

        const html = page.locator('html');

        await expect(html).toHaveAttribute('data-ff-preset', 'violet');

        // A client-side navigation to a locale without preset removes it.
        await page.getByRole('link', {
            name: 'French'
        }).click();

        await expect(page.getByRole('heading', {
            level: 1
        })).toHaveText('Seulement un nom');

        await expect(html).not.toHaveAttribute('data-ff-preset');
    } finally {
        await server.close();

        await rm(`${tmpdir()}/ff-theme-fixture-cache`, {
            recursive: true,
            force: true
        });
    }
});
