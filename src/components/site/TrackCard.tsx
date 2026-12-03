import Link from 'next/link';
import type { Track } from '@/content/site';
import { Kicker, formatIndex } from '@/components/ui';

/** Linked summary card for one cohort track. Sits inside a `Cell`. */
export default function TrackCard({ track, index }: Readonly<{ track: Track; index: number }>) {
	return (
		<Link
			href={`/tracks#${track.slug}`}
			className='group flex h-full flex-col gap-4 px-6 py-7 transition-colors duration-500 hover:bg-white/[0.03] focus-visible:bg-white/[0.03]'
		>
			<span className='flex items-baseline justify-between gap-4'>
				<span className='text-lg font-light'>{track.name}</span>
				<Kicker size='xs' className='shrink-0 transition-colors duration-300 group-hover:text-ods-accent-text'>
					Track {formatIndex(index + 1)}
				</Kicker>
			</span>
			<span className='text-sm leading-relaxed text-ods-muted'>{track.blurb}</span>
			<Kicker size='xs' tone='faint' className='mt-auto transition-colors duration-300 group-hover:text-white'>
				Read about this track →
			</Kicker>
		</Link>
	);
}
