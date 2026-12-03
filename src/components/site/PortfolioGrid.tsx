'use client';

import { useMemo, useState } from 'react';
import { comingSoon, type PortfolioItem } from '@/content/site';
import { Cell, CellGrid, Kicker, Reveal, formatIndex, stagger } from '@/components/ui';
import ProjectCard from './ProjectCard';

const filters = ['All', 'Software', 'Platform', 'Data'] as const;
type Filter = (typeof filters)[number];

export default function PortfolioGrid({ items }: Readonly<{ items: PortfolioItem[] }>) {
	const [filter, setFilter] = useState<Filter>('All');
	const visible = useMemo(
		() => (filter === 'All' ? items : items.filter((item) => item.category === filter)),
		[filter, items]
	);

	return (
		<>
			<div className='flex flex-wrap items-center gap-2' role='tablist' aria-label='Filter projects'>
				{filters.map((f) => (
					<button
						key={f}
						type='button'
						role='tab'
						aria-selected={filter === f}
						onClick={() => setFilter(f)}
						className={`border px-4 py-2 font-mono text-[11px] tracking-ods-wide uppercase transition-all duration-300 ${
							filter === f
								? 'border-white bg-white text-black'
								: 'border-white/15 text-white/60 hover:border-white/50 hover:text-white'
						}`}
					>
						{f}
					</button>
				))}
				<span className='ml-auto font-mono text-[11px] tracking-ods-wide text-ods-muted'>
					{formatIndex(visible.length)} / {formatIndex(items.length)}
				</span>
			</div>

			<CellGrid key={filter} className='mt-12 md:grid-cols-2'>
				{visible.map((item, i) => (
					<Cell key={item.slug} as='article'>
						<Reveal
							delayClass={stagger(i % 2)}
							className='group relative flex h-full min-h-[420px] flex-col justify-between overflow-hidden p-8 lg:p-12'
						>
							<ProjectCard item={item} index={items.indexOf(item)} />
						</Reveal>
					</Cell>
				))}
				{/* An empty filter, or an odd card out in a two-column grid, gets a "More coming soon" card. */}
				{visible.length % 2 === 1 || visible.length === 0 ? (
					<Cell as='article' className={visible.length === 0 ? 'md:col-span-2' : ''}>
						<div className='relative flex h-full min-h-[420px] flex-col justify-between overflow-hidden p-8 lg:p-12'>
							<div className='absolute inset-0 ods-grid opacity-30' />
							<Kicker size='md' className='relative'>
								{filter === 'All' ? 'Next up' : filter}
							</Kicker>
							<div className='relative'>
								<h3 className='text-4xl font-light tracking-tight text-white/50 lg:text-5xl'>{comingSoon}.</h3>
								<p className='mt-6 max-w-md text-sm leading-relaxed text-ods-muted'>
									Our teams are building the next set of products now, and they will show up here once they reach Warfighters.
								</p>
							</div>
						</div>
					</Cell>
				) : null}
			</CellGrid>
		</>
	);
}
