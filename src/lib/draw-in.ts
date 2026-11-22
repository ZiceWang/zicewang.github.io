// Scroll position is the timeline: stopping or reversing scroll stops or reverses the drawing.
// Static HTML and reduced-motion mode keep every element readable without a timeline.
type SceneHooks = {
	pin?: boolean;
	prepare?: (height: number) => void;
	measured?: (pinned: boolean) => void;
	render?: (progress: number, pinned: boolean) => void;
};

export function drawIn(node: HTMLElement, hooks: SceneHooks = {}) {
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	const pin = node.querySelector<HTMLElement>('.scene-pin')!;
	const elements = [...node.querySelectorAll<HTMLElement>('[data-reveal]')].map((element) => {
		const [start, end] = (element.dataset.reveal || '0,1').split(',').map(Number);
		return { element, start, end };
	});
	let frame = 0;
	let pinned = false;
	let headerHeight = 0;
	let distance = 0;
	const clamp = (value: number) => Math.min(1, Math.max(0, value));
	const render = () => {
		frame = 0;
		if (motion.matches) return;
		const top = node.getBoundingClientRect().top;
		const progress = pinned ? clamp((headerHeight - top) / distance) : 0;
		node.style.setProperty('--scene-progress', progress.toFixed(4));
		const atEnd = scrollY >= document.documentElement.scrollHeight - innerHeight - 2;
		for (const { element, start, end } of elements) {
			const rect = element.getBoundingClientRect();
			const transform = getComputedStyle(element).transform;
			const layoutTop =
				rect.top - (transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42);
			const local = pinned
				? progress
				: clamp((innerHeight * 0.94 - layoutTop) / Math.max(1, innerHeight * 0.65));
			const ink = atEnd && rect.top < innerHeight ? 1 : clamp((local - start) / (end - start));
			element.style.setProperty('--ink', ink.toFixed(4));
			// Focusable links always show their final state when reached with the keyboard.
			element.toggleAttribute('data-unrevealed', ink < 0.05);
		}
		hooks.render?.(progress, pinned);
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(render);
	};
	const measure = () => {
		headerHeight = document.querySelector('.site-header')!.getBoundingClientRect().height;
		const height = Math.max(1, innerHeight - headerHeight);
		node.style.setProperty('--scene-height', `${height}px`);
		node.style.setProperty('--scene-top', `${headerHeight}px`);
		hooks.prepare?.(height);
		if (motion.matches) {
			node.removeAttribute('data-scroll-scene');
			node.removeAttribute('data-pinned');
			for (const { element } of elements) element.removeAttribute('data-unrevealed');
			hooks.measured?.(false);
			hooks.render?.(0, false);
			return;
		}
		// Tall content and short viewports retain normal flow so nothing gets clipped.
		pinned = hooks.pin !== false && innerWidth > 720 && pin.scrollHeight <= height + 1;
		hooks.measured?.(pinned);
		distance = innerHeight * Number(node.dataset.travel || 0.9);
		node.style.setProperty('--scene-distance', `${distance}px`);
		node.toggleAttribute('data-pinned', pinned);
		node.setAttribute('data-scroll-scene', '');
		schedule();
	};
	const resize = new ResizeObserver(measure);
	resize.observe(pin);
	resize.observe(document.querySelector('.site-header')!);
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
