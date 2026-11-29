import { goto } from '$app/navigation';
import { navigating, page } from '$app/state';

export const homeSections = [
	{ id: 'intro', label: 'Home' },
	{ id: 'about', label: 'About' },
	{ id: 'works', label: 'Works' },
	{ id: 'writing', label: 'Writing' },
	{ id: 'contact', label: 'Contact' },
] as const;

type Options = {
	enabled: boolean;
	onChange: (id: string, progress: number, scrolled: boolean) => void;
};

export function navigateHomeSection(event: MouseEvent) {
	if (
		event.defaultPrevented ||
		event.button !== 0 ||
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey
	)
		return;
	const link = event.currentTarget as HTMLAnchorElement;
	const url = new URL(link.href);
	event.preventDefault();
	// The address can differ from the loaded route after a scroll update. Use
	// the actual address to decide whether this click needs a new history entry.
	return goto(url, { replace: url.href === location.href, reset: true });
}

// Observe native scrolling and replace the address without adding history entries.
export function trackHomeSections(header: HTMLElement, initial: Options) {
	let stop = () => {};
	function start(options: Options) {
		stop();
		if (!options.enabled) return;
		let frame = 0;
		let hashTimer: ReturnType<typeof setTimeout>;
		let pendingHash = '';
		let disposed = false;
		let syncingHash = false;
		let activeSection = homeSections[0].id as string;
		const syncHash = () => {
			if (pendingHash === activeSection) return;
			clearTimeout(hashTimer);
			pendingHash = activeSection;
			hashTimer = setTimeout(async () => {
				pendingHash = '';
				if (
					disposed ||
					syncingHash ||
					navigating.to ||
					document.documentElement.hasAttribute('data-fonts-loading')
				)
					return;
				const home = document.getElementById('home-page');
				if (!home || location.pathname !== '/') return;
				let anchor: HTMLElement | null = null;
				try {
					anchor = document.getElementById(decodeURIComponent(location.hash.slice(1)));
				} catch {
					/* Ignore malformed fragments. */
				}
				// Keep precise project/legacy anchors while reading their parent chapter.
				if (anchor?.closest('[data-home-section]')?.id === activeSection) return;
				const url = new URL(location.href);
				url.hash = activeSection;
				syncingHash = true;
				try {
					// Replace only the address: scrolling must not add history entries or jump to an anchor.
					await goto(url, { shallow: true, replace: true, reset: false, state: page.state });
				} finally {
					syncingHash = false;
				}
			}, 120);
		};
		const measure = () => {
			frame = 0;
			const sections = homeSections
				.map(({ id }) => document.getElementById(id))
				.filter((element): element is HTMLElement => element !== null);
			if (!sections.length) return;
			const headerHeight = header.getBoundingClientRect().bottom;
			const line = headerHeight + Math.max(0, innerHeight - headerHeight) * 0.28;
			let active = sections[0].id;
			for (const element of sections) {
				if (element.getBoundingClientRect().top <= line) active = element.id;
			}
			const distance = document.documentElement.scrollHeight - innerHeight;
			if (distance > 0 && scrollY >= distance - 2) active = sections.at(-1)!.id;
			activeSection = active;
			options.onChange(
				active,
				distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0,
				scrollY > 24,
			);
			syncHash();
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};
		const observer = new ResizeObserver(schedule);
		observer.observe(document.body);
		observer.observe(header);
		const fonts = new MutationObserver(schedule);
		fonts.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-fonts-loading'],
		});
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		window.addEventListener('pageshow', schedule);
		schedule();
		stop = () => {
			disposed = true;
			cancelAnimationFrame(frame);
			clearTimeout(hashTimer);
			observer.disconnect();
			fonts.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			window.removeEventListener('pageshow', schedule);
		};
	}
	start(initial);
	return { update: start, destroy: () => stop() };
}
