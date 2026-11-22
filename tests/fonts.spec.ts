import { expect, test } from '@playwright/test';

test('initial content waits for fonts and navigation stays visible afterwards', async ({
	page,
}) => {
	let releaseFonts!: () => void;
	const fontsReleased = new Promise<void>((resolve) => {
		releaseFonts = resolve;
	});
	const requests = new Set<string>();
	await page.route(/\.(woff2?|ttf)$/, async (route) => {
		if (/atkinson|outfit/.test(route.request().url())) requests.add(route.request().url());
		await fontsReleased;
		await route.continue();
	});
	await page.goto('/', { waitUntil: 'domcontentloaded' });
	await expect.poll(() => requests.size).toBe(4);
	await expect(page.locator('main.home #writing')).toBeAttached();
	await expect(page.locator('body')).toBeHidden();
	// Stay hidden even beyond the browser's usual font block period.
	await page.waitForTimeout(3200);
	await expect(page.locator('body')).toBeHidden();
	releaseFonts();
	await expect(page.locator('.brand-title')).toBeVisible();
	expect(
		await page.evaluate(
			() =>
				document.fonts.check('400 1em Atkinson') &&
				document.fonts.check('700 1em Atkinson') &&
				document.fonts.check('700 1em Outfit', 'Zice Wang') &&
				document.fonts.check('300 1em Outfit', 'Zice Wang'),
		),
	).toBe(true);
	await expect(page.locator('.brand-title')).toHaveCSS('font-weight', '300');
	await page.locator('.archive-link').click();
	await expect(page.locator('.site-header')).toBeVisible();
	await expect(page.locator('html')).not.toHaveAttribute('data-fonts-loading');
});

test('failed fonts still reveal readable content', async ({ page }) => {
	await page.route(/\.(woff2?|ttf)$/, (route) => route.abort());
	await page.goto('/blog/', { waitUntil: 'domcontentloaded' });
	await expect(page.locator('body')).toBeVisible();
	await expect(page.locator('h1')).toBeVisible();
	await expect(page.locator('html')).not.toHaveAttribute('data-fonts-loading');
});
