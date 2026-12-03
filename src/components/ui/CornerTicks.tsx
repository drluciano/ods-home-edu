/** Four corner brackets that frame a panel. The parent must be `relative`. */
export default function CornerTicks() {
	return (
		<>
			<span className='absolute -left-px -top-px h-4 w-4 border-l border-t border-white/60' />
			<span className='absolute -right-px -top-px h-4 w-4 border-r border-t border-white/60' />
			<span className='absolute -bottom-px -left-px h-4 w-4 border-b border-l border-white/60' />
			<span className='absolute -bottom-px -right-px h-4 w-4 border-b border-r border-white/60' />
		</>
	);
}
