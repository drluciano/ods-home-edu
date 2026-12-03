'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { routes } from '@/routes';
import { LONG_ANSWER_MAX, longQuestions } from '@/content/problems';
import { ArrowIcon } from '@/components/ui';
import type { ProblemInput } from '@/app/api/protected/problems/validation';
import {
	CharactersRemaining,
	FieldLabel,
	Fieldset,
	FormError,
	inputClass,
	primaryButtonClass,
	textareaClass
} from '@/components/forms/FormParts';

type FormValues = Required<ProblemInput>;

export default function ProblemForm() {
	const router = useRouter();
	const [serverError, setServerError] = useState<string | null>(null);
	const {
		register,
		handleSubmit,
		watch,
		formState: { errors, isSubmitting }
	} = useForm<FormValues>({ mode: 'onTouched', defaultValues: { isPrimaryPoc: 'yes' } });

	const isPrimaryPoc = watch('isPrimaryPoc');

	const onSubmit = async (values: FormValues) => {
		setServerError(null);
		try {
			const res = await fetch(routes.problems, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(values)
			});
			if (!res.ok) {
				setServerError(
					res.status === 401
						? 'Your session expired. Sign in again, and your answers will need to be re-entered.'
						: 'We could not submit your problem. Check your answers and try again.'
				);
				return;
			}
			const data = (await res.json()) as { reference: string };
			router.push(`/portal/problems/${data.reference}?submitted=1`);
			router.refresh();
		} catch {
			setServerError('Network error. Please try again.');
		}
	};

	return (
		<form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className='space-y-16'>
			<Fieldset index='01' title='About you'>
				<div className='grid gap-10 sm:grid-cols-2'>
					<label className='block sm:col-span-2'>
						<FieldLabel label='Give the problem a short name' error={errors.title?.message} required />
						<input
							{...register('title', {
								required: 'Required',
								minLength: { value: 3, message: 'Too short' },
								maxLength: { value: 120, message: 'Keep it under 120 characters' }
							})}
							placeholder='For example: tracking range certifications by hand'
							className={inputClass}
							aria-invalid={!!errors.title}
						/>
					</label>
					<label className='block'>
						<FieldLabel label='Directorate or section' error={errors.directorate?.message} required />
						<input
							{...register('directorate', { required: 'Required', maxLength: { value: 120, message: 'Too long' } })}
							placeholder='G3, G6, a staff section, or your MSC'
							className={inputClass}
							aria-invalid={!!errors.directorate}
						/>
					</label>
					<label className='block'>
						<FieldLabel label='Your duty position or title' error={errors.dutyPosition?.message} required />
						<input
							{...register('dutyPosition', { required: 'Required', maxLength: { value: 120, message: 'Too long' } })}
							placeholder='For example: S3 operations NCO'
							className={inputClass}
							aria-invalid={!!errors.dutyPosition}
						/>
					</label>
				</div>

				<div className='mt-10'>
					<FieldLabel label='Are you the main point of contact for this problem?' required />
					<div className='mt-4 flex flex-wrap gap-2'>
						{[
							{ value: 'yes', label: 'Yes, contact me' },
							{ value: 'no', label: 'No, someone else' }
						].map((option) => (
							<label key={option.value} className='cursor-pointer'>
								<input type='radio' value={option.value} {...register('isPrimaryPoc')} className='peer sr-only' />
								<span className='block border border-white/15 px-4 py-2 font-mono text-[11px] tracking-ods-tag text-white/60 uppercase transition-all duration-300 hover:border-white/50 peer-checked:border-white peer-checked:bg-white peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-ods-accent-text'>
									{option.label}
								</span>
							</label>
						))}
					</div>
				</div>

				{isPrimaryPoc === 'no' && (
					<div className='mt-10 grid gap-10 sm:grid-cols-2'>
						<label className='block'>
							<FieldLabel label='Point of contact’s name' error={errors.pocName?.message} required />
							<input
								{...register('pocName', {
									validate: (v) => !!v?.trim() || 'Required'
								})}
								className={inputClass}
								aria-invalid={!!errors.pocName}
							/>
						</label>
						<label className='block'>
							<FieldLabel label='Point of contact’s email' error={errors.pocEmail?.message} required />
							<input
								type='email'
								{...register('pocEmail', {
									validate: (v) => isEmail(v ?? '') || 'Enter a valid email'
								})}
								className={inputClass}
								aria-invalid={!!errors.pocEmail}
							/>
						</label>
					</div>
				)}
			</Fieldset>

			<Fieldset index='02' title='The problem'>
				<div className='space-y-12'>
					{longQuestions.map((q) => (
						<label key={q.name} className='block'>
							<FieldLabel label={q.label} error={errors[q.name]?.message} required={!q.optional} optional={q.optional} />
							<span className='mt-2 block text-sm leading-relaxed text-ods-muted'>{q.help}</span>
							<textarea
								{...register(q.name, {
									required: q.optional ? false : 'Required',
									maxLength: { value: LONG_ANSWER_MAX, message: `Max ${LONG_ANSWER_MAX.toLocaleString()} characters` }
								})}
								rows={5}
								className={textareaClass}
								aria-invalid={!!errors[q.name]}
							/>
							<CharactersRemaining used={watch(q.name)?.length ?? 0} max={LONG_ANSWER_MAX} />
						</label>
					))}
				</div>
			</Fieldset>

			<FormError message={serverError} />

			<div className='flex flex-col gap-6 border-t border-white/10 pt-10 sm:flex-row sm:items-center sm:justify-between'>
				<p className='max-w-sm text-xs leading-relaxed text-ods-muted'>
					A problem manager will read your submission, and you can follow its progress from your portal.
				</p>
				<button type='submit' disabled={isSubmitting} className={primaryButtonClass}>
					{isSubmitting ? 'Submitting…' : 'Submit problem'}
					<ArrowIcon />
				</button>
			</div>
		</form>
	);
}

function isEmail(value: string): boolean {
	const parts = value.split('@');
	return parts.length === 2 && parts[0].length > 0 && parts[1].includes('.') && !/\s/.test(value);
}
