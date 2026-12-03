import { Kicker } from '@/components/ui';

/** Underlined input on black, shared by every form on the site. */
export const inputClass =
	'mt-3 w-full border-0 border-b border-white/20 bg-transparent px-0 py-3 text-base text-white placeholder:text-white/25 outline-none transition-colors duration-300 focus:border-ods-accent-text color-scheme-dark';

/** Boxed textarea for long answers. */
export const textareaClass =
	'mt-4 w-full resize-y border border-white/15 bg-white/[0.02] px-4 py-3 text-sm leading-relaxed text-white placeholder:text-white/25 outline-none transition-colors duration-300 focus:border-ods-accent-text';

export const primaryButtonClass =
	'group inline-flex items-center gap-4 bg-white px-8 py-4 font-mono text-xs tracking-ods-wide text-black uppercase transition-colors duration-500 hover:bg-ods-accent hover:text-white disabled:opacity-60';

export const secondaryButtonClass =
	'inline-flex items-center gap-3 border border-white/25 px-5 py-2.5 font-mono text-[11px] tracking-ods-wide uppercase transition-colors duration-300 hover:border-white hover:bg-white hover:text-black disabled:opacity-60';

export function Fieldset({ index, title, children }: Readonly<{ index: string; title: string; children: React.ReactNode }>) {
	return (
		<fieldset className='animate-ods-rise motion-reduce:animate-none'>
			<legend className='flex w-full items-center gap-4 pb-10'>
				<Kicker size='md' tone='accent'>
					{index}
				</Kicker>
				<span className='text-2xl font-light'>{title}</span>
				<span className='h-px flex-1 bg-white/10' />
			</legend>
			{children}
		</fieldset>
	);
}

export function FieldLabel({
	label,
	error,
	required,
	optional
}: Readonly<{ label: string; error?: string; required?: boolean; optional?: boolean }>) {
	return (
		<Kicker size='xs' className='flex items-center justify-between gap-4'>
			<span>
				{label}
				{required && <span className='text-ods-accent-text'> *</span>}
				{optional && <span className='text-white/40'> (optional)</span>}
			</span>
			{error && <span className='text-red-300 normal-case tracking-normal'>{error}</span>}
		</Kicker>
	);
}

/** "Max 5000 characters · 4,812 remaining", turning amber near the limit. */
export function CharactersRemaining({ used, max }: Readonly<{ used: number; max: number }>) {
	const remaining = max - used;
	let tone = 'text-ods-muted';
	if (remaining < 0) {
		tone = 'text-red-300';
	} else if (remaining <= max * 0.1) {
		tone = 'text-amber-300';
	}
	return (
		<span aria-live='polite' className={`mt-2 block text-right font-mono text-[10px] tracking-ods-tag ${tone}`}>
			Max {max.toLocaleString()} characters &middot; {remaining.toLocaleString()} remaining
		</span>
	);
}

export function FormError({ message }: Readonly<{ message: string | null }>) {
	if (!message) {
		return null;
	}
	return (
		<p role='alert' className='border border-red-400/30 bg-red-400/5 px-4 py-3 text-sm text-red-300'>
			{message}
		</p>
	);
}
