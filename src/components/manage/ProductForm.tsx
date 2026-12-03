'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { routes } from '@/routes';
import { productCategoryLabels, productStatusLabels } from '@/content/products';
import { FieldLabel, FormError, inputClass, primaryButtonClass, textareaClass } from '@/components/forms/FormParts';
import { ArrowIcon } from '@/components/ui';

export type EditableProduct = {
	id?: string;
	slug: string;
	name: string;
	category: keyof typeof productCategoryLabels;
	status: keyof typeof productStatusLabels;
	summary: string;
	tags: string[];
	sortOrder: number;
	published: boolean;
};

type Values = Omit<EditableProduct, 'id' | 'tags' | 'sortOrder'> & { tags: string; sortOrder: string };

const selectClass =
	'mt-3 w-full border border-white/15 bg-ods-black px-3 py-3 text-sm text-white outline-none focus:border-ods-accent-text';

const slugify = (value: string) =>
	value
		.toLowerCase()
		.split(/[^a-z0-9]/)
		.filter(Boolean)
		.join('-')
		.slice(0, 60);

/** Add a product (no `product`) or edit one. */
export default function ProductForm({ product, onDone }: Readonly<{ product?: EditableProduct; onDone?: () => void }>) {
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
			slug: product?.slug ?? '',
			name: product?.name ?? '',
			category: product?.category ?? 'SOFTWARE',
			status: product?.status ?? 'IN_DEVELOPMENT',
			summary: product?.summary ?? '',
			tags: product?.tags.join(', ') ?? '',
			sortOrder: String(product?.sortOrder ?? 0),
			published: product?.published ?? true
		}
	});

	const submitLabel = product ? 'Save changes' : 'Add product';

	const onSubmit = async (values: Values) => {
		setError(null);
		const body = {
			...values,
			tags: values.tags
				.split(',')
				.map((t) => t.trim())
				.filter(Boolean),
			sortOrder: Number(values.sortOrder) || 0
		};
		try {
			const res = await fetch(product?.id ? routes.manageProduct(product.id) : routes.manageProducts, {
				method: product?.id ? 'PATCH' : 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body)
			});
			if (!res.ok) {
				setError(
					res.status === 409 ? 'Another product already uses that slug.' : 'Could not save. Check the fields and try again.'
				);
				return;
			}
			if (!product) {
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
						placeholder='primus'
						className={inputClass}
					/>
				</label>
				<label className='block'>
					<FieldLabel label='Category' />
					<select {...register('category')} className={selectClass}>
						{Object.entries(productCategoryLabels).map(([value, label]) => (
							<option key={value} value={value}>
								{label}
							</option>
						))}
					</select>
				</label>
				<label className='block'>
					<FieldLabel label='Status' />
					<select {...register('status')} className={selectClass}>
						{Object.entries(productStatusLabels).map(([value, label]) => (
							<option key={value} value={value}>
								{label}
							</option>
						))}
					</select>
				</label>
			</div>
			<label className='block'>
				<FieldLabel label='Summary' error={errors.summary?.message} required />
				<textarea
					{...register('summary', {
						required: 'Required',
						minLength: { value: 10, message: 'At least 10 characters' },
						maxLength: { value: 600, message: 'Max 600 characters' }
					})}
					rows={3}
					placeholder='The problem, the users, and the outcome, in two sentences.'
					className={textareaClass}
				/>
			</label>
			<div className='grid gap-8 sm:grid-cols-3'>
				<label className='block sm:col-span-2'>
					<FieldLabel label='Tags' optional />
					<input {...register('tags')} placeholder='Next.js, PostgreSQL, Docker' className={inputClass} />
					<span className='mt-2 block text-xs text-ods-muted'>
						Separate with commas. With no tags, the card shows “More coming soon”.
					</span>
				</label>
				<label className='block'>
					<FieldLabel label='Order' />
					<input type='number' min={0} {...register('sortOrder')} className={inputClass} />
				</label>
			</div>
			<label className='flex items-center gap-3 text-sm text-white/80'>
				<input type='checkbox' {...register('published')} className='h-4 w-4 accent-ods-accent' />
				Show on the public portfolio page
			</label>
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
