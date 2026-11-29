<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { onDestroy } from 'svelte';
	import { drawIn } from '../lib/draw-in';
	import { artScroll } from '../lib/art-scroll';
	import { gameScroll, scrollToGame } from '../lib/game-scroll';
	import NeuripsMark from './NeuripsMark.svelte';
	import { portfolio, type PortfolioEntry } from '../lib/portfolio';
	let currentGame = $state(0);
	let anchorFrame = 0;
	async function navigateGame(event: MouseEvent, anchor: string) {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
			return;
		const target = document.getElementById(anchor);
		if (!target?.closest('[data-games-pinned]')) return;
		event.preventDefault();
		if (location.hash !== '#' + anchor) await goto('/#' + anchor, { shallow: true, reset: true });
		scrollToGame(target);
	}
	function workScene(node: HTMLElement) {
		node.setAttribute('data-work-ready', '');
		return node.dataset.workCategory === 'games'
			? gameScroll(node, (index) => {
					currentGame = index;
				})
			: node.dataset.workCategory === 'art'
				? artScroll(node)
				: drawIn(node);
	}
	afterNavigate((navigation) => {
		if (navigation.type === 'popstate' || navigation.shallow) return;
		cancelAnimationFrame(anchorFrame);
		anchorFrame = requestAnimationFrame(() => {
			const target = document.getElementById(location.hash.slice(1));
			if (target) scrollToGame(target);
		});
	});
	onDestroy(() => {
		if (typeof window !== 'undefined') cancelAnimationFrame(anchorFrame);
	});
</script>

{#snippet projectDetails(entry: PortfolioEntry, titleId: string, paper: boolean)}
	<div class="entry-copy">
		{#if paper}<h4 class="paper-title">{entry.title}</h4>
		{:else}<h3
				id={titleId}
				class="work-title draw-title"
				data-reveal={entry.gallery ? '0,.14' : '0,.32'}
			>
				{entry.title}
			</h3>{/if}
		<p class="entry-description">
			{entry.description}{#if entry.note}{' '}
				<span class="work-note">{entry.note}</span>{/if}
		</p>
		<div class="project-meta">
			<span class="work-meta">{entry.meta}</span>
			{#if entry.authors}<span class="work-authors">{entry.authors}</span>{/if}
			{#if entry.recognition}<span class="work-recognition">{entry.recognition}</span>{/if}
			{#if entry.status}<span class="work-status">{entry.status}</span>{/if}
			{#if entry.href}<a class="work-link" href={entry.href} target="_blank" rel="noreferrer"
					>{entry.linkLabel ?? 'View work'}<span aria-hidden="true"> ↗</span></a
				>{/if}
			{#each entry.links ?? [] as link}
				<a class="work-link" href={link.href} target="_blank" rel="noreferrer"
					>{link.label}<span aria-hidden="true"> ↗</span></a>
			{/each}
		</div>
		{#if paper}<NeuripsMark />{/if}
	</div>
{/snippet}

<div class="work-gallery">
	<h2 id="works-title" class="sr-only">Works</h2>
	{#each portfolio as category}
		{@const anchor = 'works-' + category.id}
		<section
			id={anchor}
			class="work-scene"
			class:game-scene={category.id === 'games'}
			class:paper-scene={category.id === 'papers'}
			class:art-scene={category.id === 'art'}
			use:workScene
			data-travel="1.1"
			data-work-category={category.id}
			aria-label={category.title}
		>
			<div class="scene-pin">
				{#if category.id === 'papers'}
					<header class="paper-heading">
						<h3 id={anchor + '-title'} class="work-title draw-title" data-reveal="0,.32">Papers</h3>
					</header>
				{/if}
				<div
					class="project-window category-heading"
					data-reveal={category.id === 'art' ? '.02,.18' : '.08,.55'}
				>
					<div class:game-details-track={category.id === 'games'}>
						{#each category.entries as entry, index}
							<div
								class="gallery-context"
								data-game-copy={category.id === 'games' ? index : undefined}
								style={'--project-index:' + index}
							>
								{@render projectDetails(
									entry,
									index === 0 ? anchor + '-title' : anchor + '-' + entry.id + '-title',
									category.id === 'papers',
								)}
							</div>
						{/each}
					</div>
					{#if category.pendingLabel}<p class="pending-selection">{category.pendingLabel}</p>{/if}
				</div>
				{#if category.id === 'games'}
					<nav class="project-links" aria-label="Game projects">
						{#each category.entries as entry, index}
							<a
								href={index === 0 ? '/#works-games' : '/#works-games-' + entry.id}
								onclick={(event) =>
									navigateGame(event, index === 0 ? 'works-games' : 'works-games-' + entry.id)}
								aria-current={currentGame === index ? 'location' : undefined}>{entry.title}</a
							>
						{/each}
					</nav>
				{/if}
				{#if category.id !== 'papers'}
					<div class="work-content" data-reveal={category.id === 'art' ? '.04,.2' : '.12,.6'}>
						<div class:game-media-track={category.id === 'games'}>
							{#each category.entries as entry, index}
								<article
									class="work-entry"
									id={entry.id === 'threshold' ? 'works-games-threshold' : undefined}
									data-game-panel={category.id === 'games' ? index : undefined}
									style={'--project-index:' + index}
								>
									<div class="entry-content">
										{#if entry.image}<div
												class="game-cover"
												class:planet-cover={entry.title === 'CTCT'}
												class:tool-cover={entry.imagePreview}
											>
												{#if entry.imagePreview}
													<a
														href={entry.image}
														target="_blank"
														rel="noreferrer"
														aria-label={'View ' + entry.title + ' screenshot'}
														><img
															src={entry.image}
															alt={entry.imageAlt ?? entry.title}
															width={entry.imageWidth}
															height={entry.imageHeight}
															loading="lazy"
															decoding="async"
														/></a
													>
												{:else}<img
														src={entry.image}
														alt={entry.imageAlt ?? entry.title}
														width={entry.imageWidth}
														height={entry.imageHeight}
														loading="lazy"
														decoding="async"
													/>{/if}
											</div>{/if}
										{#if entry.gallery}<div
												class="snapshot-gallery"
												class:study-gallery={entry.gallery.length > 3}
												aria-label={entry.title + ' gallery'}
											>
												{#each entry.gallery as snapshot, snapshotIndex}
													<figure class="snapshot" style={'--snapshot-order:' + snapshotIndex}>
														<a
															href={snapshot.src}
															target="_blank"
															rel="noreferrer"
															aria-label={'View artwork: ' + snapshot.caption}
															><img
																src={snapshot.src}
																alt={snapshot.alt}
																width={snapshot.width}
																height={snapshot.height}
																loading="lazy"
																decoding="async"
															/></a
														>
														<figcaption class="sr-only">{snapshot.caption}</figcaption>
													</figure>
												{/each}
											</div>{/if}
									</div>
								</article>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		</section>
	{/each}
</div>

<style>
	.work-gallery {
		position: relative;
		padding-bottom: clamp(8rem, 20vh, 16rem);
	}
	.work-scene {
		position: relative;
		min-width: 0;
		scroll-margin-top: 7rem;
	}
	.work-scene + .work-scene {
		margin-top: clamp(8rem, 20vh, 16rem);
	}
	.scene-pin {
		--work-view-height: var(--game-height, var(--scene-height, calc(100svh - 5rem)));
		--work-title-height: clamp(12rem, 29vh, 22rem);
		--work-padding: clamp(1.5rem, 3vh, 3rem);
		--work-gap: clamp(1.5rem, 3vh, 3rem);
		--work-media-height: max(
			10rem,
			calc(
				var(--work-view-height) - var(--work-title-height) - var(--work-padding) * 2 -
					var(--work-gap)
			)
		);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: var(--work-title-height) minmax(0, 1fr);
		min-height: var(--work-view-height);
		gap: var(--work-gap);
		align-items: center;
		padding: var(--work-padding) 0;
		box-sizing: border-box;
	}
	.project-window {
		grid-column: 1;
		grid-row: 1;
		min-width: 0;
	}
	.work-title {
		position: relative;
		margin: 0 0 1rem;
		font-size: clamp(3.5rem, 7vw, 7rem);
		font-weight: 300;
		line-height: 1;
		letter-spacing: -0.045em;
	}
	.entry-description {
		max-width: none;
		margin: 0 0 1rem;
		font-size: clamp(0.85rem, 1.2vw, 1.1rem);
		line-height: 1.6;
		color: rgb(var(--gray));
	}
	.project-meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: 1.5rem;
		row-gap: 0.3rem;
		align-items: baseline;
		font-size: 0.65rem;
		line-height: 1.5;
		color: rgb(var(--gray));
	}
	.work-meta,
	.work-recognition {
		color: var(--accent);
	}
	.work-link {
		text-underline-offset: 0.3em;
	}
	.pending-selection {
		font-size: 0.65rem;
		color: rgb(var(--gray));
		margin: 0.5rem 0 0;
	}
	.project-links {
		display: flex;
		gap: 1.25rem;
		position: absolute;
		top: var(--work-padding);
		right: 0;
		z-index: 2;
	}
	.project-links a {
		font-size: 0.65rem;
		color: rgb(var(--gray));
		padding: 0.25rem 0;
		text-decoration: none;
		border-bottom: 1px solid transparent;
	}
	.project-links a[aria-current] {
		color: var(--accent);
		border-color: currentColor;
	}
	.work-content {
		grid-column: 1;
		grid-row: 2;
		min-width: 0;
		align-self: center;
	}
	.work-entry {
		margin: 0;
		min-width: 0;
	}
	.game-cover {
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-radius: 4px;
	}
	.game-cover img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
	}
	.planet-cover img {
		object-position: center bottom;
		transform: scale(1.18);
		transform-origin: center bottom;
	}
	.tool-cover {
		background: transparent;
	}
	.tool-cover a {
		display: block;
	}
	.tool-cover img {
		object-fit: contain;
	}
	.snapshot-gallery {
		display: grid;
		grid-template-columns: minmax(0, 2.1fr) minmax(0, 1fr);
		gap: 1rem;
		align-items: center;
	}
	.snapshot-gallery.study-gallery {
		grid-template-columns: minmax(0, 2.1fr) repeat(2, minmax(0, 1fr));
	}
	.snapshot {
		margin: 0;
		min-width: 0;
	}
	.snapshot:first-child {
		grid-row: span 2;
	}
	.snapshot a,
	.snapshot img {
		display: block;
	}
	.snapshot img {
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: contain;
	}
	.art-scene:global([data-art-pinned][data-pinned]) {
		scroll-margin-top: calc(var(--scene-top) - var(--scene-distance) * .22);
	}
	.art-scene:global([data-art-pinned]) .work-content {
		overflow: clip;
	}
	.art-scene:global([data-art-pinned]) .snapshot-gallery {
		--collage-height: var(--work-media-height);
		--collage-gap: clamp(0.75rem, 1.5vw, 1.5rem);
		position: relative;
		height: var(--collage-height);
		grid-template-columns: calc(var(--collage-height) * 16 / 9) calc(
				(var(--collage-height) - var(--collage-gap)) * 8 / 9
			) repeat(2, calc(var(--collage-height) * 16 / 9));
		grid-template-rows: repeat(2, minmax(0, 1fr));
		gap: var(--collage-gap);
		transform: translate3d(var(--art-x, 0px), 0, 0);
		will-change: transform;
	}
	.art-scene:global([data-art-pinned]) .snapshot {
		grid-row: 1 / -1;
		opacity: 1;
		transform: none;
	}
	.art-scene:global([data-art-pinned]) .snapshot:nth-child(1) {
		grid-column: 1;
	}
	.art-scene:global([data-art-pinned]) .snapshot:nth-child(2) {
		grid-column: 2;
		grid-row: 1;
	}
	.art-scene:global([data-art-pinned]) .snapshot:nth-child(3) {
		grid-column: 2;
		grid-row: 2;
	}
	.art-scene:global([data-art-pinned]) .snapshot:nth-child(4) {
		grid-column: 3;
	}
	.art-scene:global([data-art-pinned]) .snapshot:nth-child(5) {
		grid-column: 4;
	}
	.art-scene:global([data-art-pinned]) .snapshot a,
	.art-scene:global([data-art-pinned]) .snapshot img {
		height: 100%;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 5px;
	}

	/* Papers mirror About: reading on the left, a quiet title on the right. */
	.paper-scene .scene-pin {
		grid-template-columns: minmax(0, 0.62fr) minmax(0, 0.38fr);
		grid-template-rows: 1fr;
		column-gap: clamp(3rem, 7vw, 8rem);
	}
	.paper-scene .project-window {
		grid-column: 1;
		grid-row: 1;
	}
	.paper-heading {
		grid-column: 2;
		grid-row: 1;
	}
	.paper-heading .work-title {
		font-size: clamp(4rem, 8vw, 8rem);
	}
	.paper-title {
		margin: 0 0 1.5rem;
		font-size: clamp(1.8rem, 3.2vw, 3.25rem);
		font-weight: 300;
		line-height: 1.15;
		letter-spacing: -0.025em;
	}
	.paper-scene .entry-description {
		font-size: 0.95rem;
		line-height: 1.8;
		margin-bottom: 2rem;
	}

	.work-scene:global([data-pinned]) {
		height: calc(var(--scene-height) + var(--scene-distance));
		scroll-margin-top: calc(var(--scene-top) - var(--scene-distance) * 0.75);
	}
	.work-scene:global([data-pinned]) > .scene-pin {
		position: sticky;
		top: var(--scene-top);
		height: var(--scene-height);
		min-height: 0;
	}
	.game-scene:global([data-games-pinned]) {
		height: calc(var(--game-height) + var(--game-distance));
		scroll-margin-top: calc(var(--game-top) - var(--game-step) * 0.35);
	}
	.game-scene:global([data-games-pinned]) > .scene-pin {
		position: sticky;
		top: var(--game-top);
		height: var(--game-height);
		min-height: 0;
	}
	.game-scene:global([data-games-pinned]) .project-window,
	.game-scene:global([data-games-pinned]) .work-content {
		overflow: clip;
	}
	.game-scene:global([data-games-pinned]) .game-details-track,
	.game-scene:global([data-games-pinned]) .game-media-track {
		display: flex;
		align-items: start;
		gap: 4rem;
	}
	.game-scene:global([data-games-pinned]) .game-details-track {
		transform: translateX(var(--game-details-x, 0px));
	}
	.game-scene:global([data-games-pinned]) .game-media-track {
		transform: translateX(var(--game-media-x, 0px));
	}
	.game-scene:global([data-games-pinned]) .gallery-context,
	.game-scene:global([data-games-pinned]) .work-entry {
		flex: 0 0 100%;
		min-width: 0;
		box-sizing: border-box;
		margin: 0;
	}
	.game-scene:global([data-games-pinned]) .work-entry {
		scroll-margin-top: var(--game-top);
	}
	.game-scene:global([data-games-pinned]) .draw-title {
		color: rgba(var(--black), var(--game-ink, 1));
		-webkit-text-stroke: 0.7px rgba(var(--black), calc((1 - var(--game-ink, 1)) * 0.65));
	}

	/* Native flow keeps both projects readable on small screens and without motion. */
	.game-scene:not(:global([data-games-pinned])) .project-window,
	.game-scene:not(:global([data-games-pinned])) .game-details-track,
	.game-scene:not(:global([data-games-pinned])) .work-content,
	.game-scene:not(:global([data-games-pinned])) .game-media-track {
		display: contents;
	}
	.game-scene:not(:global([data-games-pinned])) .scene-pin {
		grid-template-rows: auto;
		row-gap: 2rem;
		padding-top: 4rem;
	}
	.game-scene:not(:global([data-games-pinned])) .gallery-context {
		grid-column: 1;
		grid-row: calc(var(--project-index) * 2 + 1);
	}
	.game-scene:not(:global([data-games-pinned])) .work-entry {
		grid-column: 1;
		grid-row: calc(var(--project-index) * 2 + 2);
	}
	.game-scene:not(:global([data-games-pinned])) .gallery-context:not(:first-child) {
		margin-top: 6rem;
	}

	@media (prefers-reduced-motion: no-preference) {
		.work-scene:global([data-scroll-scene]) .draw-title {
			color: rgba(var(--black), clamp(0, (var(--ink, 0) - 0.2) * 1.5, 1));
			-webkit-text-stroke: 0.7px rgba(var(--black), calc((1 - var(--ink, 0)) * 0.65));
		}
		.work-scene:global([data-scroll-scene]) .work-content,
		.work-scene:global([data-scroll-scene]) .project-window {
			opacity: clamp(0, var(--ink, 0) * 1.5, 1);
			/* Keep the reveal inside the scene padding so its paint bounds do not
			   make a fitting scene appear too tall for scroll pinning. */
			transform: translateY(calc((1 - var(--ink, 0)) * 20px));
		}
		.work-scene:global([data-scroll-scene]) .entry-content {
			clip-path: inset(0 calc((1 - var(--ink, 0)) * 100%) 0 0);
		}
		.work-scene:global([data-scroll-scene]) .snapshot {
			opacity: clamp(0, (var(--ink, 0) - var(--snapshot-order) * 0.1) * 2, 1);
			transform: translateY(
				calc((1 - clamp(0, (var(--ink, 0) - var(--snapshot-order) * 0.1) * 2, 1)) * 16px)
			);
		}
		.work-scene:global([data-scroll-scene]) :global([data-reveal]:focus-within) {
			--ink: 1 !important;
		}
	}
	@media (min-width: 721px) and (prefers-reduced-motion: no-preference) {
		.work-scene:global([data-work-ready]) .game-cover {
			width: min(100%, calc(var(--work-media-height) * 16 / 9));
			margin-inline: auto;
		}
	}
	@media (max-width: 720px) {
		.scene-pin,
		.paper-scene .scene-pin {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto;
			min-height: calc(100svh - 7rem);
			gap: 2rem;
			padding-block: 3rem;
		}
		.work-title {
			font-size: clamp(2.6rem, 10vw, 4.5rem);
		}
		.work-content {
			grid-row: 2;
		}
		.paper-heading {
			grid-column: 1;
			grid-row: 1;
		}
		.paper-scene .project-window {
			grid-column: 1;
			grid-row: 2;
		}
		.paper-heading .work-title {
			font-size: 3.6rem;
		}
		.project-meta {
			column-gap: 1rem;
		}
		.snapshot-gallery,
		.snapshot-gallery.study-gallery {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.snapshot:first-child {
			grid-row: auto;
			grid-column: 1 / -1;
		}
	}
</style>
