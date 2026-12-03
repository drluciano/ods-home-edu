type CalloutProps = {
	children: React.ReactNode;
	/** Padding, layout and motion classes. */
	className?: string;
	role?: 'status' | 'alert';
};

/** XVIII Blue tinted box for confirmations and notices. */
export default function Callout({ children, className = '', role }: Readonly<CalloutProps>) {
	return (
		<div role={role} className={`border border-ods-accent-text/40 bg-ods-accent/15 ${className}`}>
			{children}
		</div>
	);
}
