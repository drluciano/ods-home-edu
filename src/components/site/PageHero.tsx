import { Container, MaskedHeadline, SectionLabel, type HeadlineLine } from '@/components/ui';

type PageHeroProps = {
	/** Eyebrow text after the "//" mark. */
	label: string;
	lines: HeadlineLine[];
	/** Optional short paragraph shown beside the headline on large screens. */
	aside?: React.ReactNode;
	headlineClassName?: string;
};

/** Intro band at the top of an inner page: fading grid, "//" eyebrow, masked headline, optional aside. */
export default function PageHero({ label, lines, aside, headlineClassName }: Readonly<PageHeroProps>) {
	const heading = (
		<>
			<div className='animate-ods-fade motion-reduce:animate-none'>
				<SectionLabel index='//'>{label}</SectionLabel>
			</div>
			<MaskedHeadline lines={lines} className={headlineClassName} />
		</>
	);

	return (
		<section className='relative overflow-hidden border-b border-white/10'>
			<div className='absolute inset-0 ods-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]' />
			<Container
				className={`relative pb-24 pt-44 lg:pb-32 lg:pt-56 ${
					aside ? 'flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between' : ''
				}`}
			>
				{aside ? <div>{heading}</div> : heading}
				{aside && (
					<p className='max-w-sm text-sm leading-relaxed text-ods-muted animate-ods-rise motion-reduce:animate-none [animation-delay:450ms]'>
						{aside}
					</p>
				)}
			</Container>
		</section>
	);
}
