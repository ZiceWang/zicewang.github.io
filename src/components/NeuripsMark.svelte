<script lang="ts">
	import logo from '../assets/neurips.svg?raw';
</script>

<div class="neurips-mark" data-reveal=".04,.58">
	{@html logo}
</div>

<style>
	.neurips-mark {
		width: min(100%, 17rem);
		margin-top: clamp(2rem, 4vh, 3rem);
		color: rgb(var(--black));
	}
	.neurips-mark :global(svg) {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.neurips-mark :global(path) {
		fill: currentColor;
		stroke: currentColor;
		stroke-width: .12;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-opacity: 0;
	}
	.neurips-mark :global(.neurons) { color: var(--accent); }
	@media (prefers-reduced-motion: no-preference) {
		.neurips-mark :global(path) {
			--path-progress: clamp(0, (var(--ink, 1) - var(--path-order) * .06) * 1.25, 1);
			stroke-dasharray: 1;
			stroke-dashoffset: calc(1 - var(--path-progress));
			stroke-opacity: clamp(0, (1 - var(--path-progress)) * 3, 1);
			fill-opacity: clamp(0, (var(--path-progress) - .45) / .55, 1);
		}
	}
</style>
