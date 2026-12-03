'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { FieldLabel, FormError, primaryButtonClass, textareaClass } from '@/components/forms/FormParts';
import { ArrowIcon } from '@/components/ui';

type Option = { value: string; label: string };

type RecordUpdateFormProps = {
	endpoint: string;
	currentStatus: string;
	statusOptions: Option[];
	canChangeStatus: boolean;
	canNote: boolean;
	/** Problems only: a note the submitter will see on their portal. */
	showSubmitterNote?: boolean;
};

type Values = { status: string; note: string; submitterNote: string };

/** Status change plus notes for a problem or an application. Each save adds one history entry. */
export default function RecordUpdateForm({
	endpoint,
	currentStatus,
	statusOptions,
	canChangeStatus,
	canNote,
	showSubmitterNote = false
}: Readonly<RecordUpdateFormProps>) {
	const router = useRouter();
	const [error, setError] = useState<string | null>(null);
	const [saved, setSaved] = useState(false);
	const {
		register,
		handleSubmit,
		reset,
		formState: { isSubmitting }
	} = useForm<Values>({ defaultValues: { status: currentStatus, note: '', submitterNote: '' } });

	const onSubmit = async (values: Values) => {
		setError(null);
		setSaved(false);
		const body: Partial<Values> = {};
		if (canChangeStatus && values.status !== currentStatus) {
			body.status = values.status;
		}
		if (canNote && values.note.trim()) {
			body.note = values.note;
		}
		if (showSubmitterNote && values.submitterNote.trim()) {
			body.submitterNote = values.submitterNote;
		}
		if (Object.keys(body).length === 0) {
			setError('Change the stage or write a note before saving.');
			return;
		}
		try {
			const res = await fetch(endpoint, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body)
			});
			if (!res.ok) {
				setError(res.status === 403 ? 'You do not have permission to make that change.' : 'Could not save. Try again.');
				return;
			}
			const data = (await res.json()) as { status: string };
			reset({ status: data.status, note: '', submitterNote: '' });
			setSaved(true);
			router.refresh();
		} catch {
			setError('Network error. Please try again.');
		}
	};

	return (
		<form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className='space-y-8 border border-white/10 bg-ods-ink/60 p-6'>
			{canChangeStatus && (
				<label className='block'>
					<FieldLabel label='Stage' />
					<select
						{...register('status')}
						className='mt-3 w-full border border-white/15 bg-ods-black px-3 py-3 text-sm text-white outline-none focus:border-ods-accent-text'
					>
						{statusOptions.map((o) => (
							<option key={o.value} value={o.value}>
								{o.label}
							</option>
						))}
					</select>
				</label>
			)}
			{canNote && (
				<label className='block'>
					<FieldLabel label='Internal note' />
					<span className='mt-2 block text-xs text-ods-muted'>Only people with access to this back end can read it.</span>
					<textarea {...register('note')} rows={4} className={textareaClass} />
				</label>
			)}
			{showSubmitterNote && (
				<label className='block'>
					<FieldLabel label='Note to the submitter' optional />
					<span className='mt-2 block text-xs text-ods-muted'>
						Shown on their portal, so write it to them. A short reason helps when declining.
					</span>
					<textarea {...register('submitterNote')} rows={3} className={textareaClass} />
				</label>
			)}
			<FormError message={error} />
			{saved && (
				<p role='status' className='text-sm text-ods-accent-text'>
					Saved.
				</p>
			)}
			<button type='submit' disabled={isSubmitting} className={primaryButtonClass}>
				{isSubmitting ? 'Saving…' : 'Save'}
				<ArrowIcon />
			</button>
		</form>
	);
}
