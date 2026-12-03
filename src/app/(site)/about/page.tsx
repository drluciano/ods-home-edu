import type { Metadata } from 'next';
import PageHero from '@/components/site/PageHero';
import SplitSection from '@/components/site/SplitSection';
import TrackCard from '@/components/site/TrackCard';
import {
	ArrowLink,
	Cell,
	CellGrid,
	Container,
	Kicker,
	Reveal,
	SectionLabel,
	formatIndex,
	stagger
} from '@/components/ui';
import { cohortStages, dataScience, principles, site, tracks } from '@/content/site';

export const metadata: Metadata = {
	title: 'About',
	description: `Who we are: the ${site.unit} ${site.name}.`
};

export default function AboutPage() {
	return (
		<>
			<PageHero
				label='About'
				lines={[{ text: 'By warfighters.' }, { text: 'For warfighters.', muted: true }]}
				headlineClassName='max-w-5xl'
			/>

			{/* ---------- WHO WE ARE ---------- */}
			<SplitSection index='01' label='Who we are' contentClassName='space-y-10'>
				<Reveal>
					<p className='text-2xl font-light leading-snug tracking-tight lg:text-4xl'>
						The {site.name} is the {site.unit}’s organic software and data capability: cross-functional agile teams of
						Warfighters. Product managers, designers, software engineers, and platform engineers work alongside our in-house
						data scientists, all professionally trained in modern product development and analysis.
					</p>
				</Reveal>
				<Reveal delayClass='delay-150'>
					<p className='max-w-2xl text-base leading-relaxed text-ods-muted'>
						We practice agile software development and platform engineering inside the formation. Instead of waiting on long
						acquisition cycles, our teams sit with the units they support, find the friction in their workflows, and ship
						working software that removes it. Then we keep it running.
					</p>
				</Reveal>
				<Reveal delayClass='delay-150'>
					<p className='max-w-2xl text-base leading-relaxed text-ods-muted'>{dataScience.body}</p>
				</Reveal>
				<Reveal delayClass='delay-300'>
					<p className='max-w-2xl text-base leading-relaxed text-ods-muted'>
						Every product runs on shared, hardened platform tooling, so the next team starts from a secure, accredited
						baseline instead of a blank page.
					</p>
				</Reveal>
			</SplitSection>

			{/* ---------- PRINCIPLES ---------- */}
			<section className='border-y border-white/10'>
				<Container className='pt-24'>
					<Reveal>
						<SectionLabel index='02'>Principles</SectionLabel>
					</Reveal>
				</Container>
				<div className='mx-auto mt-16 grid max-w-7xl sm:grid-cols-2 lg:grid-cols-4'>
					{principles.map((p, i) => (
						<Reveal
							key={p.title}
							as='article'
							delayClass={stagger(i)}
							className='group border-t border-white/10 px-6 py-14 transition-colors duration-500 hover:bg-white/[0.03] sm:[&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0 lg:px-10'
						>
							<Kicker size='md' tone='accent'>
								{formatIndex(i + 1)}
							</Kicker>
							<h3 className='mt-10 text-xl font-light'>{p.title}</h3>
							<p className='mt-4 text-sm leading-relaxed text-ods-muted'>{p.body}</p>
						</Reveal>
					))}
				</div>
			</section>

			{/* ---------- COHORT MODEL ---------- */}
			<SplitSection index='03' label='The cohort model'>
				<Reveal>
					<h2 className='text-4xl font-light tracking-tight lg:text-5xl'>Selected. Trained. Embedded.</h2>
					<p className='mt-8 max-w-2xl text-base leading-relaxed text-ods-muted'>
						Talent joins in cohorts. Selected warfighters complete professional training in their track, then join a product
						or platform team and ship real capability for the Corps.
					</p>
				</Reveal>
				<CellGrid as='ol' className='mt-14 sm:grid-cols-3'>
					{cohortStages.map((stage, i) => (
						<Cell key={stage.step} as='li'>
							<Reveal delayClass={stagger(i)} className='h-full px-6 py-7'>
								<Kicker size='xs' tone='accent'>
									{formatIndex(i + 1)}
								</Kicker>
								<h3 className='mt-4 text-xl font-light'>{stage.step}</h3>
								<p className='mt-3 text-sm leading-relaxed text-ods-muted'>{stage.body}</p>
							</Reveal>
						</Cell>
					))}
				</CellGrid>
				<CellGrid as='ul' className='mt-8 sm:grid-cols-2'>
					{tracks.map((track, i) => (
						<Cell key={track.slug} as='li'>
							<Reveal delayClass={stagger(i, 100)} className='h-full'>
								<TrackCard track={track} index={i} />
							</Reveal>
						</Cell>
					))}
				</CellGrid>
				<Reveal className='mt-14 flex flex-wrap gap-4'>
					<ArrowLink href='/portal' variant='solid'>
						Apply to a cohort
					</ArrowLink>
					<ArrowLink href='/tracks'>Compare the tracks</ArrowLink>
				</Reveal>
			</SplitSection>
		</>
	);
}
