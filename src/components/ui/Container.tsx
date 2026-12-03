type ContainerProps = {
	children: React.ReactNode;
	className?: string;
	as?: 'div' | 'section' | 'nav' | 'ul';
};

/** The page's content column: max width plus the standard side gutters (24px, 40px on large screens). */
export default function Container({ children, className = '', as: Tag = 'div' }: Readonly<ContainerProps>) {
	return <Tag className={`mx-auto max-w-7xl px-6 lg:px-10 ${className}`}>{children}</Tag>;
}
