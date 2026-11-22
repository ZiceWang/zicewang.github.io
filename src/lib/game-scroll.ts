// Only the game projects move horizontally; category chapters remain vertical.
export function scrollToGame(target: HTMLElement) {
	const scene = target.closest<HTMLElement>('[data-games-pinned]');
	if (!scene) return false;
	const style = getComputedStyle(scene);
	const phase = target.id === 'works-games-threshold' ? 1.45 : 0.35;
	window.scrollTo({
		left: 0,
		top:
			scene.getBoundingClientRect().top +
			scrollY -
			parseFloat(style.getPropertyValue('--game-top')) +
			phase * parseFloat(style.getPropertyValue('--game-step')),
		behavior: 'instant',
	});
	return true;
}

export function gameScroll(node: HTMLElement, onChange: (index: number) => void) {
	const pin = node.querySelector<HTMLElement>('.scene-pin')!;
	const header = document.querySelector<HTMLElement>('.site-header')!;
	const details = node.querySelector<HTMLElement>('.game-details-track')!;
	const media = node.querySelector<HTMLElement>('.game-media-track')!;
	const copies = [...node.querySelectorAll<HTMLElement>('[data-game-copy]')];
	const panels = [...node.querySelectorAll<HTMLElement>('[data-game-panel]')];
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	let frame = 0;
	let pinned = false;
	let top = 0;
	let step = 1;
	let detailsStride = 0;
	let mediaStride = 0;
	const clamp = (value: number) => Math.max(0, Math.min(1, value));
	const render = () => {
		frame = 0;
		if (pinned) {
			const phase = (top - node.getBoundingClientRect().top) / step;
			node.style.setProperty('--game-ink', `${clamp(phase / 0.3)}`);
			const t = clamp((phase - 0.65) / 0.5);
			const position = t * t * (3 - 2 * t);
			node.style.setProperty('--game-details-x', `${-position * detailsStride}px`);
			node.style.setProperty('--game-media-x', `${-position * mediaStride}px`);
			onChange(position < 0.5 ? 0 : 1);
			for (const [index, panel] of panels.entries()) {
				panel.inert = copies[index].inert = index !== (position < 0.5 ? 0 : 1);
			}
		} else {
			const index = panels[1].getBoundingClientRect().top < innerHeight * 0.6 ? 1 : 0;
			onChange(index);
		}
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(render);
	};
	const measure = () => {
		top = header.getBoundingClientRect().height;
		const height = innerHeight - top;
		step = innerHeight * 0.9;
		node.style.setProperty('--game-top', `${top}px`);
		node.style.setProperty('--game-height', `${height}px`);
		node.style.setProperty('--game-step', `${step}px`);
		node.style.setProperty('--game-distance', `${step * 1.8}px`);
		pinned = !motion.matches && innerWidth > 720 && height >= 560;
		node.toggleAttribute('data-games-pinned', pinned);
		if (pinned && pin.scrollHeight > height + 1) {
			pinned = false;
			node.removeAttribute('data-games-pinned');
		}
		for (const panel of [...panels, ...copies]) panel.inert = false;
		detailsStride = details.clientWidth + (parseFloat(getComputedStyle(details).columnGap) || 0);
		mediaStride = media.clientWidth + (parseFloat(getComputedStyle(media).columnGap) || 0);
		schedule();
	};
	const resize = new ResizeObserver(measure);
	resize.observe(pin);
	resize.observe(header);
	const fonts = new MutationObserver(measure);
	fonts.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-fonts-loading'],
	});
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', measure);
	window.addEventListener('pageshow', measure);
	motion.addEventListener('change', measure);
	measure();
	return {
		destroy() {
			cancelAnimationFrame(frame);
			resize.disconnect();
			fonts.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', measure);
			window.removeEventListener('pageshow', measure);
			motion.removeEventListener('change', measure);
		},
	};
}
