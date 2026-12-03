import type { Track } from '@/content/site';
import { Container, Kicker, Reveal, SectionLabel, formatIndex } from '@/components/ui';

/** Full write-up of one cohort track: role, fit, training and a day embedded. Anchored by the track's slug. */
export default function TrackDetail({ track, index }: Readonly<{ track: Track; index: number }>) {
	return (
		<section id={track.slug} aria-labelledby={`${track.slug}-title`} className='scroll-mt-20 border-t border-white/10'>
			<Container className='grid gap-12 py-24 lg:grid-cols-12 lg:gap-16 lg:py-32'>
				<Reveal className='lg:col-span-4'>
					<SectionLabel index={formatIndex(index + 1)}>Track</SectionLabel>
					<h2 id={`${track.slug}-title`} className='mt-8 text-4xl font-light tracking-tight lg:text-5xl'>
						{track.name}
					</h2>
					<p className='mt-6 max-w-sm text-sm leading-relaxed text-ods-muted'>{track.blurb}</p>
				</Reveal>

				<div className='lg:col-span-8'>
					<Reveal>
						<p className='text-xl font-light leading-snug tracking-tight lg:text-3xl'>{track.role}</p>
					</Reveal>

					<div className='mt-14 grid gap-12 sm:grid-cols-2'>
						<Reveal delayClass='delay-150'>
							<Kicker as='h3'>You might fit if</Kicker>
							<ul className='mt-6 space-y-4'>
								{track.fit.map((item) => (
									<li key={item} className='flex gap-4 text-sm leading-relaxed text-white/80'>
										<span className='mt-2 h-1.5 w-1.5 shrink-0 bg-ods-accent-text' aria-hidden='true' />
										{item}
									</li>
								))}
							</ul>
						</Reveal>
						<Reveal delayClass='delay-300'>
							<Kicker as='h3'>Training covers</Kicker>
							<ul className='mt-6 border-t border-white/10'>
								{track.training.map((item) => (
									<li key={item} className='border-b border-white/10 py-3.5 text-sm text-white/80'>
										{item}
									</li>
								))}
							</ul>
						</Reveal>
					</div>

					<Reveal className='mt-14 border-l-2 border-ods-accent bg-ods-accent/10 px-6 py-7 lg:px-8'>
						<Kicker as='h3' tone='accent'>
							A day embedded
						</Kicker>
						<p className='mt-4 max-w-2xl text-base leading-relaxed text-white/85'>{track.day}</p>
					</Reveal>
				</div>
			</Container>
		</section>
	);
}
