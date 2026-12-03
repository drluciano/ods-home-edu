import type { Metadata } from 'next';
import CtaBand from '@/components/site/CtaBand';
import PageHero from '@/components/site/PageHero';
import SplitSection from '@/components/site/SplitSection';
import { Cell, CellGrid, Kicker, Reveal, formatIndex, stagger } from '@/components/ui';
import { longQuestions, problemStages, submissionTips } from '@/content/problems';

export const metadata: Metadata = {
	title: 'Submit a Problem',
	description:
		'How directorates across the Corps bring problems to the Operational Data Section, and what happens after you submit one.'
};

export default function ProblemsPage() {
	return (
		<>
			<PageHero
				label='Problems'
				lines={[{ text: 'Submit a problem' }, { text: 'worth solving.', muted: true }]}
				aside='Our agile teams work on the problems that slow Warfighters down. If something in your directorate costs hours, blocks a decision, or puts readiness at risk, tell us about it.'
			/>

			<SplitSection index='01' label='How it works' spacing='md'>
				<ol className='grid gap-10 sm:grid-cols-2 lg:grid-cols-4'>
					{problemStages.map((stage, i) => (
						<Reveal key={stage.step} as='li' delayClass={stagger(i, 100)} className='border-t border-white/15 pt-6'>
							<Kicker size='xs' tone='accent'>
								{formatIndex(i + 1)}
							</Kicker>
							<h2 className='mt-4 text-2xl font-light'>{stage.step}</h2>
							<p className='mt-3 text-sm leading-relaxed text-ods-muted'>{stage.body}</p>
						</Reveal>
					))}
				</ol>
				<Reveal className='mt-12 max-w-2xl'>
					<p className='text-sm leading-relaxed text-ods-muted'>
						You can follow every stage from your portal, and we will tell you why if we decide not to take a problem on.
						Not every submission becomes a product, but every one helps us see where the Corps needs help most.
					</p>
				</Reveal>
			</SplitSection>

			<div className='border-t border-white/10'>
				<SplitSection index='02' label='A strong submission' spacing='md'>
					<CellGrid className='sm:grid-cols-3'>
						{submissionTips.map((tip, i) => (
							<Cell key={tip.title}>
								<Reveal delayClass={stagger(i, 100)} className='h-full p-8'>
									<h3 className='text-xl font-light'>{tip.title}</h3>
									<p className='mt-4 text-sm leading-relaxed text-ods-muted'>{tip.body}</p>
								</Reveal>
							</Cell>
						))}
					</CellGrid>
				</SplitSection>
			</div>

			<div className='border-t border-white/10'>
				<SplitSection index='03' label='What we will ask' spacing='md'>
					<Reveal>
						<p className='max-w-2xl text-sm leading-relaxed text-ods-muted'>
							To weigh a problem fairly, we want to understand who feels it, how often it comes up, what it costs the
							mission, and how people work around it today. These are the things we will ask you about.
						</p>
					</Reveal>
					<ol className='mt-10 divide-y divide-white/10 border-y border-white/10'>
						{longQuestions.map((q, i) => (
							<li key={q.name} className='flex items-baseline gap-6 py-5'>
								<Kicker size='xs' tone='accent'>
									{formatIndex(i + 1)}
								</Kicker>
								<span className='text-base font-light'>
									{q.label}
									{q.optional && <span className='ml-3 font-mono text-[10px] tracking-ods-tag text-white/40 uppercase'>Optional</span>}
								</span>
							</li>
						))}
					</ol>
				</SplitSection>
			</div>

			<CtaBand title='Ready to tell us about it?' href='/portal/problems/new' action='Submit a problem' />
		</>
	);
}
