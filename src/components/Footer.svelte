<script>
	import XLink from './XLink.svelte';
	let { embedded = false } = $props();
	const today = new Date();
</script>

<footer class:embedded>
	<span class="copyright">&copy; {today.getFullYear()} Zice Wang. All rights reserved.</span>
	<div class="social-links">
		<XLink />
		<a href="/rss/" class="rss-link" aria-label="RSS subscription">
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				aria-hidden="true"
				><circle cx="5" cy="19" r="1.5" fill="currentColor" stroke="none" /><path
					d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"
					stroke-linecap="round"
				/></svg
			>
			<span>RSS</span>
		</a>
		<a href="https://github.com/ZiceWang" target="_blank">
			<span class="sr-only">Go to Zice Wang's GitHub profile</span>
			<svg viewBox="0 0 16 16" aria-hidden="true" width="32" height="32"
				><path
					fill="currentColor"
					d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"
				></path></svg
			>
		</a>
	</div>
</footer>

<style>
	footer {
		padding: 3rem 1rem 5rem;
		border-top: 1px solid rgba(var(--black), 8%);
		background: var(--surface-soft);
		color: rgb(var(--gray));
		text-align: center;
	}
	.social-links {
		display: flex;
		justify-content: center;
		gap: 1em;
		margin-top: 1em;
	}
	.rss-link {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.9rem;
	}
	.social-links a {
		text-decoration: none;
		color: rgb(var(--gray));
	}
	.social-links a:hover {
		color: var(--accent);
	}
	footer.embedded {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.75rem 0 0;
		background: transparent;
		font-size: 0.65rem;
		text-align: left;
	}
	.embedded .social-links {
		margin: 0;
		align-items: center;
	}
	.embedded .social-links :global(svg) {
		width: 18px;
		height: 18px;
	}
	.embedded .rss-link {
		font-size: 0.65rem;
	}
	@media (max-width: 420px) {
		footer.embedded {
			flex-wrap: wrap;
			row-gap: 0.75rem;
		}
	}
</style>
