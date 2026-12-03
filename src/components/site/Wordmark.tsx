import Link from 'next/link';
import Image from 'next/image';

/**
 * ODS wordmark: glyph + monospace lettering.
 * `logo` uses the official ODS logo (public/brand/ods-logo.svg), used in the nav bar and footer;
 * without it, a minimal line glyph is rendered.
 */
export default function Wordmark({ logo = false }: Readonly<{ logo?: boolean }>) {
	return (
		<Link href='/' className='group flex items-center gap-3' aria-label='ODS home'>
			{logo ? (
				<Image
					src='/brand/ods-logo.svg'
					alt=''
					width={58}
					height={40}
					priority
					className='h-10 w-auto transition-transform duration-500 group-hover:scale-105'
				/>
			) : (
				<svg width='28' height='28' viewBox='0 0 28 28' fill='none' aria-hidden='true' className='text-white'>
					<path
						d='M2 13 C2 6 8 2 14 2 C20 2 26 6 26 13'
						stroke='currentColor'
						strokeWidth='1.5'
						className='transition-all duration-500 group-hover:stroke-ods-accent-text'
					/>
					<path
						d='M2 13 L14 26 L26 13 M8 13 L14 26 L20 13 M14 2 L14 26'
						stroke='currentColor'
						strokeWidth='1'
						opacity='0.5'
					/>
					<path d='M2 13 H26' stroke='currentColor' strokeWidth='1.5' />
				</svg>
			)}
			<span className='flex flex-col leading-none'>
				<span className='text-sm font-semibold tracking-ods-wide uppercase'>OPERATIONAL DATA SECTION</span>
				<span className='mt-1 font-mono text-[10px] tracking-[.5rem] text-ods-muted uppercase'>XVIII Airborne Corps</span>
			</span>
		</Link>
	);
}
