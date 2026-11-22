export interface PortfolioImage {
	src: string;
	alt: string;
	caption: string;
	width: number;
	height: number;
}

export interface PortfolioEntry {
	id?: string;
	title: string;
	meta: string;
	description?: string;
	authors?: string;
	href?: string;
	linkLabel?: string;
	links?: { label: string; href: string }[];
	image?: string;
	imageAlt?: string;
	imageWidth?: number;
	imageHeight?: number;
	imagePreview?: boolean;
	logo?: string;
	recognition?: string;
	status?: string;
	note?: string;
	gallery?: PortfolioImage[];
	audio?: string;
	video?: string;
	poster?: string;
}

export interface PortfolioCategory {
	id: 'papers' | 'art' | 'music' | 'games';
	title: string;
	description: string;
	emptyLabel: string;
	pendingLabel?: string;
	note?: string;
	entries: PortfolioEntry[];
}

// Add real work and local media paths here as selections become available.
export const portfolio: PortfolioCategory[] = [
	{
		id: 'papers',
		title: 'Papers',
		description: 'Research on how models represent information and use evidence.',
		emptyLabel: 'More research to come',
		entries: [
			{
				title: 'Learning Dynamic Evidence Routes for Vision Transformer Probing',
				meta: 'NeurIPS 2026 · First author',
				authors: 'Zice Wang · Zhenyu Zhang',
				description:
					'SSMProbe makes a frozen vision transformer’s readout inspectable: learning a route through patch tokens, then tracing how a state-space decoder weights the routed evidence.',
				href: 'https://neurips.cc/virtual/2026/loc/sydney/poster/156006',
				linkLabel: 'View publication',
				links: [
					{ label: 'arXiv', href: 'https://arxiv.org/abs/2605.00915' },
					{ label: 'GitHub', href: 'https://github.com/ZiceWang/SSMProbe' },
				],
			},
		],
	},
	{
		id: 'art',
		title: 'Art',
		description: '3D scenes, drawing, painting, and visual experiments.',
		emptyLabel: 'Selected studies',
		entries: [
			{
				title: 'Small experiments',
				meta: 'Personal studies · 3D & technical art',
				description: 'A few things I made while playing with light, materials, shapes, and particles.',
				note: 'Mostly just trying things out and seeing what happens.',
				gallery: [
					{
						src: '/works/study-crystals.webp',
						alt: 'Pale mint crystal clusters with faceted rods against a black background',
						caption: 'Crystal study',
						width: 1920,
						height: 1080,
					},
					{
						src: '/works/study-light-shadow.webp',
						alt: 'A dark cube lit by a narrow beam of light through a doorway',
						caption: 'Light & shadow',
						width: 1920,
						height: 1080,
					},
					{
						src: '/works/study-wet-surfaces.webp',
						alt: 'A patterned shower curtain above wet reflective blue tiles',
						caption: 'Wet surfaces',
						width: 1920,
						height: 1080,
					},
					{
						src: '/works/study-particles.webp',
						alt: 'Golden particles scattered in a luminous twisting cluster against black',
						caption: 'Particle study',
						width: 1920,
						height: 1080,
					},
					{
						src: '/works/study-city-night.webp',
						alt: 'A dark city skyline with scattered lit windows and tall illuminated towers',
						caption: 'City at night',
						width: 1920,
						height: 1080,
					},
				],
			},
		],
	},
	{
		id: 'music',
		note: 'Still getting the music ready.',
		title: 'Music',
		description: 'Music, sound, and the tools I build to make them.',
		emptyLabel: 'Selected music',
		entries: [
			{
				id: 'ashlen',
				title: 'Ashlen',
				meta: 'Digital audio workstation · In development',
				description:
					'I have a few complaints about today’s DAWs. Since I know a thing or two about DSP, I figured I might as well build my own.',
				note: 'Still in development, so you may have to wait a little before you can try it.',
				status: 'Not yet available',
				logo: '/works/ashlen-icon.svg',
				image: '/works/ashlen-workspace.webp',
				imageAlt: 'Ashlen digital audio workstation with its plugin browser, rack workspace, clip editor, and inspector',
				imageWidth: 2584,
				imageHeight: 1744,
				imagePreview: true,
			},
		],
	},
	{
		id: 'games',
		title: 'Games',
		description: 'Independent games, AI agents, and experiments in technical art.',
		emptyLabel: 'Indie game projects',
		entries: [
			{
				title: 'CTCT',
				logo: '/works/ctct-icon.svg',
				meta: 'Team lead · Full-stack development · Seven-person team',
				description:
					'A space exploration prototype built with a custom C++ / Vulkan engine, featuring procedural worlds and surface-to-space flight. One of my representative technical art projects: I led our seven-person team and drove development across the full stack.',
				image: '/works/ctct-cover.webp',
				imageAlt: 'CTCT space exploration prototype: a spacecraft beside a glowing orange planet',
				imageWidth: 1408,
				imageHeight: 1117,
				href: 'https://zicewang.itch.io/ctct',
				linkLabel: 'View CTCT on itch.io',
			},
			{
				id: 'threshold',
				title: 'Threshold',
				logo: '/works/threshold-icon.svg',
				note: 'Second prize came with a mouse. Please don’t ask why it was Dalian University of Technology, or why it was only second prize.',
				meta: 'c. Oct 2025 · Early agent game prototype',
				recognition: 'Second prize · Lingma Cup Hackathon · Dalian University of Technology',
				description:
					'An early agent-based game prototype. I may revisit it and publish a revised version when I have time.',
				status: 'Prototype · Not publicly released',
				image: '/works/threshold-cover.webp',
				imageAlt: 'EMBER OS base information interface from Threshold, with Chinese navigation and a dark abstract background',
				imageWidth: 1672,
				imageHeight: 941,
			},
		],
	},
];

