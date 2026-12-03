import { ArrowLink, Reveal } from '@/components/ui';

type CtaBandProps = {
	title: string;
	href?: string;
	action?: string;
};

/** Closing band at the bottom of an inner page: one line of copy and the primary action. */
export default function CtaBand({ title, href = '/portal', action = 'Apply to a cohort' }: Readonly<CtaBandProps>) {
	return (
		<section className='border-t border-white/10'>
			<Reveal className='mx-auto flex max-w-7xl flex-col gap-8 px-6 py-24 lg:flex-row lg:items-center lg:justify-between lg:px-10'>
				<h2 className='max-w-2xl text-3xl font-light tracking-tight lg:text-5xl'>{title}</h2>
				<ArrowLink href={href} variant='solid'>
					{action}
				</ArrowLink>
			</Reveal>
		</section>
	);
}
