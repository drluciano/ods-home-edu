/** Line-and-chevron arrow that stretches on hover. Place inside an element with the `group` class. */
export default function ArrowIcon() {
	return (
		<span className='relative block h-px w-6 bg-current transition-all duration-500 group-hover:w-10' aria-hidden='true'>
			<span className='absolute -right-px -top-[3px] block h-[7px] w-[7px] rotate-45 border-r border-t border-current' />
		</span>
	);
}
