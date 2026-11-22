<script lang="ts">
	import { onMount } from 'svelte';
	import { homeSections } from '../lib/home-navigation';

	let rail: HTMLDivElement;
	let height = $state(0);
	let thumbHeight = $state(28);
	let position = $state(0);
	let maximum = $state(0);
	let dragging = $state(false);
	let ready = $state(false);
	let chapters = $state<{ id: string; top: number }[]>([]);
	let dragPointer: number | null = null;
	let pointerOffset = 0;
	let frame = 0;

	const travel = $derived(Math.max(0, height - thumbHeight));
	const thumbTop = $derived(maximum > 0 ? (position / maximum) * travel : 0);

	function measure() {
		height = rail.clientHeight;
		const viewport = window.innerHeight;
		const pageHeight = document.documentElement.scrollHeight;
		maximum = Math.max(0, pageHeight - viewport);
		thumbHeight = Math.min(height, Math.max(28, (viewport / pageHeight) * height));
		position = Math.max(0, Math.min(maximum, window.scrollY));
		chapters = homeSections.flatMap(({ id }) => {
			const section = document.getElementById(id);
			if (!section) return [];
			const top = section.getBoundingClientRect().top + window.scrollY;
			return [{ id, top: Math.max(0, Math.min(maximum, top)) }];
		});
		ready = true;
	}

	function schedule() {
		if (!frame)
			frame = requestAnimationFrame(() => {
				frame = 0;
				measure();
			});
	}

	function scrollToPosition(next: number) {
		const top = Math.max(0, Math.min(maximum, next));
		window.scrollTo({ top, behavior: 'instant' });
		position = top;
		schedule();
	}

	function scrollToPointer(clientY: number) {
		if (!travel) return;
		const top = clientY - rail.getBoundingClientRect().top - pointerOffset;
		scrollToPosition((top / travel) * maximum);
	}

	function startDrag(event: PointerEvent) {
		if (event.button !== 0 || maximum <= 0) return;
		event.preventDefault();
		rail.focus({ preventScroll: true });
		measure();
		const target = event.target as HTMLElement;
		pointerOffset = target.closest('.scroll-thumb')
			? event.clientY - rail.getBoundingClientRect().top - thumbTop
			: thumbHeight / 2;
		dragPointer = event.pointerId;
		dragging = true;
		rail.setPointerCapture(event.pointerId);
		scrollToPointer(event.clientY);
	}

	function moveDrag(event: PointerEvent) {
		if (event.pointerId !== dragPointer) return;
		event.preventDefault();
		scrollToPointer(event.clientY);
	}

	function stopDrag(event: PointerEvent) {
		if (event.pointerId !== dragPointer) return;
		dragPointer = null;
		dragging = false;
		if (rail.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
	}

	function handleKeydown(event: KeyboardEvent) {
		let next: number;
		switch (event.key) {
			case 'Home':
				next = 0;
				break;
			case 'End':
				next = maximum;
				break;
			case 'PageUp':
				next = window.scrollY - window.innerHeight * 0.9;
				break;
			case 'PageDown':
				next = window.scrollY + window.innerHeight * 0.9;
				break;
			case 'ArrowUp':
				next = window.scrollY - 48;
				break;
			case 'ArrowDown':
				next = window.scrollY + 48;
				break;
			default:
				return;
		}
		event.preventDefault();
		scrollToPosition(next);
	}

	onMount(() => {
		const root = document.documentElement;
		let disposed = false;
		root.dataset.customScroll = '';
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		const observer = new ResizeObserver(schedule);
		observer.observe(document.body);
		observer.observe(rail);
		measure();
		void document.fonts.ready.then(() => {
			if (!disposed) schedule();
		});

		return () => {
			disposed = true;
			delete root.dataset.customScroll;
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			observer.disconnect();
			if (frame) cancelAnimationFrame(frame);
			if (dragPointer !== null && rail.hasPointerCapture(dragPointer)) {
				rail.releasePointerCapture(dragPointer);
			}
		};
	});
</script>

<div
	bind:this={rail}
	class="scroll-rail"
	class:dragging
	style:visibility={ready && maximum > 0 ? 'visible' : 'hidden'}
	role="scrollbar"
	tabindex="0"
	aria-label="Page scroll"
	aria-controls="home-page"
	aria-orientation="vertical"
	aria-valuemin="0"
	aria-valuemax={Math.round(maximum)}
	aria-valuenow={Math.round(position)}
	aria-valuetext={`${maximum > 0 ? Math.round((position / maximum) * 100) : 0}%`}
	onpointerdown={startDrag}
	onpointermove={moveDrag}
	onpointerup={stopDrag}
	onpointercancel={stopDrag}
	onlostpointercapture={stopDrag}
	onkeydown={handleKeydown}
>
	<span class="scroll-track" aria-hidden="true"></span>
	{#each chapters as chapter (chapter.id)}
		<span
			class="chapter-tick"
			style:top={`${thumbHeight / 2 + (maximum > 0 ? chapter.top / maximum : 0) * travel}px`}
			aria-hidden="true"
		></span>
	{/each}
	<span
		class="scroll-thumb"
		style:height={`${thumbHeight}px`}
		style:transform={`translateY(${thumbTop}px)`}
		aria-hidden="true"
	></span>
</div>

<style>
	:global(html[data-custom-scroll]) {
		scrollbar-width: none;
	}
	:global(html[data-custom-scroll]::-webkit-scrollbar) {
		display: none;
	}
	.scroll-rail {
		position: fixed;
		z-index: 20;
		top: 8rem;
		right: max(0.2rem, env(safe-area-inset-right));
		bottom: 1.5rem;
		width: 18px;
		touch-action: none;
		user-select: none;
		cursor: pointer;
		outline: none;
	}
	.scroll-track {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 8px;
		width: 2px;
		border-radius: 2px;
		background: color-mix(in srgb, var(--accent) 24%, var(--paper));
	}
	.chapter-tick {
		position: absolute;
		left: 5px;
		width: 8px;
		height: 1px;
		background: color-mix(in srgb, var(--accent) 44%, var(--paper));
		pointer-events: none;
	}
	.scroll-thumb {
		position: absolute;
		top: 0;
		left: 6px;
		width: 6px;
		border-radius: 8px;
		background: var(--accent);
		cursor: grab;
	}
	.scroll-rail:hover .scroll-thumb,
	.scroll-rail:focus-visible .scroll-thumb,
	.scroll-rail.dragging .scroll-thumb {
		left: 5px;
		width: 8px;
	}
	.scroll-rail:focus-visible {
		outline: 1px solid var(--accent);
		outline-offset: 2px;
		border-radius: 10px;
	}
	.scroll-rail.dragging,
	.scroll-rail.dragging .scroll-thumb {
		cursor: grabbing;
	}
</style>
