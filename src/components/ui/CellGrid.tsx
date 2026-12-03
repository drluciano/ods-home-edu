type CellGridProps = {
	children: React.ReactNode;
	/** Column classes, e.g. 'sm:grid-cols-2 lg:grid-cols-4', plus any spacing. */
	className?: string;
	as?: 'div' | 'ul' | 'ol';
};

/**
 * Grid of cells separated by 1px hairlines. The hairline is the grid's background showing through a 1px gap,
 * so every child must be a `Cell` (or otherwise opaque) to keep the gaps reading as lines.
 */
export function CellGrid({ children, className = '', as: Tag = 'div' }: Readonly<CellGridProps>) {
	return <Tag className={`grid gap-px bg-white/10 ${className}`}>{children}</Tag>;
}

type CellProps = {
	children: React.ReactNode;
	className?: string;
	as?: 'div' | 'li' | 'article' | 'label';
};

/** An opaque cell for `CellGrid`. Put any fade-in (`Reveal`) inside it, not on it, so the hairline color never shows through. */
export function Cell({ children, className = '', as: Tag = 'div' }: Readonly<CellProps>) {
	return <Tag className={`bg-ods-black ${className}`}>{children}</Tag>;
}
