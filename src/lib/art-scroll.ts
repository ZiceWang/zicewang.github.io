import { drawIn } from './draw-in';

// Native document scroll drives the collage; the title stays in its upper band.
export function artScroll(node: HTMLElement) {
	const viewport = node.querySelector<HTMLElement>('.work-content')!;
	const track = node.querySelector<HTMLElement>('.snapshot-gallery')!;
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	const clamp = (value: number) => Math.max(0, Math.min(1, value));
	let travel = 0;
	const scene = drawIn(node, {
		prepare(height) {
			node.toggleAttribute('data-art-pinned', !motion.matches && innerWidth > 720 && height >= 560);
			travel = Math.max(0, track.scrollWidth - viewport.clientWidth);
			// Leave room for the drawing at either end, then pan at roughly scroll speed.
			node.dataset.travel = `${Math.max(innerHeight * 1.4, travel / 0.7) / innerHeight}`;
		},
		measured(pinned) {
			if (!pinned) node.removeAttribute('data-art-pinned');
		},
		render(progress, pinned) {
			node.style.setProperty(
				'--art-x',
				`${pinned ? -travel * clamp((progress - 0.2) / 0.7) : 0}px`,
			);
		},
	});
	const focusArtwork = (event: FocusEvent) => {
		if (!node.hasAttribute('data-art-pinned') || !node.hasAttribute('data-pinned') || !travel)
			return;
		const target =
			event.target instanceof Element ? event.target.closest<HTMLElement>('.snapshot') : null;
		if (!target) return;
		const bounds = viewport.getBoundingClientRect();
		const item = target.getBoundingClientRect();
		if (item.left >= bounds.left - 1 && item.right <= bounds.right + 1) return;
		const x = Math.max(
			0,
			Math.min(travel, target.offsetLeft - (viewport.clientWidth - target.offsetWidth) / 2),
		);
		const style = getComputedStyle(node);
		window.scrollTo({
			top:
				node.getBoundingClientRect().top +
				scrollY -
				parseFloat(style.getPropertyValue('--scene-top')) +
				(0.2 + (0.7 * x) / travel) * parseFloat(style.getPropertyValue('--scene-distance')),
			behavior: 'instant',
		});
	};
	viewport.addEventListener('focusin', focusArtwork);
	return {
		destroy() {
			viewport.removeEventListener('focusin', focusArtwork);
			scene.destroy();
		},
	};
}
