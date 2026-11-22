import { expect, test } from '@playwright/test';

const snapshots = [
	'/works/study-crystals.webp',
	'/works/study-light-shadow.webp',
	'/works/study-wet-surfaces.webp',
	'/works/study-particles.webp',
	'/works/study-city-night.webp',
];

test('Works displays real artwork and game assets with usable category deep links', async ({
	page,
	request,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const videoRequests: string[] = [];
	page.on('request', (resource) => {
		if (/\.mp4(?:[?#]|$)/i.test(resource.url())) videoRequests.push(resource.url());
	});
	await page.goto('/#works-art');
	const active = page.locator('.home-links a[aria-current="location"]');
	await expect(active).toHaveText('Works');
	await expect(page.locator('#works-art')).toBeInViewport();
	await expect(page.getByRole('navigation', { name: 'Work categories' })).toHaveCount(0);
	await expect(page.locator('#works-art h3')).toContainText('Small experiments');
	await expect(page.locator('#works-art')).not.toContainText(/Dræm|Dream Sequence|Community Challenge/i);
	const images = page.locator('#works-art .snapshot-gallery img');
	await expect(images).toHaveCount(5);
	expect(
		await images.evaluateAll((elements) => elements.map((image) => image.getAttribute('src'))),
	).toEqual(snapshots);
	for (const src of snapshots) {
		const image = page.locator(`#works-art .snapshot-gallery img[src="${src}"]`);
		await image.scrollIntoViewIfNeeded();
		await expect(image).toBeVisible();
		await expect(image).toHaveAttribute('alt', /\S.{15,}/);
		await expect
			.poll(() =>
				image.evaluate((element) => {
					const image = element as HTMLImageElement;
					return image.complete && image.naturalWidth > 0;
				}),
			)
			.toBe(true);
		const fullStill = page.locator(`#works-art .snapshot-gallery a[href="${src}"]`);
		await expect(fullStill).toHaveCount(1);
		await expect(fullStill).toHaveAttribute('target', '_blank');
		await expect(fullStill.locator('img')).toHaveAttribute('src', src);
	}
	await expect(page.locator('#works-art .pending-selection')).toHaveCount(0);

	for (const src of [...snapshots, '/works/ctct-cover.webp', '/works/threshold-cover.webp', '/works/ashlen-workspace.webp']) {
		const response = await request.get(src);
		expect(response.status()).toBe(200);
		expect(response.headers()['content-type']).toContain('image/webp');
	}

	await page.goto('/#works-games');
	await expect(page).toHaveURL(/\/#works-games$/);
	await expect(active).toHaveText('Works');
	const game = page.locator('#works-games [data-game-copy="0"]');
	await expect(page.locator('#works-games-title')).toBeInViewport();
	await expect(game.locator('.work-meta')).toHaveText(
		'Team lead · Full-stack development · Seven-person team',
	);
	await expect(game.locator('.entry-description')).toContainText('I led our seven-person team');
	await expect(game.getByRole('link', { name: 'View CTCT on itch.io' })).toHaveAttribute(
		'href',
		'https://zicewang.itch.io/ctct',
	);
	const cover = page.locator('#works-games img[src="/works/ctct-cover.webp"]');
	await cover.scrollIntoViewIfNeeded();
	await expect
		.poll(() => cover.evaluate((element) => (element as HTMLImageElement).naturalWidth))
		.toBeGreaterThan(0);

	await page.goto('/#works-music');
	await expect(page).toHaveURL(/\/#works-music$/);
	await expect(active).toHaveText('Works');
	const music = page.locator('#works-music');
	await expect(music.getByRole('heading', { name: 'Ashlen', exact: true })).toBeVisible();
	await expect(music.locator('.work-meta')).toContainText('In development');
	await expect(music.locator('.entry-description')).toContainText('a thing or two about DSP');
	await expect(music.locator('.work-status')).toHaveText('Not yet available');
	await expect(music.locator('.pending-selection')).toHaveCount(0);
	await expect(music.locator('.project-logo')).toHaveCount(0);
	await expect(music.getByRole('link', { name: 'View Ashlen screenshot' })).toHaveAttribute('href', '/works/ashlen-workspace.webp');
	await expect(music.locator('.game-cover img')).toHaveCSS('object-fit', 'contain');
	await expect.poll(() => music.locator('.game-cover img').evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBe(2584);
	await expect(music.locator('.work-link')).toHaveCount(0);
	await expect(page.locator('#works-music audio')).toHaveCount(0);
	await page.goBack();
	await expect(page).toHaveURL(/\/#works-games$/);
	await expect(active).toHaveText('Works');
	await page.goBack();
	await expect(page).toHaveURL(/\/#works-art$/);
	await expect(active).toHaveText('Works');

	await page.setViewportSize({ width: 390, height: 844 });
	for (const selector of ['#works-art .snapshot-gallery', '#works-games [data-game-panel="0"] .game-cover img']) {
		await page.locator(selector).scrollIntoViewIfNeeded();
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
			true,
		);
	}
	await expect(page.locator('#works video, #works source[src$=".mp4"]')).toHaveCount(0);
	expect(videoRequests).toEqual([]);
});

test('Papers mirrors About with reading on the left and the title on the right', async ({ page }, info) => {
	test.skip(info.project.name !== 'desktop');
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/#works-papers');
	const paper = page.locator('#works-papers');
	await expect(paper).toHaveAttribute('data-pinned');
	await expect(paper.locator('.paper-title')).toContainText('Learning Dynamic Evidence Routes');
	await expect(paper.locator('.project-logo')).toHaveCount(0);
	await expect(paper.getByRole('img', { name: 'NeurIPS', exact: true })).toBeVisible();
	const title = await paper.locator('.paper-heading').boundingBox();
	const reading = await paper.locator('.project-window').boundingBox();
	expect(title!.x).toBeGreaterThan(reading!.x + reading!.width);
	await expect(paper.getByRole('link', { name: 'View publication', exact: true })).toHaveAttribute('href', 'https://neurips.cc/virtual/2026/loc/sydney/poster/156006');
	await expect(paper.getByRole('link', { name: 'arXiv', exact: true })).toHaveAttribute('href', 'https://arxiv.org/abs/2605.00915');
	await expect(paper.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/ZiceWang/SSMProbe');
	const logoPath = paper.locator('.neurips-mark .neurons').first();
	const scrollPaper = async (progress: number) => {
		await paper.evaluate((element, progress) => {
			const style = getComputedStyle(element);
			window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - parseFloat(style.getPropertyValue('--scene-top')) + progress * parseFloat(style.getPropertyValue('--scene-distance')), behavior: 'instant' });
		}, progress);
	};
	const outline = () => logoPath.evaluate(element => parseFloat(getComputedStyle(element).strokeDashoffset.replace('calc(', '')));
	await scrollPaper(.2);
	await expect.poll(outline).toBeGreaterThan(.1);
	await expect.poll(outline).toBeLessThan(1);
	const earlyOutline = await outline();
	await page.waitForTimeout(200);
	expect(await outline()).toBe(earlyOutline);
	await scrollPaper(.75);
	await expect(logoPath).toHaveCSS('fill-opacity', '1');
	await expect.poll(outline).toBe(0);
	await scrollPaper(.2);
	await expect.poll(outline).toBeCloseTo(earlyOutline, 2);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(logoPath).toHaveCSS('fill-opacity', '1');
	await expect(logoPath).toHaveCSS('stroke-opacity', '0');
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(paper).not.toHaveAttribute('data-pinned');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('vertical work chapters scrub, reverse, and restore native category navigation', async ({ page }, info) => {
	test.skip(info.project.name !== 'desktop');
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/#works-art');
	await expect(page.locator('body')).toBeVisible();
	const active = page.locator('.home-links [aria-current="location"]');
	const art = page.locator('#works-art');
	await expect(art).toHaveAttribute('data-pinned');
	await expect(active).toHaveText('Works');
	await expect(art.locator('.work-content')).toBeInViewport({ ratio: .99 });
	await expect(art).toHaveAttribute('data-art-pinned');
	const geometry = await page.locator('.work-scene').evaluateAll((elements) => elements.map((element) => {
		const rect = element.getBoundingClientRect();
		return { left: rect.left, top: rect.top, bottom: rect.bottom, transform: getComputedStyle(element).transform };
	}));
	for (let index = 1; index < geometry.length; index++) {
		expect(geometry[index].top - geometry[index - 1].bottom).toBeGreaterThanOrEqual(128);
		expect(geometry[index].left).toBe(geometry[0].left);
		expect(geometry[index].transform).toBe('none');
	}
	const scrollToProgress = async (progress: number) => {
		await art.evaluate((element, progress) => {
			const style = getComputedStyle(element);
			window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - parseFloat(style.getPropertyValue('--scene-top')) + progress * parseFloat(style.getPropertyValue('--scene-distance')), behavior: 'instant' });
		}, progress);
	};
	const ink = () => art.locator('.work-content').evaluate((element) => Number((element as HTMLElement).style.getPropertyValue('--ink')));
	await scrollToProgress(.08);
	await expect.poll(ink).toBeGreaterThan(.1);
	await expect.poll(ink).toBeLessThan(.5);
	const early = await ink();
	await page.waitForTimeout(200);
	expect(await ink()).toBe(early);
	await scrollToProgress(.75);
	await expect.poll(ink).toBe(1);
	await scrollToProgress(.08);
	await expect.poll(ink).toBeCloseTo(early, 2);
	const barBottom = await page.locator('.site-header').evaluate((element) => element.getBoundingClientRect().bottom);
	expect(await art.locator('.scene-pin').evaluate((element) => element.getBoundingClientRect().top)).toBeCloseTo(barBottom, 0);

	const collageX = () => art.locator('.snapshot-gallery').evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41);
	await scrollToProgress(.5);
	await expect.poll(collageX).toBeLessThan(-100);
	const middleX = await collageX();
	const headingTop = await art.locator('.project-window').evaluate(element => element.getBoundingClientRect().top);
	await page.waitForTimeout(200);
	expect(await collageX()).toBe(middleX);
	expect(await art.locator('.project-window').evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(headingTop, 0);
	await scrollToProgress(.94);
	await expect.poll(collageX).toBeLessThan(middleX);
	expect(await art.locator('.project-window').evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(headingTop, 0);
	await expect(art.locator('.snapshot').last()).toBeInViewport({ratio:.99});
	await expect(art.locator('.snapshot').first()).not.toBeInViewport();
	await scrollToProgress(.5);
	await expect.poll(collageX).toBeCloseTo(middleX, 1);
	await art.locator('.snapshot a').first().focus();
	await expect(art.locator('.snapshot').first()).toBeInViewport({ratio:.99});
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);

	await page.goto('/#works-games');
	await expect(active).toHaveText('Works');
	await expect(page).toHaveURL(/#works-games$/);
	// Start the scrub check after a full deep-link load, rather than a pending
	// same-document smooth hash scroll from the previous category.
	await page.reload();
	await expect(page.locator('body')).toBeVisible();
	const games = page.locator('#works-games');
	const game = games.locator('[data-game-copy="0"]');
	await expect(games).toHaveAttribute('data-games-pinned');
	const cover = games.locator('[data-game-panel="0"] .game-cover');
	await expect(cover).toBeInViewport({ ratio: .99 });
	await expect(game.locator('.work-link')).toBeInViewport();
	await expect(game.locator('.project-logo')).toHaveCount(0);
	const coverBox = await cover.boundingBox();
	const titleBox = await game.locator('h3').boundingBox();
	expect(titleBox!.y + titleBox!.height).toBeLessThan(coverBox!.y);
	await expect(games.locator('.work-content .entry-copy')).toHaveCount(0);
	const heading = games.locator('.category-heading');
	const headingBox = await heading.boundingBox();
	const scrollToGamePhase = async (phase: number) => {
		await games.evaluate((element, phase) => {
			const style = getComputedStyle(element);
			window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - parseFloat(style.getPropertyValue('--game-top')) + phase * parseFloat(style.getPropertyValue('--game-step')), behavior: 'instant' });
		}, phase);
	};
	const trackX = () => games.locator('.game-media-track').evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41);
	await scrollToGamePhase(.85);
	await expect.poll(trackX).toBeLessThan(-100);
	const middle = await trackX();
	await page.waitForTimeout(200);
	expect(await trackX()).toBe(middle);
	for (const phase of [1.45, .85, .35]) {
		await scrollToGamePhase(phase);
		await expect.poll(async () => (await heading.boundingBox())!.y).toBeCloseTo(headingBox!.y, 0);
		expect((await heading.boundingBox())!.x).toBeCloseTo(headingBox!.x, 0);
		if (phase === .85) await expect.poll(trackX).toBeCloseTo(middle, 1);
	}
	await games.locator('.project-links a[href="/#works-games-threshold"]').click();
	await expect(page).toHaveURL(/#works-games-threshold$/);
	await expect(active).toHaveText('Works');
	const threshold = games.locator('[data-game-copy="1"]');
	const thresholdMedia = page.locator('#works-games-threshold');
	await expect(thresholdMedia.locator('.game-cover')).toBeInViewport({ ratio: .99 });
	await expect(threshold.locator('.work-meta')).toContainText('Oct 2025');
	await expect(threshold.locator('.work-recognition')).toHaveText('Second prize · Lingma Cup Hackathon · Dalian University of Technology');
	await expect(threshold.locator('.work-note')).toContainText('Second prize came with a mouse');
	await expect(threshold.locator('.work-status')).toContainText('Not publicly released');
	await expect(threshold.locator('.work-link')).toHaveCount(0);
	await expect(threshold.locator('.project-logo')).toHaveCount(0);
	await expect(threshold.locator('.project-logo')).toHaveCount(0);
	const shot = thresholdMedia.locator('.game-cover img');
	await expect(shot).toHaveCSS('object-fit', 'cover');
	const frame = await thresholdMedia.locator('.game-cover').boundingBox();
	expect(frame!.height).toBeCloseTo(coverBox!.height, 0);
	expect(frame!.width / frame!.height).toBeCloseTo(16 / 9, 2);
	await expect.poll(() => shot.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
	await page.reload();
	await expect(thresholdMedia.locator('.game-cover')).toBeInViewport({ ratio: .99 });
	await expect(threshold).not.toHaveAttribute('inert');
	expect(await page.locator('#works').innerText()).not.toMatch(/[\u3400-\u9fff]/u);
	await page.goBack();
	await expect(page).toHaveURL(/#works-games$/);
	await expect(cover).toBeInViewport({ ratio: .99 });
	await page.goto('/#works-papers');
	await expect(active).toHaveText('Works');
	await page.goBack();
	await expect(active).toHaveText('Works');
	await expect(cover).toBeInViewport({ ratio: .99 });
	await page.reload();
	await expect(active).toHaveText('Works');
	await expect(game.locator('.work-link')).toBeInViewport();
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(games).not.toHaveAttribute('data-games-pinned');
	await expect(page.locator('#works [inert]')).toHaveCount(0);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1280, height: 900 });
	await expect(page.locator('#works [data-pinned], #works [data-scroll-scene]')).toHaveCount(0);
	await expect(games.locator('.work-content')).toHaveCSS('opacity', '1');
	expect(errors).toEqual([]);
});


test('Ashlen pins while its scroll reveal pauses and reverses', async ({ page }, info) => {
	test.skip(info.project.name !== 'desktop');
	for (const viewport of [{width:1280,height:720}, {width:1096,height:881}, {width:1280,height:900}]) {
		await page.setViewportSize(viewport);
		await page.goto('/#works-music');
		await page.reload();
		const music = page.locator('#works-music');
		await expect(music).toHaveAttribute('data-pinned');
		const seek = async (progress: number) => music.evaluate((element, progress) => {
			const style = getComputedStyle(element);
			window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - parseFloat(style.getPropertyValue('--scene-top')) + progress * parseFloat(style.getPropertyValue('--scene-distance')), behavior: 'instant' });
		}, progress);
		const ink = () => music.locator('.work-content').evaluate(element => Number((element as HTMLElement).style.getPropertyValue('--ink')));
		await seek(.25);
		await expect.poll(ink).toBeGreaterThan(.1);
		await expect.poll(ink).toBeLessThan(.5);
		const early = await ink();
		const top = await music.locator('.scene-pin').evaluate(element => element.getBoundingClientRect().top);
		await page.waitForTimeout(200);
		expect(await ink()).toBe(early);
		await seek(.75);
		await expect.poll(ink).toBe(1);
		expect(await music.locator('.scene-pin').evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(top, 0);
		await expect(music.locator('.game-cover')).toBeInViewport({ratio:.99});
		await seek(.25);
		await expect.poll(ink).toBeCloseTo(early, 2);
	}
});
