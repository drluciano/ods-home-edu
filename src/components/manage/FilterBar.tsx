type Select = { name: string; label: string; value?: string; options: { value: string; label: string }[] };

type FilterBarProps = {
	selects: Select[];
	search?: { name: string; placeholder: string; value?: string };
	resetHref: string;
};

const control =
	'w-full border border-white/15 bg-ods-black px-3 py-2.5 text-sm text-white outline-none focus:border-ods-accent-text';

/** Plain GET form, so filters live in the URL and work without client JavaScript. */
export default function FilterBar({ selects, search, resetHref }: Readonly<FilterBarProps>) {
	return (
		<form method='get' className='flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end'>
			{selects.map((s) => (
				<label key={s.name} className='block sm:w-48'>
					<span className='font-mono text-[10px] tracking-ods-label text-ods-muted uppercase'>{s.label}</span>
					<select name={s.name} defaultValue={s.value ?? ''} className={`mt-2 ${control}`}>
						<option value=''>All</option>
						{s.options.map((o) => (
							<option key={o.value} value={o.value}>
								{o.label}
							</option>
						))}
					</select>
				</label>
			))}
			{search && (
				<label className='block sm:flex-1'>
					<span className='font-mono text-[10px] tracking-ods-label text-ods-muted uppercase'>Search</span>
					<input
						type='search'
						name={search.name}
						defaultValue={search.value ?? ''}
						placeholder={search.placeholder}
						className={`mt-2 ${control}`}
					/>
				</label>
			)}
			<div className='flex gap-3'>
				<button
					type='submit'
					className='border border-white bg-white px-5 py-2.5 font-mono text-[11px] tracking-ods-wide text-black uppercase hover:bg-ods-accent hover:text-white'
				>
					Filter
				</button>
				<a
					href={resetHref}
					className='border border-white/25 px-5 py-2.5 font-mono text-[11px] tracking-ods-wide uppercase hover:border-white'
				>
					Reset
				</a>
			</div>
		</form>
	);
}
