<script lang="ts">
	import '../styles/global.css';
	import 'katex/dist/katex.min.css';
	import outfitBold from '@fontsource/outfit/files/outfit-latin-700-normal.woff2?url';
	import outfitLight from '@fontsource/outfit/files/outfit-latin-300-normal.woff2?url';
	import atkinsonRegular from '../assets/fonts/atkinson-regular.woff?url';
	import atkinsonBold from '../assets/fonts/atkinson-bold.woff?url';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import Header from '../components/Header.svelte';
	import Footer from '../components/Footer.svelte';
	import ScrollRail from '../components/ScrollRail.svelte';
	import { scrollToGame } from '../lib/game-scroll';
	import { scrollToAbout } from '../lib/about-scroll';
	let { children } = $props();

	onMount(() => {
		let disposed = false;
		let frame = 0;
		const reveal = () => delete document.documentElement.dataset.fontsLoading;

		async function prepareFonts() {
			try {
				await Promise.allSettled([
					document.fonts.load('400 1em Atkinson'),
					document.fonts.load('700 1em Atkinson'),
					document.fonts.load('700 1em Outfit', 'Zice Wang'),
					document.fonts.load('300 1em Outfit', 'Zice Wang'),
				]);
				await document.fonts.ready;
			} finally {
				// Let layout settle with the final fonts before revealing the page.
				if (!disposed)
					frame = requestAnimationFrame(() => {
						frame = requestAnimationFrame(() => {
							// Scene heights depend on the final fonts. Restore an initial deep link
							// only after those heights settle, before the page becomes visible.
							const target = document.getElementById(location.hash.slice(1));
							if (location.pathname === '/' && target?.closest('#home-page')) {
									if (!scrollToGame(target) && !scrollToAbout(target)) target.scrollIntoView({ behavior: 'instant' });
							}
							reveal();
						});
					});
			}
		}

		void prepareFonts();
		return () => {
			disposed = true;
			cancelAnimationFrame(frame);
			reveal();
		};
	});
</script>

<svelte:head>
	<link rel="preload" href={outfitBold} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={outfitLight} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={atkinsonRegular} as="font" type="font/woff" crossorigin="anonymous" />
	<link rel="preload" href={atkinsonBold} as="font" type="font/woff" crossorigin="anonymous" />
</svelte:head>

<Header />
{@render children()}
{#if page.url.pathname !== '/'}<Footer />{/if}
{#if page.url.pathname === '/'}<ScrollRail />{/if}
