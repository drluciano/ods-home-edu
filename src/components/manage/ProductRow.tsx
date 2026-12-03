'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { routes } from '@/routes';
import { comingSoon } from '@/content/site';
import { productCategoryLabels, productStatusLabels } from '@/content/products';
import { Kicker, Tag } from '@/components/ui';
import ProductForm, { type EditableProduct } from './ProductForm';

const linkButton =
	'font-mono text-[11px] tracking-ods-wide uppercase text-white/70 hover:text-white disabled:opacity-50';

/** One product in /manage/portfolio, with edit, hide or show, and delete. */
export default function ProductRow({ product }: Readonly<{ product: EditableProduct & { id: string } }>) {
	const router = useRouter();
	const [editing, setEditing] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const [pending, setPending] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const send = async (method: 'PATCH' | 'DELETE', body?: object) => {
		setPending(true);
		setError(null);
		try {
			const res = await fetch(routes.manageProduct(product.id), {
				method,
				headers: body ? { 'Content-Type': 'application/json' } : undefined,
				body: body ? JSON.stringify(body) : undefined
			});
			if (!res.ok) {
				setError('Could not save. Try again.');
				return;
			}
			router.refresh();
		} catch {
			setError('Network error. Please try again.');
		} finally {
			setPending(false);
			setConfirmDelete(false);
		}
	};

	if (editing) {
		return (
			<li className='py-8'>
				<ProductForm product={product} onDone={() => setEditing(false)} />
			</li>
		);
	}

	return (
		<li className='flex flex-col gap-6 py-8 lg:flex-row lg:items-start lg:justify-between'>
			<div className='max-w-2xl'>
				<div className='flex flex-wrap items-baseline gap-4'>
					<h3 className='text-2xl font-light'>{product.name}</h3>
					<Kicker size='xs'>
						{productCategoryLabels[product.category]} &middot; {productStatusLabels[product.status]} &middot; Order{' '}
						{product.sortOrder}
					</Kicker>
					{!product.published && (
						<span className='border border-amber-300/40 px-2 py-0.5 font-mono text-[10px] tracking-ods-tag text-amber-300 uppercase'>
							Hidden
						</span>
					)}
				</div>
				<p className='mt-3 text-sm leading-relaxed text-ods-muted'>{product.summary}</p>
				<ul className='mt-4 flex flex-wrap gap-2'>
					{product.tags.length === 0 ? (
						<Tag as='li'>{comingSoon}</Tag>
					) : (
						product.tags.map((tag) => (
							<Tag key={tag} as='li'>
								{tag}
							</Tag>
						))
					)}
				</ul>
				{error && <p className='mt-4 text-sm text-red-300'>{error}</p>}
			</div>
			<div className='flex shrink-0 flex-wrap items-center gap-5'>
				<button type='button' className={linkButton} onClick={() => setEditing(true)} disabled={pending}>
					Edit
				</button>
				<button
					type='button'
					className={linkButton}
					onClick={() => void send('PATCH', { published: !product.published })}
					disabled={pending}
				>
					{product.published ? 'Hide' : 'Show'}
				</button>
				{confirmDelete ? (
					<span className='flex items-center gap-4'>
						<button
							type='button'
							className={`${linkButton} text-red-300 hover:text-red-200`}
							onClick={() => void send('DELETE')}
							disabled={pending}
						>
							Delete for good
						</button>
						<button type='button' className={linkButton} onClick={() => setConfirmDelete(false)}>
							Cancel
						</button>
					</span>
				) : (
					<button type='button' className={linkButton} onClick={() => setConfirmDelete(true)} disabled={pending}>
						Delete
					</button>
				)}
			</div>
		</li>
	);
}
