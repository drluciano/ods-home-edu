import type { Metadata } from 'next';
import CtaBand from '@/components/site/CtaBand';
import PageHero from '@/components/site/PageHero';
import SplitSection from '@/components/site/SplitSection';
import TrackDetail from '@/components/site/TrackDetail';
import { Cell, CellGrid, Kicker, Reveal, formatIndex, stagger } from '@/components/ui';
import { cohortStages, tracks } from '@/content/site';

export const metadata: Metadata = {
	title: 'Tracks',
	description:
		'The four ODS cohort tracks: what each role does, what training covers, and what a day on an agile team looks like.'
};

export default function TracksPage() {
	return (
		<>
			<PageHero
				label='Tracks'
				lines={[{ text: 'Find your place' }, { text: 'on the team.', muted: true }]}
				aside='Every agile team needs all four. Read what each role owns, what training covers, and what a day looks like, then pick the one that fits how you like to work.'
			/>

			{/* ---------- JUMP LINKS ---------- */}
			<nav aria-label='Tracks on this page' className='border-b border-white/10'>
				<CellGrid as='ul' className='mx-auto max-w-7xl grid-cols-2 lg:grid-cols-4'>
					{tracks.map((track, i) => (
						<Cell key={track.slug} as='li'>
							<a
								href={`#${track.slug}`}
								className='group flex h-full items-baseline justify-between gap-3 px-6 py-6 transition-colors duration-500 hover:bg-white/[0.03] lg:px-10'
							>
								<span className='text-sm font-light sm:text-base'>{track.name}</span>
								<Kicker size='xs' className='transition-colors duration-300 group-hover:text-ods-accent-text'>
									{formatIndex(i + 1)}
								</Kicker>
							</a>
						</Cell>
					))}
				</CellGrid>
			</nav>

			{/* ---------- HOW IT WORKS ---------- */}
			<SplitSection index='00' label='How a cohort works' spacing='md'>
				<ol className='grid gap-10 sm:grid-cols-3'>
					{cohortStages.map((stage, i) => (
						<Reveal key={stage.step} as='li' delayClass={stagger(i)} className='border-t border-white/15 pt-6'>
							<Kicker size='xs' tone='accent'>
								{formatIndex(i + 1)}
							</Kicker>
							<h2 className='mt-4 text-2xl font-light'>{stage.step}</h2>
							<p className='mt-3 text-sm leading-relaxed text-ods-muted'>{stage.body}</p>
						</Reveal>
					))}
				</ol>
			</SplitSection>

			{tracks.map((track, i) => (
				<TrackDetail key={track.slug} track={track} index={i} />
			))}

			<CtaBand title='Found your track?' />
		</>
	);
}
