// About stays in place while the right column moves through three reading stages.
export function scrollToAbout(target: HTMLElement) {
	const scene = target.closest<HTMLElement>('#about[data-pinned]');
	if (!scene) return false;
	const panel = target.closest<HTMLElement>('[data-about-panel]');
	const stage = Number(panel?.dataset.aboutPanel ?? 0);
	const style = getComputedStyle(scene);
	window.scrollTo({
		left: 0,
		top:
			scene.getBoundingClientRect().top +
			scrollY -
			parseFloat(style.getPropertyValue('--scene-top')) +
			(stage + 0.3) * parseFloat(style.getPropertyValue('--about-step')),
		behavior: 'instant',
	});
	return true;
}

export function aboutScroll(node: HTMLElement) {
	const pin = node.querySelector<HTMLElement>('.scene-pin')!;
	const header = document.querySelector<HTMLElement>('.site-header')!;
	const rail = node.querySelector<HTMLElement>('.section-rail')!;
	const cvLink = node.querySelector<HTMLElement>('.cv-link-wrap')!;
	const arrow = node.querySelector<SVGSVGElement>('.cv-arrow')!;
	const strokes = [...arrow.querySelectorAll<SVGPathElement>('path')].map((path) => {
		const length = path.getTotalLength();
		path.style.strokeDasharray = `${length} ${length}`;
		path.style.strokeDashoffset = `${length}`;
		return { path, length };
	});
	const panels = [...node.querySelectorAll<HTMLElement>('[data-about-panel]')];
	const reveals = [...node.querySelectorAll<HTMLElement>('[data-reveal]')].map((element) => {
		const [start, end] = element.dataset.reveal!.split(',').map(Number);
		return { element, start, end };
	});
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	const clamp = (value: number) => Math.max(0, Math.min(1, value));
	const drawArrow = (ink: number) => {
		node.style.setProperty('--cv-arrow-ink', `${ink}`);
		for (const [index, { path, length }] of strokes.entries()) {
			// Finish the continuous coil before drawing both arrowhead legs out from its endpoint.
			const progress = index === 0 ? clamp(ink / 0.85) : clamp((ink - 0.85) / 0.15);
			path.style.strokeDashoffset = `${length * (1 - progress)}`;
			path.style.visibility = progress > 0 ? 'visible' : 'hidden';
		}
	};
	let frame = 0;
	let pinned = false;
	let top = 0;
	let step = 1;
	const render = () => {
		frame = 0;
		if (motion.matches) return;
		const phase = (top - node.getBoundingClientRect().top) / step;
		if (pinned) {
			const position = clamp((phase - 0.65) / 0.45) + clamp((phase - 1.65) / 0.45);
			drawArrow(clamp((phase - 2.65) / 0.65));
			panels.forEach((panel, index) => {
				const distance = index - position;
				// Fade the outgoing text away before bringing the next stage in.
				const exit = index === 2 ? 1 - clamp((phase - 2.65) / 0.4) : 1;
				panel.style.setProperty('--panel-opacity', `${clamp(1 - Math.abs(distance) * 2) * exit}`);
				panel.style.setProperty('--panel-y', `${distance * 48}px`);
				panel.inert = index !== Math.round(position);
			});
		} else {
			drawArrow(0);
		}
		const atEnd = scrollY >= document.documentElement.scrollHeight - innerHeight - 2;
		for (const { element, start, end } of reveals) {
			let ink = 1;
			if (pinned) {
				if (element.classList.contains('draw-title')) ink = clamp(phase / 0.3);
			} else {
				const rect = element.getBoundingClientRect();
				const transform = getComputedStyle(element).transform;
				const y = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
				const local = clamp((innerHeight * 0.94 - rect.top + y) / Math.max(1, innerHeight * 0.65));
				ink = atEnd && rect.top < innerHeight ? 1 : clamp((local - start) / (end - start));
			}
			element.style.setProperty('--ink', `${ink}`);
			element.toggleAttribute('data-unrevealed', ink < 0.05);
		}
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(render);
	};
	const measure = () => {
		top = header.getBoundingClientRect().height;
		step = innerHeight * 0.9;
		const height = Math.max(1, innerHeight - top);
		node.style.setProperty('--scene-top', `${top}px`);
		node.style.setProperty('--scene-height', `${height}px`);
		node.style.setProperty('--about-step', `${step}px`);
		node.style.setProperty('--scene-distance', `${step * 3.5}px`);
		// A previous, wider arrow must not disable pinning when the viewport shrinks.
		node.style.setProperty('--cv-arrow-width', '0px');
		// Short landscape screens need normal reading flow rather than a fixed scene.
		pinned = !motion.matches && innerWidth > 720 && height >= 400;
		node.toggleAttribute('data-pinned', pinned);
		if (pinned && pin.scrollHeight > height + 1) {
			pinned = false;
			node.removeAttribute('data-pinned');
		}
		if (pinned) {
			const bounds = pin.getBoundingClientRect();
			const padding = parseFloat(getComputedStyle(pin).paddingBottom);
			const availableHeight = Math.max(
				0,
				bounds.bottom - padding - arrow.getBoundingClientRect().top - 2,
			);
			const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
			const width = Math.min(22 * rem, rail.clientWidth, (availableHeight * 340) / 230);
			// Keep the arrow tip under the link, rather than anchoring the whole SVG to the viewport.
			const left = Math.max(
				0,
				Math.min(rail.clientWidth - width, cvLink.clientWidth * 0.65 - (width * 107) / 340),
			);
			node.style.setProperty('--cv-arrow-width', `${width}px`);
			node.style.setProperty('--cv-arrow-left', `${left}px`);
			// Scale the pen width separately so normalized dashes keep following the SVG path.
			node.style.setProperty('--cv-arrow-stroke', `${width > 0 ? (1.8 * 340) / width : 1.8}`);
		}
		node.toggleAttribute('data-scroll-scene', !motion.matches);
		if (!pinned) drawArrow(0);
		for (const panel of panels) panel.inert = false;
		for (const { element } of reveals) element.removeAttribute('data-unrevealed');
		schedule();
	};
	const resize = new ResizeObserver(measure);
	resize.observe(pin);
	resize.observe(header);
	resize.observe(rail);
	resize.observe(cvLink);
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
