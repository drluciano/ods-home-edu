'use client';

import { useForm, type RegisterOptions } from 'react-hook-form';
import { useState } from 'react';
import { routes } from '@/routes';
import { ArrowIcon, Cell, CellGrid } from '@/components/ui';
import { FieldLabel, Fieldset, FormError, inputClass, primaryButtonClass } from '@/components/forms/FormParts';
import type { ApplicationInput } from '@/app/api/protected/applications/validation';

type FormValues = ApplicationInput;

const experienceLevels: FormValues['experience'][] = ['None', 'Self-taught', 'Some formal training', 'Professional'];

export default function ApplicationForm({
	tracks,
	onSubmitted
}: Readonly<{ tracks: string[]; onSubmitted: (reference: string) => void }>) {
	const [serverError, setServerError] = useState<string | null>(null);
	const {
		register,
		handleSubmit,
		watch,
		formState: { errors, isSubmitting }
	} = useForm<FormValues>({
		mode: 'onTouched',
		defaultValues: { track: tracks[0], experience: 'Self-taught' }
	});

	const statementLength = watch('statement')?.length ?? 0;

	const onSubmit = async (values: FormValues) => {
		setServerError(null);
		try {
			const res = await fetch(routes.applications, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(values)
			});
			if (!res.ok) {
				const data = (await res.json().catch(() => ({}))) as { error?: string };
				setServerError(submitErrorMessage(res.status, data.error));
				return;
			}
			const data = (await res.json()) as { reference: string };
			onSubmitted(data.reference);
		} catch {
			setServerError('Network error. Please try again.');
		}
	};

	const field = (name: keyof FormValues, label: string, options: RegisterOptions<FormValues>, extra = {}) => (
		<label className='block'>
			<FieldLabel label={label} error={errors[name]?.message} required={!!options.required} />
			<input {...register(name, options)} className={inputClass} aria-invalid={!!errors[name]} {...extra} />
		</label>
	);

	return (
		<form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className='space-y-16'>
			<Fieldset index='01' title='Identity'>
				<div className='grid gap-10 sm:grid-cols-2'>
					{field(
						'fullName',
						'Full name',
						{ required: 'Required', minLength: { value: 2, message: 'Too short' } },
						{ autoComplete: 'name' }
					)}
					{field('rank', 'Rank', { required: 'Required' }, { placeholder: 'SPC, SSG, CPT…' })}
					{field(
						'mos',
						'MOS / AOC',
						{ required: 'Required', maxLength: { value: 10, message: 'Too long' } },
						{ placeholder: '17C, 25D, 170A…' }
					)}
					{field('unit', 'Current unit', { required: 'Required' })}
					{field(
						'email',
						'Email',
						{ required: 'Required', validate: (v) => isEmail(String(v)) || 'Invalid email' },
						{ type: 'email', autoComplete: 'email' }
					)}
					{field(
						'phone',
						'Phone',
						{ pattern: { value: /^[0-9+().\-\s]*$/, message: 'Invalid phone' } },
						{ type: 'tel', autoComplete: 'tel' }
					)}
				</div>
			</Fieldset>

			<Fieldset index='02' title='Track'>
				<CellGrid className='sm:grid-cols-2'>
					{tracks.map((track) => (
						<Cell key={track} as='label' className='group relative cursor-pointer'>
							<input type='radio' value={track} {...register('track', { required: true })} className='peer sr-only' />
							<span className='flex items-center justify-between px-5 py-5 text-sm text-white/70 transition-all duration-300 group-hover:text-white peer-checked:bg-white peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-ods-accent-text'>
								{track}
								<span className='h-2 w-2 border border-current' />
							</span>
						</Cell>
					))}
				</CellGrid>
				<div className='mt-10'>
					<FieldLabel label='Software experience' />
					<div className='mt-4 flex flex-wrap gap-2'>
						{experienceLevels.map((level) => (
							<label key={level} className='cursor-pointer'>
								<input type='radio' value={level} {...register('experience')} className='peer sr-only' />
								<span className='block border border-white/15 px-4 py-2 font-mono text-[11px] tracking-ods-tag text-white/60 uppercase transition-all duration-300 hover:border-white/50 peer-checked:border-white peer-checked:bg-white peer-checked:text-black'>
									{level}
								</span>
							</label>
						))}
					</div>
				</div>
			</Fieldset>

			<Fieldset index='03' title='Background'>
				<div className='space-y-10'>
					{field('links', 'GitHub, GitLab, or portfolio links', {}, { placeholder: 'Optional' })}
					<label className='block'>
						<FieldLabel label='Why the ODS?' error={errors.statement?.message} required />
						<textarea
							{...register('statement', {
								required: 'Required',
								minLength: { value: 50, message: 'At least 50 characters' },
								maxLength: { value: 3000, message: 'Max 3000 characters' }
							})}
							rows={6}
							placeholder='What have you built, what do you want to build, and why here?'
							className={`${inputClass} resize-none`}
							aria-invalid={!!errors.statement}
						/>
						<span className='mt-2 block text-right font-mono text-[10px] tracking-ods-tag text-ods-muted'>
							{statementLength} / 3000
						</span>
					</label>
				</div>
			</Fieldset>

			<FormError message={serverError} />

			<div className='flex flex-col gap-6 border-t border-white/10 pt-10 sm:flex-row sm:items-center sm:justify-between'>
				<p className='max-w-sm text-xs leading-relaxed text-ods-muted'>
					By submitting, you confirm the information is accurate and that your chain of command may be contacted.
				</p>
				<button type='submit' disabled={isSubmitting} className={primaryButtonClass}>
					{isSubmitting ? 'Submitting…' : 'Submit application'}
					<ArrowIcon />
				</button>
			</div>
		</form>
	);
}

function submitErrorMessage(status: number, error?: string): string {
	if (status === 401) {
		return 'Your session expired. Please sign in again.';
	}
	if (status === 409) {
		return error === 'Applications are closed'
			? 'This application window has closed. Your portal page shows when the next one opens.'
			: 'You have already applied to this cohort. Your status is on your portal page.';
	}
	return 'We could not submit your application. Check your entries and try again.';
}

function isEmail(value: string): boolean {
	const parts = value.split('@');
	return parts.length === 2 && parts[0].length > 0 && parts[1].includes('.') && !/\s/.test(value);
}
