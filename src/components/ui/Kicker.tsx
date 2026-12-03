const sizes = {
	xs: 'text-[10px]',
	sm: 'text-[11px]',
	md: 'text-xs'
} as const;

const tones = {
	muted: 'text-ods-muted',
	accent: 'text-ods-accent-text',
	faint: 'text-white/50',
	inherit: ''
} as const;

type KickerProps = {
	children: React.ReactNode;
	size?: keyof typeof sizes;
	tone?: keyof typeof tones;
	as?: 'span' | 'p' | 'h3' | 'div';
	className?: string;
};

/**
 * Small monospace, uppercase, widely tracked text: eyebrows, column titles, field labels, index numbers.
 * The house "instrument panel" voice of the ODS design language.
 */
export default function Kicker({
	children,
	size = 'sm',
	tone = 'muted',
	as: Tag = 'span',
	className = ''
}: Readonly<KickerProps>) {
	return (
		<Tag className={`font-mono ${sizes[size]} tracking-ods-label uppercase ${tones[tone]} ${className}`}>{children}</Tag>
	);
}

/** Two-digit index used for numbered items: 1 → "01". */
export function formatIndex(n: number): string {
	return String(n).padStart(2, '0');
}
