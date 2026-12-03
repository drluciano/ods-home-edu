type SectionLabelProps = {
	/** Shown in XVIII Blue before the rule, e.g. "01" or "//" for a page intro. */
	index?: string;
	children: React.ReactNode;
};

/** Section eyebrow: index, short rule, label. e.g. "01 —— MISSION". */
export default function SectionLabel({ index, children }: Readonly<SectionLabelProps>) {
	return (
		<div className='flex items-center gap-3 font-mono text-[11px] tracking-ods-label uppercase text-ods-muted'>
			{index && <span className='text-ods-accent-text'>{index}</span>}
			<span className='h-px w-8 bg-white/20' />
			<span>{children}</span>
		</div>
	);
}
