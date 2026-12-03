/**
 * Site copy and data for the public ODS pages.
 * Edit this file to change text and cohort details without touching layout code.
 */

export const site = {
	shortName: 'ODS',
	name: 'Operational Data Section',
	unit: 'XVIII Airborne Corps',
	// Drop B-roll file at public/media/hero-broll.mp4 (optional poster: hero-poster.jpg).
	heroVideo: {
		mp4: '/media/hero-broll.mp4',
		poster: '/media/hero-poster.jpg'
	}
};

export const navLinks = [
	{ href: '/', label: 'Home' },
	{ href: '/about', label: 'About' },
	{ href: '/tracks', label: 'Tracks' },
	{ href: '/problems', label: 'Problems' },
	{ href: '/portfolio', label: 'Portfolio' }
];

export const pillars = [
	{
		id: '01',
		title: 'Agile Software Development',
		body:
			'Small product teams embedded with the units they support ship production software in weeks, not years, and measure success by its impact on the mission.'
	},
	{
		id: '02',
		title: 'Platform Engineering',
		body:
			'We build and run the hardened pipelines, infrastructure as code, and accredited environments that let every team deploy safely and often.'
	},
	{
		id: '03',
		title: 'Operational Data',
		body:
			'We turn the data the Corps already generates into decision advantage. Our data scientists build the models and analysis behind it, and our teams ship the integrations and tools that commanders actually use.'
	}
];

/** In-house data scientists. They are FA49 officers assigned to the section, so there is no cohort track for them. */
export const dataScience = {
	body:
		'Our data scientists are Operations Research and Systems Analysis officers (Functional Area 49), the Army’s specialists in data science. They use statistical modeling, simulation, and optimization to help commanders and staff weigh options on complex problems, and they work inside our teams so that analysis and software ship together. They join the Army’s ORSA field through its own selection and training, so there is no cohort track for this role.'
};

export const principles = [
	{
		title: 'Warfighter-built',
		body:
			'Our product managers, designers, engineers, and data scientists wear the uniform. They know the problem because they have lived it.'
	},
	{ title: 'Ship to learn', body: 'Working software in the hands of users is the only real measure of progress.' },
	{ title: 'Secure by default', body: 'STIG-aligned, accreditation-ready patterns are baked into everything we build.' },
	{ title: 'Own the outcome', body: 'Teams own their products end to end, from first interview to production support.' }
];

export const process = [
	{
		step: 'Discover',
		body:
			'We start by sitting with Warfighters and mapping how the work actually gets done, so we solve the real problem and not just the one on the slide.'
	},
	{
		step: 'Build',
		body:
			'Teams work in iterations, putting working software in front of users early and adjusting with every round of feedback.'
	},
	{
		step: 'Deploy',
		body:
			'Every release moves through hardened pipelines into accredited environments, so getting to production is routine instead of a months-long event.'
	},
	{
		step: 'Scale',
		body:
			'Once a product proves itself, we harden and document it, then either hand it off or grow it across the formation.'
	}
];

/**
 * How a product looks on the public portfolio page. Products themselves live in the database
 * (the `products` table) and are managed in the database (the portfolio back end is a student exercise).
 */
export type PortfolioItem = {
	slug: string;
	name: string;
	category: 'Software' | 'Platform' | 'Data';
	status: 'Production' | 'Pilot' | 'In Development';
	summary: string;
	tags: string[];
};

/** Shown wherever the portfolio has nothing to list yet: an empty filter, or a product with no tags. */
export const comingSoon = 'More coming soon';

/** The three stages every cohort member goes through. Shown on the About and Tracks pages. */
export const cohortStages = [
	{
		step: 'Selected',
		body:
			'Warfighters apply to a track. We look for curiosity, ownership, and a real problem you want to solve, not a computer science degree.'
	},
	{
		step: 'Trained',
		body:
			'Professional training in your track with your cohort, built on the same practices modern product companies use, and taught hands-on.'
	},
	{
		step: 'Embedded',
		body:
			'You join an agile team that sits with the unit it supports, and ship working software to real users from day one.'
	}
];

export type Track = {
	slug: string;
	name: string;
	/** One line for the track cards on the About page. */
	blurb: string;
	/** What the role owns on an agile team. */
	role: string;
	/** Signals that this track is a good fit. */
	fit: string[];
	/** What training covers. */
	training: string[];
	/** What a typical day looks like once embedded. */
	day: string;
};

// Draft copy. Adjust training topics to match the current curriculum.
export const tracks: Track[] = [
	{
		slug: 'product-management',
		name: 'Product Management',
		blurb:
			'Work with stakeholders and users to find the right problem, align everyone on what comes next, and keep them informed.',
		role:
			'Product managers own the why and the what, and the relationships that keep a product moving. You work with commanders, staff sections, and the Warfighters who use the product, manage their expectations, balance competing priorities, and keep everyone aligned on what the team is building and why.',
		fit: [
			'You are comfortable briefing leaders and can say no, or not yet, with a clear reason.',
			'You build trust across units and staff sections, and keep people informed without being asked.',
			'You can bring competing priorities to a decision and change course when the evidence says so.'
		],
		training: [
			'Stakeholder mapping and management',
			'User interviews and problem framing',
			'Communicating roadmaps, tradeoffs, and progress to leaders',
			'Backlog prioritization and measuring outcomes'
		],
		day: 'Morning stand-up with your team, then a meeting with the unit’s stakeholders to agree on what matters most this iteration. Afternoon: walk Warfighters through last week’s release, collect their feedback, and send leadership a short update on progress and decisions.'
	},
	{
		slug: 'product-design',
		name: 'Product Design',
		blurb: 'Shape how software looks, feels, and works so Warfighters can use it under pressure.',
		role:
			'Designers own the experience. You research how people actually work, sketch and prototype solutions, test them with users, and partner with engineers so the final product is simple to use in the field.',
		fit: [
			'You notice when a form, screen, or process makes people work harder than they should.',
			'You like to sketch an idea and put it in front of someone right away.',
			'You care about details, and also know when good enough ships today.'
		],
		training: [
			'User research and usability testing',
			'Interaction design and prototyping',
			'Visual design and design systems',
			'Accessibility and designing for constrained environments'
		],
		day: 'Run a quick usability test on a prototype with two Soldiers, then pair with an engineer to work through edge cases. End the day updating the design system so the next team can reuse your pattern.'
	},
	{
		slug: 'software-engineering',
		name: 'Software Engineering',
		blurb: 'Write, test, and ship the code that turns a problem into a working tool.',
		role:
			'Software engineers own how it gets built. You write production code, test it, review your teammates’ work, and deploy continuously, then keep it running once Warfighters depend on it.',
		fit: [
			'You have automated something, taught yourself to code, or want to.',
			'You like breaking a hard problem into small pieces.',
			'You want to see people use what you built, not hand it off and walk away.'
		],
		training: [
			'Modern web development, front end and back end',
			'Testing and pair programming',
			'Version control, code review, and continuous delivery',
			'Secure coding and working with data'
		],
		day: 'Pair with a teammate on a feature, write the tests, and open a merge request before lunch. After review it deploys through the pipeline, and you check in with a user to watch them try it.'
	},
	{
		slug: 'platform-engineering',
		name: 'Platform Engineering',
		blurb: 'Build the secure pipelines and environments every other team ships on.',
		role:
			'Platform engineers own the foundation. You build and run the infrastructure, pipelines, and accredited environments that let every agile team deploy safely, quickly, and on their own.',
		fit: [
			'You enjoy networks, servers, or systems, and making them more reliable.',
			'You would rather automate a task than do it twice.',
			'You think about security and failure before anyone asks.'
		],
		training: [
			'Containers and cloud native infrastructure',
			'Infrastructure as code and automation',
			'CI/CD pipelines and observability',
			'Security hardening and continuous ATO'
		],
		day: 'Review a pull request that adds a new service to the cluster, then help a product team fix a failing pipeline. In the afternoon, automate a manual hardening step so it never has to be done by hand again.'
	}
];

/** Every track a cohort can offer. Each cohort picks its tracks. */
export const trackNames = tracks.map((t) => t.name);
