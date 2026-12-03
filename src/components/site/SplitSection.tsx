import { Reveal, SectionLabel } from '@/components/ui';

const spacings = {
	md: 'py-24 lg:py-32',
	lg: 'py-32 lg:py-40'
} as const;

type SplitSectionProps = {
	index: string;
	label: string;
	children: React.ReactNode;
	/** Vertical padding. */
	spacing?: keyof typeof spacings;
	/** Classes for the wide content column, e.g. 'space-y-10'. */
	contentClassName?: string;
};

/** Two-column section: numbered label on the left third, content on the right two thirds. */
export default function SplitSection({
	index,
	label,
	children,
	spacing = 'lg',
	contentClassName = ''
}: Readonly<SplitSectionProps>) {
	return (
		<section className={`mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-12 lg:px-10 ${spacings[spacing]}`}>
			<Reveal className='lg:col-span-4'>
				<SectionLabel index={index}>{label}</SectionLabel>
			</Reveal>
			<div className={`lg:col-span-8 ${contentClassName}`}>{children}</div>
		</section>
	);
}
