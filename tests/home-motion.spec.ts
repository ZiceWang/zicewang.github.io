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
	const arrowOffset = () => coil.evaluate(element => parseFloat(getComputedStyle(element).strokeDashoffset) / (element as unknown as SVGPathElement).getTotalLength());
	await expect.poll(arrowOffset).toBeCloseTo(1, 5);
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

test('CV arrow fits the space below its link across screen sizes', async ({ page }, info) => {
	test.skip(info.project.name !== 'desktop');
	for (const viewport of [
		{ width: 1920, height: 720 },
		{ width: 1440, height: 600 },
		{ width: 1280, height: 720 },
		{ width: 1024, height: 768 },
		{ width: 768, height: 1024 },
		{ width: 2560, height: 1080 },
	]) {
		await page.setViewportSize(viewport);
		await page.goto(`/?arrow-size=${viewport.width}x${viewport.height}#about`);
		await expect(page.locator('body')).toBeVisible();
		const about = page.locator('#about');
		await expect(about).toHaveAttribute('data-pinned');
		const seek = async (phase: number) => about.evaluate((element, phase) => {
			const style = getComputedStyle(element);
			window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - parseFloat(style.getPropertyValue('--scene-top')) + phase * parseFloat(style.getPropertyValue('--about-step')), behavior: 'instant' });
		}, phase);
		const coil = about.locator('.arrow-coil');
		const offset = () => coil.evaluate(element => parseFloat(getComputedStyle(element).strokeDashoffset) / (element as unknown as SVGPathElement).getTotalLength());
		await seek(3.18);
		await expect.poll(offset).toBeGreaterThan(0);
		await expect.poll(offset).toBeLessThan(.1);
		for (const tip of await about.locator('.arrow-tip').all()) await expect(tip).toHaveCSS('visibility', 'hidden');
		const partial = await offset();
		await page.waitForTimeout(100);
		expect(await offset()).toBe(partial);
		await seek(3.25);
		await expect.poll(offset).toBe(0);
		for (const tip of await about.locator('.arrow-tip').all()) await expect(tip).toHaveCSS('visibility', 'visible');
		const joins = await about.locator('.cv-arrow').evaluate(element => {
			const coil = element.querySelector<SVGPathElement>('.arrow-coil')!;
			const end = coil.getPointAtLength(coil.getTotalLength());
			return [...element.querySelectorAll<SVGPathElement>('.arrow-tip')].map(tip => {
				const start = tip.getPointAtLength(0);
				return Math.hypot(end.x - start.x, end.y - start.y);
			});
		});
		for (const distance of joins) expect(distance).toBeLessThan(.01);
		await seek(3.35);
		await expect.poll(() => about.evaluate(element => Number((element as HTMLElement).style.getPropertyValue('--cv-arrow-ink')))).toBe(1);
		await expect(about.locator('.cv-arrow')).toBeInViewport({ ratio: .99 });
		const geometry = await about.evaluate(element => {
			const pin = element.querySelector<HTMLElement>('.scene-pin')!;
			const svg = element.querySelector<SVGSVGElement>('.cv-arrow')!;
			const arrow = svg.getBoundingClientRect();
			const link = element.querySelector('.cv-link-wrap a')!.getBoundingClientRect();
			const rail = element.querySelector('.section-rail')!.getBoundingClientRect();
			const tip = new DOMPoint(107, 11).matrixTransform(svg.getScreenCTM()!);
			const stroke = getComputedStyle(svg.querySelector('path')!);
			return { arrow: arrow.toJSON(), link: link.toJSON(), rail: rail.toJSON(), tip: {x:tip.x,y:tip.y}, bottom: pin.getBoundingClientRect().bottom - parseFloat(getComputedStyle(pin).paddingBottom), pinHeight: pin.clientHeight, scrollHeight: pin.scrollHeight, vectorEffect: stroke.vectorEffect, strokePixels: parseFloat(stroke.strokeWidth) * arrow.width / 340 };
		});
		expect(geometry.arrow.bottom).toBeLessThanOrEqual(geometry.bottom + 1);
		expect(geometry.arrow.left).toBeGreaterThanOrEqual(geometry.rail.left - 1);
		expect(geometry.arrow.right).toBeLessThanOrEqual(geometry.rail.right + 1);
		expect(geometry.arrow.width / geometry.arrow.height).toBeCloseTo(340 / 230, 2);
		expect(geometry.tip.x).toBeGreaterThanOrEqual(geometry.link.left);
		expect(geometry.tip.x).toBeLessThanOrEqual(geometry.link.right);
		expect(geometry.tip.y - geometry.link.bottom).toBeGreaterThan(0);
		expect(geometry.tip.y - geometry.link.bottom).toBeLessThan(35);
		expect(geometry.scrollHeight).toBeLessThanOrEqual(geometry.pinHeight + 1);
		expect(geometry.vectorEffect).toBe('none');
		expect(geometry.strokePixels).toBeCloseTo(1.8, 2);
	}
	await page.setViewportSize({ width: 844, height: 390 });
	await expect(page.locator('#about')).not.toHaveAttribute('data-pinned');
	await expect(page.locator('.cv-arrow')).toBeHidden();
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(page.locator('.cv-arrow')).toBeHidden();
});
