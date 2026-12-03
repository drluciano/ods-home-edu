'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { routes } from '@/routes';
import { trackNames } from '@/content/site';
import { toDateInput, type CohortWindow } from '@/content/cohorts';
import { FieldLabel, FormError, inputClass, primaryButtonClass } from '@/components/forms/FormParts';
import { ArrowIcon } from '@/components/ui';

type Values = { name: string; slug: string; opensOn: string; closesOn: string; startsOn: string; tracks: string[] };

const slugify = (value: string) =>
	value
		.toLowerCase()
		.split(/[^a-z0-9]/)
		.filter(Boolean)
		.join('-')
		.slice(0, 60);

/** Create a cohort (no `cohort`) or edit one. Dates are whole days in UTC. */
export default function CohortForm({ cohort, onDone }: Readonly<{ cohort?: CohortWindow; onDone?: () => void }>) {
	const router = useRouter();
	const [error, setError] = useState<string | null>(null);
	const {
		register,
		handleSubmit,
		reset,
		setValue,
		getValues,
		formState: { errors, isSubmitting }
	} = useForm<Values>({
		mode: 'onTouched',
		defaultValues: {
			name: cohort?.name ?? '',
			slug: cohort?.slug ?? '',
			opensOn: toDateInput(cohort?.opensAt ?? null),
			closesOn: toDateInput(cohort?.closesAt ?? null),
			startsOn: toDateInput(cohort?.startsOn ?? null),
			tracks: cohort?.tracks ?? trackNames
		}
	});

	const submitLabel = cohort ? 'Save changes' : 'Create cohort';

	const onSubmit = async (values: Values) => {
		setError(null);
		try {
			const res = await fetch(cohort ? routes.manageCohort(cohort.id) : routes.manageCohorts, {
				method: cohort ? 'PATCH' : 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(values)
			});
			if (!res.ok) {
				const data = (await res.json().catch(() => ({}))) as { error?: string };
				setError(res.status === 409 && data.error ? data.error : 'Could not save. Check the fields and try again.');
				return;
			}
			if (!cohort) {
				reset();
			}
			router.refresh();
			onDone?.();
		} catch {
			setError('Network error. Please try again.');
		}
	};

	return (
		<form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className='space-y-8'>
			<div className='grid gap-8 sm:grid-cols-2'>
				<label className='block'>
					<FieldLabel label='Name' error={errors.name?.message} required />
					<input
						{...register('name', {
							required: 'Required',
							maxLength: { value: 80, message: 'Too long' },
							onBlur: () => {
								if (!getValues('slug')) {
									setValue('slug', slugify(getValues('name')));
								}
							}
						})}
						placeholder='Cohort 3'
						className={inputClass}
					/>
				</label>
				<label className='block'>
					<FieldLabel label='Slug' error={errors.slug?.message} required />
					<input
						{...register('slug', {
							required: 'Required',
							pattern: { value: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, message: 'Lowercase letters, numbers, and dashes' }
						})}
						placeholder='cohort-3'
						className={inputClass}
					/>
				</label>
				<label className='block'>
					<FieldLabel label='Opens' error={errors.opensOn?.message} required />
					<input type='date' {...register('opensOn', { required: 'Required' })} className={inputClass} />
				</label>
				<label className='block'>
					<FieldLabel label='Closes' error={errors.closesOn?.message} required />
					<input
						type='date'
						{...register('closesOn', {
							required: 'Required',
							validate: (v) => !getValues('opensOn') || v >= getValues('opensOn') || 'Must be on or after the open date'
						})}
						className={inputClass}
					/>
				</label>
				<label className='block'>
					<FieldLabel label='Training starts' optional />
					<input type='date' {...register('startsOn')} className={inputClass} />
				</label>
			</div>
			<fieldset>
				<FieldLabel label='Tracks offered' error={errors.tracks?.message} required />
				<div className='mt-4 flex flex-wrap gap-2'>
					{trackNames.map((track) => (
						<label key={track}>
							<input
								type='checkbox'
								value={track}
								{...register('tracks', { validate: (v) => v.length > 0 || 'Pick at least one track' })}
								className='peer sr-only'
							/>
							<span className='block border border-white/15 px-4 py-2 font-mono text-[11px] tracking-ods-tag text-white/60 uppercase transition-all duration-300 hover:border-white/50 peer-checked:border-white peer-checked:bg-white peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-ods-accent-text'>
								{track}
							</span>
						</label>
					))}
				</div>
			</fieldset>
			<p className='text-xs leading-relaxed text-ods-muted'>
				Applications are accepted from the start of the open date to the end of the close date (UTC). Windows can’t overlap,
				so only one cohort takes applications at a time.
			</p>
			<FormError message={error} />
			<div className='flex flex-wrap items-center gap-4'>
				<button type='submit' disabled={isSubmitting} className={primaryButtonClass}>
					{isSubmitting ? 'Saving…' : submitLabel}
					<ArrowIcon />
				</button>
				{onDone && (
					<button
						type='button'
						onClick={onDone}
						className='px-3 font-mono text-[11px] tracking-ods-wide text-ods-muted uppercase hover:text-white'
					>
						Cancel
					</button>
				)}
			</div>
		</form>
	);
}
