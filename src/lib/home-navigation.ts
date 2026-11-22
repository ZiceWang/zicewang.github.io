export const homeSections = [
	{ id: 'intro', label: 'Home' },
	{ id: 'about', label: 'About' },
	{ id: 'works', label: 'Works' },
	{ id: 'writing', label: 'Writing' },
	{ id: 'contact', label: 'Contact' },
] as const;

type Options = { enabled: boolean; onChange: (id: string, progress: number, scrolled: boolean) => void };

// Keep native scrolling and anchor history; only observe the document's position.
export function trackHomeSections(header: HTMLElement, initial: Options) {
	let stop = () => {};
	function start(options: Options) {
		stop();
		if (!options.enabled) return;
		let frame = 0;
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
			options.onChange(active, distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0, scrollY > 24);
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};
		const observer = new ResizeObserver(schedule);
		observer.observe(document.body);
		observer.observe(header);
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		window.addEventListener('pageshow', schedule);
		schedule();
		stop = () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			window.removeEventListener('pageshow', schedule);
		};
	}
	start(initial);
	return { update: start, destroy: () => stop() };
}
