type DotProps = {
	/** Background color class. Defaults to the XVIII Blue tint. */
	color?: string;
	/** Slow breathing pulse, used for live states such as "Applications open". */
	pulse?: boolean;
	className?: string;
};

/** Small round status indicator. */
export default function Dot({ color = 'bg-ods-accent-text', pulse = false, className = '' }: Readonly<DotProps>) {
	return <span className={`h-1.5 w-1.5 rounded-full ${color} ${pulse ? 'animate-ods-pulse' : ''} ${className}`} />;
}
