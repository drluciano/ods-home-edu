import Link from 'next/link';
import ArrowIcon from './ArrowIcon';

type ArrowLinkProps = {
	href: string;
	children: React.ReactNode;
	/** `solid` is the primary call to action (white, turns XVIII Blue on hover); `ghost` is the outlined secondary. */
	variant?: 'solid' | 'ghost';
};

export const arrowLinkBase =
	'group inline-flex items-center gap-4 px-6 py-3.5 font-mono text-xs tracking-ods-wide uppercase transition-all duration-500 ease-out';

export const arrowLinkVariants = {
	solid: 'bg-white text-black hover:bg-ods-accent hover:text-white',
	ghost: 'border border-white/25 text-white hover:border-white hover:bg-white/5'
} as const;

/** The site's button-styled link, with the stretching arrow. */
export default function ArrowLink({ href, children, variant = 'ghost' }: Readonly<ArrowLinkProps>) {
	return (
		<Link href={href} className={`${arrowLinkBase} ${arrowLinkVariants[variant]}`}>
			{children}
			<ArrowIcon />
		</Link>
	);
}
