import { expect, test } from '@playwright/test';

test('small-screen content reveals follow scroll consistently in both directions', async ({
	page,
}, info) => {
	test.skip(info.project.name !== 'mobile');
	await page.goto('/#about');
	await expect(page.locator('body')).toBeVisible();
	const paragraph = page.locator('.about-copy');
	await paragraph.evaluate((element) => {
		const transform = getComputedStyle(element).transform;
		const dy = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
		const top = element.getBoundingClientRect().top + scrollY - dy;
		window.scrollTo({ top: top - innerHeight * 0.75, behavior: 'instant' });
	});
	const opacity = () => paragraph.evaluate((element) => Number(getComputedStyle(element).opacity));
	await expect.poll(opacity).toBeGreaterThan(0.05);
	await expect.poll(opacity).toBeLessThan(0.5);
	const early = await opacity();
	const originalY = await page.evaluate(() => scrollY);
	await page.evaluate(() => window.scrollBy({ top: 200, behavior: 'instant' }));
	await expect.poll(opacity).toBeGreaterThan(early + 0.3);
	await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), originalY);
	await expect.poll(opacity).toBeCloseTo(early, 2);
});

test('scene drawing follows scroll, pauses with it, and reverses', async ({ page }, info) => {
	test.skip(info.project.name !== 'desktop');
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto('/');
	await expect(page.locator('.brand-title')).toBeVisible();
	const scene = page.locator('#intro');
	await expect(scene).toHaveAttribute('data-pinned');
	const scrollToProgress = async (progress: number) => {
		await scene.evaluate((element, progress) => {
			const style = getComputedStyle(element);
			const top = element.getBoundingClientRect().top + scrollY;
			const distance = parseFloat(style.getPropertyValue('--scene-distance'));
			const header = parseFloat(style.getPropertyValue('--scene-top'));
			window.scrollTo({ top: top - header + distance * progress, behavior: 'instant' });
		}, progress);
	};
	const ink = () =>
		page
			.locator('.brand-title')
			.evaluate((element) => parseFloat((element as HTMLElement).style.getPropertyValue('--ink')));
	await scrollToProgress(0.18);
	await expect.poll(ink).toBeGreaterThan(0.3);
	const early = await ink();
	await page.waitForTimeout(250);
	expect(await ink()).toBe(early);
	await scrollToProgress(0.6);
	await expect.poll(ink).toBe(1);
	await scrollToProgress(0.18);
	await expect.poll(ink).toBeLessThan(0.5);
	expect(await ink()).toBeCloseTo(early, 2);
	const pinTop = await scene
		.locator('.scene-pin')
		.evaluate((element) => element.getBoundingClientRect().top);
	const headerBottom = await page
		.locator('.site-header')
		.evaluate((element) => element.getBoundingClientRect().bottom);
	expect(pinTop).toBeCloseTo(headerBottom, 0);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(scene).not.toHaveAttribute('data-pinned');
	await expect(scene).not.toHaveAttribute('data-scroll-scene');
	await expect(page.locator('.hero-description')).toHaveCSS('opacity', '1');
});

test('direct chapter links reveal their content with scroll effects enabled', async ({
	page,
}, info) => {
	test.skip(info.project.name !== 'desktop');
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto('/#interests');
	await expect(page.locator('.home-links a[aria-current="location"]')).toHaveText('About');
	await expect(page.locator('#interests')).toHaveCSS('opacity', '1');
	await expect(page.locator('#interests')).not.toHaveAttribute('inert');
	await page.goto('/#writing');
	await expect(page.locator('.brand-title')).toBeVisible();
	await expect(page.locator('.home-links a[aria-current="location"]')).toHaveText('Writing');
	await expect
		.poll(() =>
			page
				.locator('.post-row')
				.first()
				.evaluate((element) =>
					parseFloat((element as HTMLElement).style.getPropertyValue('--ink')),
				),
		)
		.toBe(1);
	await expect(page.locator('.post-row a').first()).toBeInViewport();
});


test('About keeps its title fixed while the right column changes with scroll', async ({ page }, info) => {
	test.skip(info.project.name !== 'desktop');
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto('/#about');
	await expect(page.locator('body')).toBeVisible();
	const about = page.locator('#about');
	const panels = about.locator('[data-about-panel]');
	await expect(about).toHaveAttribute('data-pinned');
	await expect(panels.nth(0)).not.toHaveAttribute('inert');
	const title = await about.locator('.section-rail').boundingBox();
	const scrollToPhase = async (phase: number) => {
		await about.evaluate((element, phase) => {
			const style = getComputedStyle(element);
			window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - parseFloat(style.getPropertyValue('--scene-top')) + phase * parseFloat(style.getPropertyValue('--about-step')), behavior: 'instant' });
		}, phase);
	};
	const opacity = () => panels.nth(1).evaluate(element => Number(getComputedStyle(element).opacity));
	await scrollToPhase(.95);
	await expect.poll(opacity).toBeGreaterThan(.15);
	await expect.poll(opacity).toBeLessThan(.6);
	await expect(panels.nth(0)).toHaveCSS('opacity', '0');
	const midway = await opacity();
	await page.waitForTimeout(200);
	expect(await opacity()).toBe(midway);
	await scrollToPhase(1.35);
	await expect(panels.nth(1)).toHaveCSS('opacity', '1');
	await expect(panels.nth(1)).not.toHaveAttribute('inert');
	await expect(panels.nth(0)).toHaveAttribute('inert');
	await scrollToPhase(2.35);
	await expect(panels.nth(2)).toHaveCSS('opacity', '1');
	await expect(panels.nth(2)).not.toHaveAttribute('inert');
	const coil = about.locator('.arrow-coil');
	const arrowOffset = () => coil.evaluate(element => parseFloat(getComputedStyle(element).strokeDashoffset.replace('calc(', '')));
	await expect.poll(arrowOffset).toBe(1);
	await scrollToPhase(2.95);
	await expect.poll(arrowOffset).toBeGreaterThan(.2);
	await expect.poll(arrowOffset).toBeLessThan(.8);
	const halfArrow = await arrowOffset();
	await page.waitForTimeout(200);
	expect(await arrowOffset()).toBe(halfArrow);
	await scrollToPhase(3.35);
	await expect.poll(arrowOffset).toBe(0);
	await expect(panels.nth(2)).toHaveCSS('opacity', '0');
	await expect(about.locator('.cv-link-wrap .text-link')).toBeInViewport();
	await scrollToPhase(2.95);
	await expect.poll(arrowOffset).toBeCloseTo(halfArrow, 2);
	const finalTitle = await about.locator('.section-rail').boundingBox();
	expect(finalTitle!.x).toBeCloseTo(title!.x, 0);
	expect(finalTitle!.y).toBeCloseTo(title!.y, 0);
	await expect(page.locator('.home-links [aria-current]')).toHaveText('About');
	await scrollToPhase(.95);
	await expect.poll(opacity).toBeCloseTo(midway, 2);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(about).not.toHaveAttribute('data-pinned');
	await expect(about.locator('[inert]')).toHaveCount(0);
	for (const panel of await panels.all()) await expect(panel).toHaveCSS('opacity', '1');
});
