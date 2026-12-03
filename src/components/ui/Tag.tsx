type TagProps = {
	children: React.ReactNode;
	as?: 'span' | 'li';
};

/** Outlined monospace chip for technologies and other short labels. */
export default function Tag({ children, as: Tag = 'span' }: Readonly<TagProps>) {
	return (
		<Tag className='border border-white/10 px-3 py-1 font-mono text-[10px] tracking-ods-tag text-white/60 uppercase'>
			{children}
		</Tag>
	);
}
