export type HeadlineLine = {
	text: React.ReactNode;
	/** Dimmed second voice, e.g. "For warfighters." under "By warfighters." */
	muted?: boolean;
};

const sizes = {
	/** Page intros (About, Tracks, Portfolio). */
	display: 'text-5xl leading-[1] sm:text-6xl lg:text-8xl',
	/** Home hero. */
	hero: 'text-[13vw] leading-[0.92] sm:text-7xl lg:text-[7.5rem]',
	/** Half-width panels such as the portal sign-in. */
	panel: 'text-5xl leading-[1] lg:text-7xl'
} as const;

const mutedTone = {
	display: 'text-white/40',
	hero: 'text-white/50',
	panel: 'text-white/40'
} as const;

// Literal class names so Tailwind generates them.
const riseDelays = [
	'[animation-delay:150ms]',
	'[animation-delay:300ms]',
	'[animation-delay:450ms]',
	'[animation-delay:600ms]'
];

type MaskedHeadlineProps = {
	lines: HeadlineLine[];
	size?: keyof typeof sizes;
	className?: string;
};

/**
 * Large light headline whose lines rise into view one after another, each inside its own mask.
 * The mask's extra bottom padding (offset by a negative margin) keeps descenders like g and y from clipping.
 */
export default function MaskedHeadline({ lines, size = 'display', className = '' }: Readonly<MaskedHeadlineProps>) {
	return (
		<h1 className={`mt-8 font-light tracking-ods-display ${sizes[size]} ${className}`}>
			{lines.map((line, i) => (
				<span key={i} className='block overflow-hidden pb-[0.25em] -mb-[0.17em]'>
					<span
						className={`block animate-ods-rise motion-reduce:animate-none ${riseDelays[i] ?? ''} ${
							line.muted ? mutedTone[size] : ''
						}`}
					>
						{line.text}
					</span>
				</span>
			))}
		</h1>
	);
}
