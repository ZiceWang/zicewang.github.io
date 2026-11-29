<script lang="ts">
	import Seo from '../components/Seo.svelte';
	import FormattedDate from '../components/FormattedDate.svelte';
	import Portfolio from '../components/Portfolio.svelte';
	import Footer from '../components/Footer.svelte';
	import { drawIn } from '../lib/draw-in';
	import { aboutScroll, scrollToAbout } from '../lib/about-scroll';
	import { navigateHomeSection } from '../lib/home-navigation';
	import { afterNavigate } from '$app/navigation';
	import { onDestroy } from 'svelte';
	let aboutAnchorFrame = 0;
	afterNavigate(navigation => {
		if (navigation.type === 'popstate' || navigation.shallow) return;
		cancelAnimationFrame(aboutAnchorFrame);
		aboutAnchorFrame = requestAnimationFrame(() => {
			const target = document.getElementById(location.hash.slice(1));
			if (target?.closest('#about')) scrollToAbout(target);
		});
	});
	onDestroy(() => { if (typeof window !== 'undefined') cancelAnimationFrame(aboutAnchorFrame); });
	import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';
	let { data } = $props();
</script>

<Seo title={SITE_TITLE} description={SITE_DESCRIPTION} />

<main id="home-page" class="home" lang="en">
	<section
		id="intro"
		class="hero"
		data-home-section
		aria-labelledby="home-title"
		data-travel="0.8"
		use:drawIn
	>
		<div class="scene-pin">
			<div class="hero-main">
				<div class="identity">
					<div class="construction" data-reveal=".05,.7" aria-hidden="true">
						<svg viewBox="0 0 320 260" fill="none">
							<path class="construction-grid" d="M0 130H320M160 0V260M36 6L284 254M36 254L284 6" />
							<circle class="construction-circle" cx="160" cy="130" r="106" />
							<path class="construction-arc" pathLength="1" d="M54 130a106 106 0 0 1 212 0" />
							<path
								class="construction-mark"
								pathLength="1"
								d="M97 146l40-53 41 66 43-66M97 170h124"
							/>
							<path class="construction-ticks" d="M48 130h12M260 130h12M160 18v12M160 230v12" />
						</svg>
					</div>
					<h1 id="home-title" class="brand-title draw-title" data-reveal="0,.44">
						Zice Wang<span class="name-dot">.</span>
					</h1>
					<p class="hero-alias" data-reveal=".04,.35">
						<span class="chinese-name" lang="zh-Hans">汪子策</span>
						<span aria-hidden="true"> · </span>Also known as <strong>Reyless</strong>
					</p>
				</div>
				<div class="hero-aside">

					<p class="hero-note" data-reveal=".12,.48">AI research, art, music &amp; games.</p>
					<p class="hero-description" data-reveal=".26,.7">
						I'm an undergraduate at Northeastern University in China, interested in AI and model
						interpretability.
					</p>
					<p class="hero-creative" data-reveal=".38,.8">
						I'm also an amateur artist, indie game developer, and hobbyist technical artist (TA). I
						draw, paint, and make music.
					</p>
				</div>
			</div>
			<div class="hero-foot draw-rule">
				<p>Multimodal AI <span>/</span> Interpretability <span>/</span> Generative models</p>
				<a class="scroll-link" href="/#about" onclick={navigateHomeSection}
					>Scroll to explore <span aria-hidden="true" class="scroll-mark"></span></a
				>
			</div>
		</div>
	</section>

	<section id="about" class="home-section about" data-home-section aria-labelledby="about-title" use:aboutScroll>
		<div class="scene-pin">
			<div class="section-rail">
				<p class="eyebrow">A little context</p>
				<h2 id="about-title" class="draw-title" data-reveal="0,.3">About</h2>
				<div class="cv-link-wrap">
					<a class="text-link" href="/about/">More about me &amp; CV</a>
					<svg class="cv-arrow" viewBox="0 0 340 230" fill="none" aria-hidden="true">
						<path class="arrow-coil" visibility="hidden" d="M310 190 C292 164 264 158 242 168 C213 182 217 214 246 206 C281 196 277 146 239 129 C210 116 171 135 169 164 C167 187 196 195 212 178 C245 142 213 83 182 59 C158 40 133 29 107 11" />
						<path class="arrow-tip" visibility="hidden" d="M107 11 Q104 22 108 34" />
						<path class="arrow-tip" visibility="hidden" d="M107 11 Q119 17 132 16" />
					</svg>
				</div>
			</div>
			<div class="section-content about-content">
				<article class="about-panel" data-about-panel="0" aria-label="Introduction">
					<p class="about-lede" data-reveal=".1,.4">Hi, I'm Zice.<br />You may also know me as Reyless.</p>
					<p class="about-copy" data-reveal=".25,.62">I'm an undergraduate at Northeastern University in China, exploring AI and creative expression. This is where I share my research, things I build, and work in progress.</p>
				</article>
				<article id="interests" class="about-panel interest-row" data-about-panel="1" aria-labelledby="research-title">
					<p class="interest-index">01 / Research</p>
					<h3 id="research-title">Understanding things.</h3>
					<p class="interest-topics">Multimodal learning, large language models, interpretability, and generative AI.</p>
					<p>Understanding representations, tracing evidence, and connecting vision with language. I'm also a math enthusiast, with most of that curiosity tied to models.</p>
				</article>
				<article id="creative-practice" class="about-panel interest-row" data-about-panel="2" aria-labelledby="creative-title">
					<p class="interest-index">02 / Creative practice</p>
					<h3 id="creative-title">Making things.</h3>
					<p>I'm an amateur artist, indie game developer, and hobbyist technical artist (TA). I draw, paint, and make music.</p>
				</article>
			</div>
		</div>
	</section>

	<section id="works" class="works-section" data-home-section aria-labelledby="works-title">
		<Portfolio />
	</section>

	<section
		id="writing"
		class="home-section writing"
		data-home-section
		aria-labelledby="writing-title"
		data-travel="1.3"
		use:drawIn
	>
		<div class="scene-pin">
			<div class="section-rail">
				<p class="eyebrow">Notes &amp; technical traces</p>
				<h2 id="writing-title" class="draw-title" data-reveal="0,.32">Writing</h2>
				<p data-reveal=".08,.38">Research notes, things I've built, and ideas worth keeping.</p>
				<a class="text-link archive-link" href="/blog/">Browse all writing</a>
			</div>
			<div class="section-content">
				{#if data.posts.length}
					<ol class="post-list">
						{#each data.posts.slice(0, 4) as post, index}
							<li class="post-row" data-reveal={`${0.12 + index * 0.14},${0.46 + index * 0.14}`}>
								<a href={`/blog/${post.id}/`}>
									<p class="post-date"><FormattedDate date={post.pubDate} /></p>
									<h3>{@html post.titleHtml}</h3>
									<p class="post-description">{post.description}</p>
									<span class="post-read">Read note</span>
								</a>
							</li>
						{/each}
					</ol>
				{:else}<p class="empty">New notes will appear here.</p>{/if}
			</div>
		</div>
	</section>

	<section
		id="contact"
		class="home-section contact"
		data-home-section
		aria-labelledby="contact-title"
		use:drawIn={{ pin: false }}
	>
		<div class="scene-pin">
			<div class="section-rail">
				<p class="eyebrow">Elsewhere on the web</p>
				<h2 id="contact-title" class="draw-title" data-reveal="0,.32">Let's talk.</h2>
			</div>
			<div class="section-content">
				<p class="contact-note" data-reveal=".1,.45">
					A research idea, a creative project,<br />or just a conversation.
				</p>
				<div class="contact-links" data-reveal=".3,.85">
					<a href="https://x.com/zicewang" target="_blank" rel="noreferrer"
						><span>X</span><span class="link-detail">Get in touch</span></a
					>
					<a href="https://github.com/ZiceWang" target="_blank" rel="noreferrer"
						><span>GitHub</span><span class="link-detail">Code &amp; experiments</span></a
					>
					<a href="/rss/"><span>RSS</span><span class="link-detail">Follow new writing</span></a>
				</div>
			</div>
			<Footer embedded />
		</div>
	</section>
</main>

<style>
	@media (prefers-reduced-motion: no-preference) {
		:global(html:has(.home)) {
			scroll-behavior: smooth;
		}
	}
	.home {
		box-sizing: border-box;
		width: 100%;
		max-width: none;
		padding: 0 clamp(1.25rem, 4vw, 3rem);
	}
	.home section {
		scroll-margin-top: 7rem;
	}
	.home > section + section {
		margin-top: clamp(6rem, 16vh, 12rem);
	}
	.hero {
		min-height: calc(100svh - 5rem);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding-top: clamp(3.5rem, 8vh, 7rem);
		padding-bottom: 2rem;
		box-sizing: border-box;
	}
	.hero-main {
		display: grid;
		grid-template-columns: 1fr;
		gap: clamp(2rem, 5vw, 5rem);
		align-items: start;
		padding-bottom: clamp(3rem, 7vh, 6rem);
	}
	.eyebrow {
		margin: 0 0 1.5rem;
		color: rgb(var(--gray));
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}
	.brand-title {
		width: max-content;
		max-width: 100%;
		margin: 0;
		font-size: clamp(2.8rem, 20.5vw, 22rem);
		white-space: nowrap;
		line-height: 0.85;
		letter-spacing: -0.055em;
	}
	.identity { position: relative; min-width: 0; }
	.name-dot {
		color: var(--accent);
	}
	.hero-aside {
		display: grid;
		grid-template-columns: .75fr 1fr 1fr;
		gap: clamp(2rem, 4vw, 5rem);
		align-items: start;
		width: 100%;
	}
	.construction {
		position: absolute;
		top: -.5rem;
		right: 0;
		width: clamp(4rem, 6vw, 6rem);
		margin: 0;
		color: var(--accent);
	}
	.construction svg {
		width: 100%;
		display: block;
		overflow: visible;
	}
	.construction-grid {
		stroke: currentColor;
		stroke-width: 0.6;
		opacity: 0.18;
	}
	.construction-circle {
		stroke: currentColor;
		stroke-width: 0.7;
		opacity: 0.32;
	}
	.construction-arc {
		stroke: currentColor;
		stroke-width: 1.4;
	}
	.construction-mark {
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.construction-ticks {
		stroke: currentColor;
		stroke-width: 1;
		opacity: 0.7;
	}
	.hero-note {
		margin: 0 0 1rem;
		font-size: clamp(1.4rem, 2.2vw, 2rem);
		line-height: 1.3;
		color: rgb(var(--black));
	}
	.hero-description {
		max-width: none;
		margin: 0;
		font-size: 0.95rem;
		color: rgb(var(--gray));
		line-height: 1.7;
	}
	.hero-foot {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		padding-top: 1.5rem;
	}
	.hero-foot p {
		margin: 0;
		font-size: 0.7rem;
		color: rgb(var(--gray));
	}
	.hero-foot p span {
		margin: 0 0.5rem;
		color: var(--accent);
	}
	.scroll-link {
		display: inline-flex;
		gap: 1rem;
		align-items: center;
		color: rgb(var(--gray-dark));
		font-size: 0.75rem;
		text-decoration: none;
		white-space: nowrap;
	}
	.scroll-mark {
		display: inline-block;
		height: 1.75rem;
		width: 1px;
		background: linear-gradient(var(--accent), transparent);
	}
	.home-section {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 0.38fr) minmax(0, 0.62fr);
		gap: clamp(2rem, 7vw, 7rem);
		padding: clamp(5rem, 10vw, 9rem) 0;
		border-bottom: 1px solid rgba(var(--black), 10%);
	}
	.section-rail {
		align-self: start;
		position: sticky;
		top: 7.5rem;
	}
	.section-rail h2 {
		width: fit-content;
		margin: 0 0 1.5rem;
		font-size: clamp(3.3rem, 6.8vw, 6.25rem);
		line-height: 1;
		letter-spacing: -0.045em;
	}
	.section-rail > p:not(.eyebrow) {
		max-width: 27ch;
		color: rgb(var(--gray));
		font-size: 0.95rem;
		line-height: 1.7;
		margin: 0 0 1.75rem;
	}
	.text-link {
		font-size: 0.85rem;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.35em;
	}
	.section-content {
		min-width: 0;
	}
	.post-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.post-row {
		position: relative;
		border-top: 1px solid rgba(var(--black), 14%);
	}
	.post-row:last-child {
		border-bottom: 1px solid rgba(var(--black), 14%);
	}
	.post-row::before {
		position: absolute;
		content: '';
		inset: -1px 0 auto;
		height: 1px;
		background: var(--accent);
		transform: scaleX(0);
		transform-origin: left;
		transition: transform 450ms ease;
	}
	.post-row:hover::before,
	.post-row:focus-within::before {
		transform: scaleX(1);
	}
	.post-row a {
		display: block;
		padding: 1.5rem 0 2rem;
		color: inherit;
		text-decoration: none;
	}
	.post-date {
		margin: 0 0 0.8rem;
		color: rgb(var(--gray));
		font-size: 0.72rem;
		font-variant-numeric: tabular-nums;
	}
	.post-row h3 {
		margin: 0 0 0.75rem;
		font-size: clamp(1.9rem, 3.2vw, 3rem);
		line-height: 1.15;
		letter-spacing: -0.02em;
		transition: color 180ms ease;
	}
	.post-row a:hover h3 {
		color: var(--accent);
	}
	.post-description {
		margin: 0 0 1.25rem;
		font-size: 0.95rem;
		line-height: 1.6;
		color: rgb(var(--gray));
		max-width: 52ch;
	}
	.post-read {
		font-size: 0.72rem;
		color: var(--accent);
	}
	.about-lede {
		margin: -0.2rem 0 1.75rem;
		color: rgb(var(--black));
		font-size: clamp(1.7rem, 3vw, 2.7rem);
		line-height: 1.3;
		letter-spacing: -0.025em;
	}
	.about-copy {
		margin: 0 0 2.5rem;
		font-size: 1rem;
		line-height: 1.8;
		max-width: 52ch;
	}
	.about-content { display: grid; gap: 4rem; }
	.cv-link-wrap { position: relative; width: fit-content; }
	.cv-arrow { display: none; position: absolute; top: calc(100% + .4rem); left: var(--cv-arrow-left, 0px); width: var(--cv-arrow-width, 0px); height: auto; aspect-ratio: 34 / 23; overflow: visible; pointer-events: none; color: var(--accent); }
	.about:global([data-pinned]) .cv-arrow { display: block; }
	.cv-arrow path { stroke: currentColor; stroke-width: var(--cv-arrow-stroke, 1.8); stroke-linecap: round; stroke-linejoin: round; }
	.about-panel { min-width: 0; scroll-margin-top: 7rem; }
	.about:global([data-pinned]) { scroll-margin-top: calc(var(--scene-top) - var(--about-step) * .3); }
	.about:global([data-pinned]) .about-content { gap: 0; align-items: center; }
	.about:global([data-pinned]) .about-panel { grid-area: 1 / 1; opacity: var(--panel-opacity, 0); transform: translateY(var(--panel-y, 0px)); }
	.about:global([data-pinned]) .about-copy { margin-bottom: 0; }
	.interest-row { position: relative; padding-top: 1.5rem; }
	.interest-row::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 1px; background: rgba(var(--black), .14); transform-origin: left; }
	.interest-row h3 { font-size: clamp(1.7rem, 2.8vw, 2.4rem); line-height: 1.2; letter-spacing: -.025em; margin: 0 0 1rem; }
	.interest-row p { margin: 0; font-size: .95rem; line-height: 1.75; color: rgb(var(--gray)); max-width: 54ch; }
	.interest-row .interest-index { font-size: .65rem; text-transform: uppercase; letter-spacing: .12em; color: var(--accent); margin-bottom: 1rem; }
	.interest-row .interest-topics { color: rgb(var(--gray-dark)); margin-bottom: .75rem; }
	@media (prefers-reduced-motion: no-preference) {
		.about:global([data-pinned]) .interest-row::before { transform: scaleX(var(--panel-opacity, 0)); }
	}
	.contact {
		border-bottom: none;
		min-height: min(40rem, 75svh);
		box-sizing: border-box;
		align-content: center;
	}
	.contact-note {
		margin: -0.2rem 0 2rem;
		font-size: clamp(1.4rem, 2.5vw, 2rem);
		line-height: 1.4;
	}
	.contact-links {
		border-top: 1px solid rgba(var(--black), 14%);
	}
	.contact-links a {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
		border-bottom: 1px solid rgba(var(--black), 14%);
		padding: 1rem 0;
		text-decoration: none;
	}
	.contact-links a > span:first-child {
		font-family: var(--font-outfit);
		font-weight: 700;
		font-size: 1.35rem;
	}
	.link-detail {
		color: rgb(var(--gray));
		font-size: 0.8rem;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 5px;
	}
	.draw-title {
		position: relative;
	}
	.draw-rule::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 1px;
		background: rgba(var(--black), 15%);
		transform-origin: left;
	}

	@media (max-width: 1000px) {
		.hero-main {
			grid-template-columns: 1fr;
			gap: 2rem;
		}
		.home-section {
			gap: 3rem;
		}
	}
	@media (max-width: 720px) {
		.cv-arrow { display: none; }
		.home section {
			scroll-margin-top: 8.5rem;
		}
		.hero {
			min-height: calc(100svh - 7rem);
			padding-top: 3rem;
			padding-bottom: 1.5rem;
		}
		.hero-main {
			grid-template-columns: 1fr;
			gap: 2.5rem;
			padding-bottom: 2.5rem;
		}
		.brand-title {
			font-size: clamp(2.8rem, 19vw, 8.5rem);
		}
		.hero-aside {
			grid-template-columns: 1fr;
			gap: 1.5rem;
		}
		.construction {
			display: none;
		}
		.hero-note {
			font-size: 1.4rem;
		}
		.hero-description {
			max-width: none;
			font-size: 0.9rem;
		}
		.hero-foot {
			align-items: end;
			gap: 1rem;
		}
		.hero-foot p {
			max-width: 22ch;
			font-size: 0.65rem;
		}
		.hero-foot p span {
			margin-inline: 0.2rem;
		}
		.scroll-link {
			font-size: 0.65rem;
			gap: 0.7rem;
		}
		.home-section {
			grid-template-columns: 1fr;
			gap: 2.5rem;
			padding-block: 4.5rem;
		}
		.section-rail {
			position: static;
		}
		.section-rail h2 {
			font-size: 3.6rem;
			margin-bottom: 1rem;
		}
		.section-rail > p:not(.eyebrow) {
			max-width: 38ch;
			margin-bottom: 1rem;
		}
		.eyebrow {
			margin-bottom: 1rem;
			font-size: 0.65rem;
		}
		.post-row h3 {
			font-size: 2rem;
		}
		.about-lede {
			font-size: 1.9rem;
		}
		.contact {
			min-height: 0;
		}
	}
	@media (max-width: 380px) {
		.hero-foot {
			align-items: start;
		}
	}

	/* Scene height gives scrolling a timeline. The document still scrolls natively. */
	.hero {
		display: block;
		min-height: 0;
		padding: 0;
	}
	.scene-pin {
		box-sizing: border-box;
	}
	.hero > .scene-pin {
		min-height: calc(100svh - 5rem);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: clamp(3rem, 7vh, 5rem) 0 2rem;
	}
	.home-section {
		display: block;
		padding: 0;
		min-height: 0;
	}
	.home-section > .scene-pin {
		display: grid;
		grid-template-columns: minmax(0, 0.38fr) minmax(0, 0.62fr);
		gap: clamp(2rem, 7vw, 7rem);
		padding: clamp(4rem, 6vw, 6rem) 0;
		align-content: center;
	}
	.home-section:not(.about) > .scene-pin {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: clamp(8rem, 20vh, 13rem) minmax(0, 1fr);
		min-height: calc(100svh - 5rem);
		gap: clamp(1.5rem, 3vh, 3rem);
		padding: clamp(1.5rem, 3vh, 3rem) 0;
		align-content: stretch;
	}
	.home-section:not(.about) .section-rail {
		position: static;
		width: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, .65fr);
		column-gap: 3rem;
		align-content: start;
	}
	.home-section:not(.about) .section-rail .eyebrow { grid-column: 1 / -1; margin-bottom: .6rem; }
	.home-section:not(.about) .section-rail h2 { margin: 0; }
	.home-section:not(.about) .section-rail > p:not(.eyebrow) { grid-column: 2; grid-row: 2; max-width: 44ch; margin: 0; }
	.home-section:not(.about) .section-rail .text-link { grid-column: 2; margin-top: .6rem; justify-self: start; }
	.writing .post-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(2rem, 4vw, 5rem); height: 100%; }
	.writing .post-row { min-width: 0; border-bottom: 1px solid rgba(var(--black), .14); }
	.writing .post-row a { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; }
	.writing .post-read { margin-top: auto; }
	.contact .section-content { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(2rem, 5vw, 6rem); align-items: center; }
	.home-section.contact > .scene-pin {
		grid-template-rows: auto minmax(0, 1fr) auto;
		min-height: var(--scene-height, calc(100svh - var(--header-height, 5rem)));
	}
	.home #contact { scroll-margin-top: var(--scene-top, 5rem); }
	.contact .section-rail #contact-title {
		grid-column: 1 / -1;
		font-size: clamp(2.8rem, 22vw, 42rem);
		font-weight: 300;
		line-height: .85;
		letter-spacing: -.055em;
		white-space: nowrap;
	}
	section:global([data-pinned]) {
		height: calc(var(--scene-height) + var(--scene-distance));
		scroll-margin-top: calc(var(--scene-top) - var(--scene-distance) * 0.85);
	}
	section:global([data-pinned]) > .scene-pin {
		position: sticky;
		top: var(--scene-top);
		height: var(--scene-height);
		min-height: 0;
	}
	section:global([data-pinned]) .section-rail {
		position: static;
	}
	@media (prefers-reduced-motion: no-preference) {
		section:global([data-scroll-scene]) .draw-title {
			color: rgba(var(--black), clamp(0, (var(--ink, 0) - 0.32) * 1.55, 1));
			-webkit-text-stroke: 0.7px rgba(var(--black), calc((1 - var(--ink, 0)) * 0.65));
		}
		section:global([data-scroll-scene]) .draw-title::after {
			content: '';
			position: absolute;
			inset: auto 0 -0.1em;
			height: 1px;
			pointer-events: none;
			background: var(--accent);
			transform-origin: left;
			transform: scaleX(clamp(0, var(--ink, 0) * 2.5, 1));
			opacity: calc((1 - var(--ink, 0)) * 0.55);
		}
		section:global([data-scroll-scene])
			:global([data-reveal]):not(.draw-title):not(.construction):not(.post-row) {
			opacity: var(--ink, 0);
			transform: translateY(calc((1 - var(--ink, 0)) * 26px));
		}
		section:global([data-scroll-scene]) :global([data-unrevealed]) {
			pointer-events: none;
		}
		section:global([data-scroll-scene]) .post-row {
			border-color: transparent;
		}
		section:global([data-scroll-scene]) .post-row a {
			opacity: clamp(0, (var(--ink, 0) - 0.15) * 1.2, 1);
			transform: translateY(calc((1 - var(--ink, 0)) * 22px));
			clip-path: inset(0 calc((1 - var(--ink, 0)) * 100%) 0 0);
		}
		section:global([data-scroll-scene]) .post-row::after {
			content: '';
			position: absolute;
			inset: 0 0 auto;
			height: 1px;
			background: color-mix(in srgb, var(--accent) 45%, transparent);
			transform-origin: left;
			transform: scaleX(clamp(0, var(--ink, 0) * 3, 1));
		}
		section:global([data-scroll-scene]) .construction-arc,
		section:global([data-scroll-scene]) .construction-mark {
			stroke-dasharray: 1;
			stroke-dashoffset: calc(1 - var(--ink, 0));
		}
		section:global([data-scroll-scene]) .draw-rule::before {
			transform: scaleX(clamp(0, var(--scene-progress, 0) * 3 + 0.2, 1));
		}
	}
	@media (max-width: 720px) {
		.hero > .scene-pin {
			min-height: calc(100svh - 7rem);
			padding-top: 3rem;
			padding-bottom: 1.5rem;
		}
		.home-section > .scene-pin {
			grid-template-columns: 1fr;
			gap: 2.5rem;
			padding-block: 4.5rem;
		}
		.home-section:not(.about) > .scene-pin { grid-template-rows: auto; min-height: calc(100svh - 7rem); }
		.home-section:not(.about) .section-rail { grid-template-columns: 1fr; row-gap: 1rem; }
		.home-section:not(.about) .section-rail > p:not(.eyebrow),
		.home-section:not(.about) .section-rail .text-link { grid-column: 1; grid-row: auto; }
		.writing .post-list, .contact .section-content { grid-template-columns: 1fr; height: auto; }
	}
	@media (prefers-reduced-motion: reduce) {
		.post-row::before,
		.post-row h3 {
			transition: none;
		}
	}

	section:global([data-scroll-scene]) :global([data-reveal]:focus-within) {
		--ink: 1 !important;
	}

	.hero-alias {
		margin: 1.5rem 0 0 0.3rem;
		color: rgb(var(--gray));
		font-size: 0.85rem;
		letter-spacing: 0.02em;
	}
	.hero-alias strong {
		color: var(--accent);
		font-weight: 700;
	}
	.hero-alias .chinese-name {
		color: var(--accent);
		letter-spacing: .08em;
		white-space: nowrap;
	}

	.hero-creative {
		max-width: none;
		margin: 0;
		color: rgb(var(--gray));
		font-size: 0.95rem;
		line-height: 1.7;
	}
	@media (min-width: 721px) and (max-height: 760px) {
		.hero-note {
			font-size: 1.4rem;
		}
		.hero-description,
		.hero-creative {
			font-size: 0.85rem;
			line-height: 1.6;
		}
		.hero-main {
			padding-bottom: 2rem;
		}
		.hero > .scene-pin {
			padding-top: 2.5rem;
			padding-bottom: 1.5rem;
		}
	}
</style>
