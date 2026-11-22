import { expect, test } from '@playwright/test';

const sections = [
	['intro', 'Home'],
	['about', 'About'],
	['works', 'Works'],
	['writing', 'Writing'],
	['contact', 'Contact'],
] as const;

test('home scrolls naturally and keeps navigation visible across viewport sizes', async ({
	page,
}) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await expect(page.locator('.brand-title')).toBeVisible();
	await expect(page.locator('.site-header h2 a')).toHaveText('Reyless');
	await expect(page.locator('.hero')).not.toContainText('Personal blog / experiments');
	await expect(page.locator('main.home > section[data-home-section]')).toHaveCount(5);
	expect(
		await page
			.locator('main.home > section')
			.evaluateAll((elements) => elements.map((element) => element.id)),
	).toEqual(sections.map(([id]) => id));
	const current = page.locator('.home-links a[aria-current="location"]');
	const sizes = [
		[320, 568],
		[390, 844],
		[768, 1024],
		[1024, 768],
		[1440, 900],
		[1920, 1080],
		[2560, 1440],
		[844, 390],
		[320, 320],
	];

	for (const [width, height] of sizes) {
		await test.step(`${width} × ${height}`, async () => {
			await page.setViewportSize({ width, height });
			const homeBounds = await page.locator('main.home').boundingBox();
			expect(homeBounds!.x).toBeCloseTo(0, 0);
			expect(homeBounds!.width).toBeCloseTo(width, 0);
			if (width >= 1024) {
				for (const id of ['writing', 'contact']) {
					const bounds = await page.locator('#' + id).boundingBox();
					const title = await page.locator('#' + id + ' .section-rail').boundingBox();
					const content = await page.locator('#' + id + ' .section-content').boundingBox();
					expect(title!.x).toBeCloseTo(bounds!.x, 0);
					expect(title!.width).toBeCloseTo(bounds!.width, 0);
					expect(content!.x).toBeCloseTo(bounds!.x, 0);
					expect(content!.width).toBeCloseTo(bounds!.width, 0);
					expect(content!.y).toBeGreaterThanOrEqual(title!.y + title!.height);
				}
				const title = await page.locator('#works-papers .paper-heading').boundingBox();
				const reading = await page.locator('#works-papers .project-window').boundingBox();
				expect(title!.x).toBeGreaterThan(reading!.x + reading!.width);
				const contactTitle = await page.locator('#contact-title').boundingBox();
				expect(contactTitle!.width).toBeGreaterThan(width * .7);

			}
			await page.evaluate(() => window.scrollTo(0, 0));
			await expect(current).toHaveText('Home');
			await expect(page.locator('.brand-title')).toBeInViewport();
			await expect(page.locator('.site-header')).toBeHidden();
			await page.evaluate(() => window.scrollTo({ top: 80, behavior: 'instant' }));
			await expect(page.locator('.site-header')).toBeVisible();
			for (const [id, label] of sections) {
				const link = page.locator(`.home-links a[href="/#${id}"]`);
				await expect(link).toHaveText(label);
				await expect(link).toBeInViewport({ ratio: 0.99 });
			}
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
			).toBe(true);
			expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)).toBe(
				true,
			);
			expect(await page.evaluate(() => getComputedStyle(document.body).overflowY)).not.toBe(
				'hidden',
			);

			// Native scrolling must update the active link in both directions.
			for (const [id, label] of [...sections.slice(1), ...sections.slice(0, -1).reverse()]) {
				await page.locator(`#${id}`).evaluate((element) => element.scrollIntoView());
				await expect(current).toHaveText(label);
				if (id === 'intro') {
					await expect(page.locator('.site-header')).toBeHidden();
				} else {
					await expect(page.locator('.site-header')).toBeVisible();
					await expect(page.locator('[data-theme-toggle]')).toBeInViewport({ ratio: 0.99 });
				}
			}
		});
	}

	await page.mouse.move(180, 220);
	await page.mouse.wheel(0, 100000);
	await expect(current).toHaveText('Contact');
	await expect(page.locator('#contact')).toBeInViewport();
	await page.mouse.wheel(0, -100000);
	await expect(current).toHaveText('Home');
	expect(errors).toEqual([]);
});

test('Contact is the final screen with its footer inside the viewport', async ({ page }) => {
	for (const viewport of [{width:1280,height:720}, {width:1440,height:1000}, {width:390,height:844}]) {
		await page.setViewportSize(viewport);
		await page.goto('/#contact');
		await page.reload();
		const contact = page.locator('#contact');
		await expect(page.locator('body')).toBeVisible();
		await expect(contact).not.toHaveAttribute('data-pinned');
		await expect(page.locator('footer')).toHaveCount(1);
		await expect(contact.locator('footer')).toBeInViewport({ratio:.99});
		await expect(contact.locator('.contact-links')).toBeInViewport({ratio:.99});
		await expect(page.locator('#contact-title')).toBeInViewport({ratio:.99});
		const ending = await page.evaluate(() => {
			const contact = document.querySelector('#contact')!.getBoundingClientRect();
			return { bottom: contact.bottom, height: innerHeight, remaining: document.documentElement.scrollHeight - innerHeight - scrollY };
		});
		expect(Math.abs(ending.remaining)).toBeLessThan(2);
		expect(Math.abs(ending.bottom - ending.height)).toBeLessThan(2);
		await page.mouse.wheel(0, 1000);
		await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThan(2);
	}
});

test('home anchors support direct links, hash history, and article navigation', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#interests');
	const current = page.locator('.home-links a[aria-current="location"]');
	await expect(current).toHaveText('About');
	await expect(page.locator('#interests')).toBeInViewport();
	await expect(page.locator('#about .interest-row')).toHaveCount(2);
	await expect(page.locator('#about')).toContainText('large language models');
	await expect(page.locator('#about')).toContainText('hobbyist technical artist');
	await expect(page.locator('#about h3')).toHaveCount(2);
	await expect(page.locator('.home-links a[href="/#interests"]')).toHaveCount(0);
	await page.locator('.home-links a[href="/#about"]').click();
	await expect(current).toHaveText('About');
	await expect(page.locator('#about')).toBeInViewport();

	for (const [id, label] of [
		['writing', 'Writing'],
		['contact', 'Contact'],
	] as const) {
		await page.locator(`.home-links a[href="/#${id}"]`).click();
		await expect(page).toHaveURL(new RegExp(`/#${id}$`));
		await expect(current).toHaveText(label);
		await expect(page.locator(`#${id}`)).toBeInViewport();
	}
	await page.goBack();
	await expect(page).toHaveURL(/\/#writing$/);
	await expect(current).toHaveText('Writing');
	await page.goBack();
	await expect(page).toHaveURL(/\/#about$/);
	await expect(current).toHaveText('About');
	await page.goForward();
	await expect(page).toHaveURL(/\/#writing$/);
	await expect(current).toHaveText('Writing');

	await page.locator('#writing a[href="/blog/style-lab/"]').click();
	await expect(page).toHaveURL(/\/blog\/style-lab\/$/);
	await expect(page.locator('.prose h1')).toContainText('Style Lab');
	await page.goBack();
	await expect(page).toHaveURL(/\/#writing$/);
	await expect(current).toHaveText('Writing');
	await expect(page.locator('.archive-link')).toHaveAttribute('href', '/blog/');
});

test('home content and section links remain usable without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 },
		reducedMotion: 'reduce',
	});
	try {
		const page = await context.newPage();
		await page.goto('http://127.0.0.1:4322/');
		await expect(page.locator('.brand-title')).toBeVisible();
		for (const [id] of sections) {
			await expect(page.locator(`main.home #${id}`)).toBeVisible();
			await expect(page.locator(`.home-links a[href="/#${id}"]`)).toBeVisible();
		}
		await page.locator('.home-links a[href="/#writing"]').click();
		await expect(page).toHaveURL(/\/#writing$/);
		await expect(page.locator('#writing')).toBeInViewport();
		await page.locator('#writing a[href="/blog/style-lab/"]').click();
		await expect(page.locator('.prose h1')).toContainText('Style Lab');
	} finally {
		await context.close();
	}
});

test('Works keeps its category order, links to the paper, and participates in anchor history', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#works');
	const current = page.locator('.home-links a[aria-current="location"]');
	await expect(current).toHaveText('Works');
	await expect(page.locator('main.home > section#works[data-home-section]')).toBeInViewport();
	expect(
		await page
			.locator('.home-links a')
			.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
	).toEqual(sections.map(([id]) => `/#${id}`));
	expect(
		await page
			.locator('#works-papers, #works-art, #works-music, #works-games')
			.evaluateAll((categories) => categories.map((category) => category.id)),
	).toEqual(['works-papers', 'works-art', 'works-music', 'works-games']);
	for (const [id, label] of [
		['works-papers', 'Papers'],
		['works-art', 'Small experiments'],
		['works-music', 'Ashlen'],
		['works-games', 'CTCT'],
	] as const) {
		await expect(page.locator(`#works #${id}`)).toContainText(label);
	}
	const paper = page.locator(
		'#works a[href="https://neurips.cc/virtual/2026/loc/sydney/poster/156006"]',
	);
	await expect(paper).toBeVisible();
	await expect(paper).toHaveText(/\S/);
	await page.locator('.home-links a[href="/#writing"]').click();
	await expect(page).toHaveURL(/\/#writing$/);
	await expect(current).toHaveText('Writing');
	await page.goBack();
	await expect(page).toHaveURL(/\/#works$/);
	await expect(current).toHaveText('Works');
});
