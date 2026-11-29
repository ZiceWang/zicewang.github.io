<script lang="ts">
	import { page } from '$app/state';
	import ThemeToggle from './ThemeToggle.svelte';
	import XLink from './XLink.svelte';
	import { homeSections, navigateHomeSection, trackHomeSections } from '../lib/home-navigation';
	const section = $derived(page.url.pathname.split('/').filter(Boolean)[0] ?? '');
	let activeHomeSection = $state('intro');
	let progress = $state(0);
	let headerRevealed = $state(false);
	function updateHome(id: string, value: number, scrolled: boolean) {
		activeHomeSection = id;
		progress = value;
		headerRevealed = scrolled;
	}
</script>

<header
	class="site-header"
	class:home-header={section === ''}
	class:header-at-top={section === '' && !headerRevealed}
	use:trackHomeSections={{ enabled: section === '', onChange: updateHome }}
>
	<nav aria-label={section === '' ? 'Homepage sections' : 'Main navigation'}>
		<h2><a href="/">Reyless</a></h2>
		{#if section === ''}
			<div class="internal-links home-links">
				{#each homeSections as item}
					<a
						href={`/#${item.id}`}
						onclick={navigateHomeSection}
						class:active={activeHomeSection === item.id}
						aria-current={activeHomeSection === item.id ? 'location' : undefined}>{item.label}</a
					>
				{/each}
			</div>
		{:else}
			<div class="internal-links">
				<a href="/" class:active={section === ''} aria-current={section === '' ? 'page' : undefined}
					>Home</a
				>
				<a
					href="/blog/"
					class:active={section === 'blog'}
					aria-current={section === 'blog' ? 'page' : undefined}>Blog</a
				>
				<a
					href="/about/"
					class:active={section === 'about'}
					aria-current={section === 'about' ? 'page' : undefined}>About</a
				>
			</div>
		{/if}
		<div class="social-links">
			<ThemeToggle />
			<span class="x-link"><XLink /></span>
			<a class="github-link" href="https://github.com/ZiceWang" target="_blank">
				<span class="sr-only">Go to Zice Wang's GitHub profile</span>
				<svg viewBox="0 0 16 16" aria-hidden="true" width="32" height="32"
					><path
						fill="currentColor"
						d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"
					></path></svg
				>
			</a>
		</div>
	</nav>
	{#if section === ''}<div class="reading-progress" aria-hidden="true">
			<span style:transform={`scaleX(${progress})`}></span>
		</div>{/if}
</header>

<style>
	header {
		--header-muted: color-mix(in srgb, rgb(var(--black)) 60%, var(--paper));
		position: sticky;
		top: 0;
		z-index: 10;
		margin: 0;
		padding: 0 clamp(1rem, 4vw, 3rem);
		background: transparent;
		backdrop-filter: none;
		color: var(--header-muted);
		border-bottom: 1px solid transparent;
		transition: opacity 180ms ease;
	}
	:global(html[data-js]) .home-header.header-at-top {
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	@media (prefers-reduced-motion: reduce) {
		header { transition: none; }
	}
	h2 {
		margin: 0;
		font-size: 1em;
	}

	h2 a {
		white-space: nowrap;
		font-family: var(--font-outfit);
		font-weight: 300;
		text-decoration: none;
	}
	nav {
		gap: 0.5rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	nav a {
		display: inline-block;
		padding: 0.95rem 0.5rem;
		color: var(--header-muted);
		border-bottom: 2px solid transparent;
		text-decoration: none;
		transition:
			color 160ms ease,
			border-color 160ms ease;
	}
	nav a.active {
		color: color-mix(in srgb, rgb(var(--black)) 72%, var(--paper));
		text-decoration: none;
		border-bottom-color: color-mix(in srgb, var(--accent) 40%, transparent);
	}
	nav a:hover,
	nav a:focus-visible {
		color: var(--accent);
		text-decoration: none;
		border-bottom-color: var(--accent);
	}
	.social-links,
	.social-links a {
		display: flex;
		align-items: center;
	}
	.internal-links {
		display: flex;
	}
	.home-links {
		gap: clamp(0.1rem, 1.3vw, 1.2rem);
	}
	.home-links a {
		font-size: 0.8rem;
	}
	.reading-progress {
		position: absolute;
		inset: 0 0 auto;
		height: 1px;
		pointer-events: none;
		opacity: .3;
	}
	.reading-progress span {
		display: block;
		height: 100%;
		background: var(--accent);
		transform-origin: left;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -3px;
	}
	.social-links {
		gap: 0.5rem;
	}
	.social-links :global(.theme-toggle) {
		background: transparent;
		border-color: transparent;
		color: inherit;
	}
	.social-links :global(.theme-toggle:hover),
	.social-links :global(.theme-toggle:focus-visible) {
		color: var(--accent);
	}
	.social-links :global(svg) {
		width: 1.25rem;
		height: 1.25rem;
	}
	@media (max-width: 720px) {
		.home-header nav {
			flex-wrap: wrap;
			padding-top: 0.35rem;
		}
		.home-header h2 {
			flex: 1;
		}
		.home-header .social-links {
			order: 0;
		}
		.home-links {
			order: 1;
			width: 100%;
			justify-content: space-between;
		}
		.home-links a {
			padding: 0.65rem 0.15rem;
			font-size: 0.72rem;
		}
		.social-links .github-link,
		.social-links .x-link {
			display: none;
		}
	}
	@media (max-width: 380px) {
		header {
			padding-inline: 0.75rem;
		}
		nav {
			gap: 0.25rem;
		}
		nav a {
			padding-inline: 0.35rem;
			font-size: 0.9em;
		}
	}
</style>
