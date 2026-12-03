import { comingSoon, type PortfolioItem } from '@/content/site';
import { Dot, Kicker, Tag, formatIndex } from '@/components/ui';

const statusDot: Record<PortfolioItem['status'], string> = {
	Production: 'bg-ods-accent',
	Pilot: 'bg-amber-300',
	'In Development': 'bg-sky-300'
};

/** Card content for one portfolio project. Render inside a `Cell` and a `Reveal` that carries the `group` class. */
export default function ProjectCard({ item, index }: Readonly<{ item: PortfolioItem; index: number }>) {
	return (
		<>
			{/* hover reveal */}
			<div className='absolute inset-0 ods-grid opacity-0 transition-opacity duration-700 group-hover:opacity-100' />
			<div className='absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-ods-accent/0 blur-[100px] transition-all duration-700 group-hover:bg-ods-accent/40' />

			<div className='relative flex items-start justify-between'>
				<Kicker size='md'>
					{formatIndex(index + 1)} &middot; {item.category}
				</Kicker>
				<span className='flex items-center gap-2 font-mono text-[10px] tracking-ods-wide text-white/60 uppercase'>
					<Dot color={statusDot[item.status]} />
					{item.status}
				</span>
			</div>

			<div className='relative'>
				<h3 className='text-4xl font-light tracking-tight transition-transform duration-700 ease-out group-hover:-translate-y-2 lg:text-5xl'>
					{item.name}
				</h3>
				<p className='mt-6 max-w-md text-sm leading-relaxed text-ods-muted'>{item.summary}</p>
				<ul className='mt-8 flex flex-wrap gap-2'>
					{item.tags.length === 0 ? (
						<Tag as='li'>{comingSoon}</Tag>
					) : (
						item.tags.map((tag, t) => (
							<Tag key={`${tag}-${t}`} as='li'>
								{tag}
							</Tag>
						))
					)}
				</ul>
			</div>
			<span className='absolute bottom-0 left-0 h-px w-0 bg-white transition-all duration-700 ease-out group-hover:w-full' />
		</>
	);
}
