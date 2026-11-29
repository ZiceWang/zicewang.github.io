import { expect, test } from '@playwright/test';

test('scrolling updates the hash in both directions without jumping or adding history', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/?source=scroll#intro');
	await expect(page.locator('body')).toBeVisible();
	const historyLength = await page.evaluate(() => {
		(window as any).scrollDocument = document;
		return history.length;
	});
	for (const id of ['about', 'works', 'writing', 'contact', 'writing', 'about', 'intro']) {
		const position = await page.locator('#' + id).evaluate((element) => {
			element.scrollIntoView({ behavior: 'instant' });
			return scrollY;
		});
		await expect(page).toHaveURL(new RegExp(`/\\?source=scroll#${id}$`));
		expect(await page.evaluate(() => history.length)).toBe(historyLength);
		expect(await page.evaluate(() => scrollY)).toBeCloseTo(position, 0);
		expect(await page.evaluate(() => (window as any).scrollDocument === document)).toBe(true);
	}
});

test('automatic hashes preserve click history and article return positions', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#intro');
	await expect(page.locator('body')).toBeVisible();
	await page.evaluate(() => window.scrollTo({ top: 80, behavior: 'instant' }));
	await page.locator('.home-links a[href="/#about"]').click();
	await expect(page).toHaveURL(/#about$/);
	await page
		.locator('#writing')
		.evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
	await expect(page).toHaveURL(/#writing$/);
	await page.locator('.archive-link').click();
	await expect(page).toHaveURL(/\/blog\/$/);
	await page.goBack();
	await expect(page).toHaveURL(/#writing$/);
	await expect(page.locator('.archive-link')).toBeInViewport();
	await page.goBack();
	await expect(page).toHaveURL(/#intro$/);
	await expect(page.locator('.brand-title')).toBeInViewport();
	await page.goForward();
	await expect(page).toHaveURL(/#writing$/);
});

test('clicking the original anchor after scrolling creates a usable history entry', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#about');
	await expect(page.locator('body')).toBeVisible();
	await page.evaluate(() => window.scrollTo({ top: 80, behavior: 'instant' }));
	await expect(page).toHaveURL(/#intro$/);
	const length = await page.evaluate(() => history.length);
	await page.locator('.home-links a[href="/#about"]').click();
	await expect(page).toHaveURL(/#about$/);
	expect(await page.evaluate(() => history.length)).toBe(length + 1);
	await page.goBack();
	await expect(page).toHaveURL(/#intro$/);
});

test('hash updates leave pinned animations and precise deep links in place', async ({
	page,
}, info) => {
	test.skip(info.project.name !== 'desktop');
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/#intro');
	await expect(page.locator('body')).toBeVisible();
	const position = await page.locator('#about').evaluate((element) => {
		const style = getComputedStyle(element);
		window.scrollTo({
			top:
				element.getBoundingClientRect().top +
				scrollY -
				parseFloat(style.getPropertyValue('--scene-top')) +
				2.95 * parseFloat(style.getPropertyValue('--about-step')),
			behavior: 'instant',
		});
		return scrollY;
	});
	await expect(page).toHaveURL(/#about$/);
	expect(await page.evaluate(() => scrollY)).toBeCloseTo(position, 0);
	await expect
		.poll(() =>
			page
				.locator('#about')
				.evaluate((element) =>
					Number((element as HTMLElement).style.getPropertyValue('--cv-arrow-ink')),
				),
		)
		.toBeGreaterThan(0.4);
	await page.goto('/#works-games-threshold');
	await page.reload();
	await expect(page.locator('#works-games-threshold .game-cover')).toBeInViewport({ ratio: 0.99 });
	await page.waitForTimeout(300);
	await expect(page).toHaveURL(/#works-games-threshold$/);
	await page.goto('/#interests');
	await page.reload();
	await expect(page.locator('#interests')).toHaveCSS('opacity', '1');
	await page.waitForTimeout(300);
	await expect(page).toHaveURL(/#interests$/);
});
