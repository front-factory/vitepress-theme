import {
    expect,
    test,
    type Page
} from '@playwright/test';

const guide = '/guide/getting-started';
const feedbackUrl = 'https://example.com/feedback';

test.use({
    permissions: [
        'clipboard-read',
        'clipboard-write'
    ],
    // A beacon that slipped past `page.route` would still not leave the machine.
    launchOptions: {
        args: [
            '--host-resolver-rules=MAP example.com 127.0.0.1:9'
        ]
    }
});

async function open(page: Page, path: string) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
}

function clipboard(page: Page) {
    return page.evaluate(() => navigator.clipboard.readText());
}

test('banner: dismissed, it stays hidden after a reload', async ({ page }) => {
    await open(page, '/');

    const banner = page.locator('.ff-banner');

    await expect(banner).toBeVisible();

    await banner.getByRole('button', {
        name: 'Dismiss announcement'
    }).click();

    await expect(banner).toBeHidden();

    await page.reload();
    await page.waitForLoadState('networkidle');

    await expect(banner).toBeAttached();
    await expect(banner).toBeHidden();
});

test('feedback: an answer is sent and thanked for', async ({ page }) => {
    const bodies: unknown[] = [];

    await page.route(feedbackUrl, async (route) => {
        bodies.push(route.request().postDataJSON());

        await route.fulfill({
            status: 204
        });
    });

    await open(page, guide);

    const feedback = page.locator('.ff-feedback');

    await feedback.getByRole('button', {
        name: 'Yes'
    }).click();

    await expect(feedback.locator('.ff-feedback-thanks')).toHaveText('Thanks for your feedback');
    await expect(feedback.getByRole('button')).toHaveCount(0);

    await expect.poll(() => bodies).toEqual([
        {
            page: 'guide/getting-started.md',
            value: 'yes',
            lang: 'en'
        }
    ]);
});

test('hero command: copied to the clipboard', async ({ page }) => {
    await open(page, '/');

    const panel = page.locator('.ff-hero-command-panel').filter({
        visible: true
    });

    const button = panel.locator('.ff-hero-copy');

    await button.click();

    await expect(button).toHaveClass(/\bcopied\b/);
    await expect(panel.locator('.ff-hero-copied')).toHaveText('Copied');
    expect(await clipboard(page)).toBe('npm install @frontfactory/vitepress-theme');
});

test('page actions: Markdown source copied to the clipboard', async ({ page }) => {
    await open(page, guide);

    await page.locator('.ff-doc-meta-toggle').click();

    await page.getByRole('menuitem', {
        name: 'Copy as Markdown'
    }).click();

    await expect(page.locator('.ff-doc-meta-main')).toHaveText('Copied');

    const markdown = await clipboard(page);

    // The source without its frontmatter, not the rendered text.
    expect(markdown.trimStart()).toMatch(/^# Getting started\r?\n/);
    expect(markdown).toContain('```bash');
    expect(markdown).toContain('npm install @frontfactory/vitepress-theme');
});
