import HeroVideo from '@/components/site/HeroVideo';
import {
	ArrowLink,
	Container,
	Dot,
	Kicker,
	MaskedHeadline,
	Reveal,
	SectionLabel,
	formatIndex,
	stagger
} from '@/components/ui';
import { pillars, process, site } from '@/content/site';

const heroLines = [{ text: 'Software at the' }, { text: 'speed of the' }, { text: 'Warfighter.', muted: true }];

export default function HomePage() {
	return (
		<>
			{/* ---------- HERO ---------- */}
			<section className='relative flex min-h-svh w-full items-end overflow-hidden'>
				<HeroVideo />

				<Container className='relative z-10 w-full pb-24 pt-40 lg:pb-32'>
					<div className='animate-ods-fade motion-reduce:animate-none'>
						<SectionLabel index='//'>
							{site.unit} &middot; {site.name}
						</SectionLabel>
					</div>

					<MaskedHeadline size='hero' lines={heroLines} />

					<div className='mt-10 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between'>
						<p className='max-w-md text-base leading-relaxed text-white/70 animate-ods-rise motion-reduce:animate-none [animation-delay:650ms]'>
							We are the Corps’ in-house software factory, where agile teams of Warfighters, from product managers and
							designers to software and platform engineers and data scientists, build, ship, and operate mission software.
						</p>
						<div className='flex flex-wrap gap-4 animate-ods-rise motion-reduce:animate-none [animation-delay:800ms]'>
							<ArrowLink href='/portal' variant='solid'>
								Apply to a cohort
							</ArrowLink>
							<ArrowLink href='/portfolio'>Read about our work</ArrowLink>
						</div>
					</div>
				</Container>

				{/* Hero HUD bar */}
				<div className='absolute inset-x-0 bottom-0 z-10 border-y border-white/10'>
					<Kicker
						as='div'
						size='xs'
						tone='faint'
						className='mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10'
					>
						<span className='flex items-center gap-2'>
							<Dot pulse />
							Fort Bragg, NC
						</span>
						<span className='hidden sm:block'>Build &middot; Deploy &middot; Operate</span>
						<span className='flex items-center gap-3'>
							Scroll
							<span className='relative block h-10 w-0.5 overflow-hidden bg-white/20'>
								<span className='absolute inset-x-0 top-0 h-4 bg-white animate-ods-scroll motion-reduce:hidden' />
							</span>
						</span>
					</Kicker>
				</div>
			</section>

			{/* ---------- MISSION ---------- */}
			<Container as='section' className='relative py-32 lg:py-48'>
				<Reveal>
					<SectionLabel index='01'>Mission</SectionLabel>
				</Reveal>
				<Reveal delayClass='delay-150'>
					<p className='mt-10 max-w-5xl text-3xl font-light leading-[1.2] tracking-tight sm:text-4xl lg:text-6xl'>
						We put <span className='text-white'>agile product teams</span>{' '}
						<span className='text-white/40'>next to the problems that matter most,</span> and give them the platforms to ship
						solutions <span className='text-white'>in days, not years.</span>
					</p>
				</Reveal>
				<Reveal delayClass='delay-300' className='mt-14'>
					<ArrowLink href='/about'>About the section</ArrowLink>
				</Reveal>
			</Container>

			{/* ---------- PILLARS ---------- */}
			<section className='relative border-y border-white/10'>
				<div className='mx-auto grid max-w-7xl lg:grid-cols-3'>
					{pillars.map((pillar, i) => (
						<Reveal
							key={pillar.id}
							as='article'
							delayClass={stagger(i)}
							className='group relative overflow-hidden border-white/10 px-6 py-16 lg:px-10 lg:py-24 [&:not(:last-child)]:border-b lg:[&:not(:last-child)]:border-b-0 lg:[&:not(:last-child)]:border-r'
						>
							<div className='absolute inset-0 -z-0 translate-y-full bg-gradient-to-t from-white/[0.06] to-transparent transition-transform duration-700 ease-out group-hover:translate-y-0' />
							<div className='relative'>
								<Kicker size='md' tone='accent'>
									{pillar.id}
								</Kicker>
								<h3 className='mt-16 text-2xl font-light tracking-tight lg:text-3xl'>{pillar.title}</h3>
								<span className='mt-6 block h-px w-12 bg-white/30 transition-all duration-700 group-hover:w-full group-hover:bg-white/60' />
								<p className='mt-6 text-sm leading-relaxed text-ods-muted'>{pillar.body}</p>
							</div>
						</Reveal>
					))}
				</div>
			</section>

			{/* ---------- PROCESS ---------- */}
			<Container as='section' className='relative py-32 lg:py-40'>
				<div className='flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
					<Reveal>
						<SectionLabel index='02'>How we work</SectionLabel>
						<h2 className='mt-8 max-w-xl text-4xl font-light tracking-tight lg:text-5xl'>
							From the motor pool to production.
						</h2>
					</Reveal>
				</div>

				<ol className='relative mt-20 grid gap-12 md:grid-cols-4 md:gap-6'>
					<div className='absolute left-0 right-0 top-[7px] hidden h-px bg-white/10 md:block' />
					{process.map((item, i) => (
						<Reveal key={item.step} as='li' delayClass={stagger(i)} className='relative'>
							<span className='relative z-10 block h-[15px] w-[15px] border border-white/40 bg-ods-black'>
								<span className='absolute inset-[4px] bg-ods-accent-text' />
							</span>
							<Kicker as='p' size='md' className='mt-8'>
								{formatIndex(i + 1)}
							</Kicker>
							<h3 className='mt-3 text-2xl font-light'>{item.step}</h3>
							<p className='mt-4 max-w-xs text-sm leading-relaxed text-ods-muted'>{item.body}</p>
						</Reveal>
					))}
				</ol>
			</Container>

			{/* ---------- CTA ---------- */}
			<section className='relative overflow-hidden border-t border-white/10'>
				<div className='absolute inset-0 ods-grid opacity-60' />
				<div className='absolute -right-40 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-ods-accent/30 blur-[140px]' />
				<Container className='relative flex flex-col gap-12 py-32 lg:flex-row lg:items-end lg:justify-between lg:py-44'>
					<Reveal>
						<SectionLabel index='03'>Cohorts</SectionLabel>
						<h2 className='mt-8 max-w-3xl text-5xl font-light leading-[1] tracking-[-0.03em] lg:text-7xl'>
							The next cohort <span className='text-white/40'>is forming.</span>
						</h2>
						<p className='mt-8 max-w-md text-white/60'>
							We are looking for product managers, designers, software engineers, and platform engineers who want to build.
							Sign in to the portal to start your application.
						</p>
					</Reveal>
					<Reveal delayClass='delay-300'>
						<ArrowLink href='/portal' variant='solid'>
							Enter the portal
						</ArrowLink>
					</Reveal>
				</Container>
			</section>
		</>
	);
}
