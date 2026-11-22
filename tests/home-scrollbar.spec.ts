import { expect, test } from '@playwright/test';

test('home scrollbar supports keyboard control, follows native scroll, and cleans up on navigation', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const rail = page.getByRole('scrollbar', { name: 'Page scroll' });
	const active = page.locator('.home-links a[aria-current="location"]');
	await expect(rail).toBeVisible();
	await expect(rail).toHaveAttribute('aria-controls', 'home-page');
	await expect(page.locator('html')).toHaveAttribute('data-custom-scroll', '');
	const scrollPosition = () => page.evaluate(() => window.scrollY);
	const scrollMaximum = () =>
		page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
	const expectSynced = async () => {
		await expect
			.poll(async () => {
				const now = Number(await rail.getAttribute('aria-valuenow'));
				return Math.abs(now - Math.round(await scrollPosition()));
			})
			.toBeLessThanOrEqual(1);
		await expect
			.poll(async () => {
				const maximum = Number(await rail.getAttribute('aria-valuemax'));
				return Math.abs(maximum - Math.round(await scrollMaximum()));
			})
			.toBeLessThanOrEqual(1);
	};

	await rail.focus();
	await rail.press('End');
	await expect
		.poll(async () => Math.abs((await scrollPosition()) - (await scrollMaximum())))
		.toBeLessThan(2);
	await expect(active).toHaveText('Contact');
	await expect(rail).toHaveAttribute('aria-valuetext', '100%');
	await expectSynced();
	await rail.press('Home');
	await expect.poll(scrollPosition).toBe(0);
	await expect(active).toHaveText('Home');
	await expect(rail).toHaveAttribute('aria-valuetext', '0%');
	await rail.press('ArrowDown');
	await expect.poll(scrollPosition).toBe(48);
	await rail.press('ArrowUp');
	await expect.poll(scrollPosition).toBe(0);
	await rail.press('PageDown');
	await expect.poll(scrollPosition).toBeGreaterThan(100);
	await rail.press('PageUp');
	await expect.poll(scrollPosition).toBe(0);

	// Scrolling the document directly must move the drawn thumb and its ARIA value.
	await page.evaluate(() => {
		const maximum = document.documentElement.scrollHeight - innerHeight;
		window.scrollTo({ top: maximum / 2, behavior: 'instant' });
	});
	await expectSynced();
	await expect
		.poll(() =>
			rail.evaluate((element) => {
				const track = element.getBoundingClientRect();
				const thumb = element.querySelector('.scroll-thumb')!.getBoundingClientRect();
				return Math.abs((thumb.top - track.top) / (track.height - thumb.height) - 0.5);
			}),
		)
		.toBeLessThan(0.01);

	await page.locator('.archive-link').click();
	await expect(page).toHaveURL(/\/blog\/$/);
	await expect(page.locator('.scroll-rail')).toHaveCount(0);
	await expect(page.locator('html')).not.toHaveAttribute('data-custom-scroll');
	await page.locator('.site-header h2 a[href="/"]').click();
	await expect(rail).toHaveCount(1);
	await expect(rail).toBeVisible();
	await expect(page.locator('html')).toHaveAttribute('data-custom-scroll', '');
});

test('home scrollbar track clicks and captured thumb dragging move the document and navigation', async ({
	page,
}, info) => {
	test.skip(info.project.name !== 'desktop');
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const rail = page.getByRole('scrollbar', { name: 'Page scroll' });
	const active = page.locator('.home-links a[aria-current="location"]');
	await expect(rail).toBeVisible();
	const box = (await rail.boundingBox())!;
	await rail.click({ position: { x: box.width / 2, y: box.height - 1 } });
	await expect(active).toHaveText('Contact');
	await expect(rail).toHaveAttribute('aria-valuetext', '100%');
	await expect
		.poll(() =>
			page.evaluate(() => {
				const maximum = document.documentElement.scrollHeight - innerHeight;
				return Math.abs(window.scrollY - maximum);
			}),
		)
		.toBeLessThan(2);

	const thumb = (await rail.locator('.scroll-thumb').boundingBox())!;
	expect(thumb.height).toBeGreaterThanOrEqual(28);
	await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
	await page.mouse.down();
	await expect(rail).toHaveClass(/dragging/);
	// Capture keeps the drag working after the pointer leaves the narrow rail.
	await page.mouse.move(box.x - 80, box.y, { steps: 8 });
	await page.mouse.up();
	await expect(rail).not.toHaveClass(/dragging/);
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
	await expect(active).toHaveText('Home');
	await expect(rail).toHaveAttribute('aria-valuenow', '0');
});
