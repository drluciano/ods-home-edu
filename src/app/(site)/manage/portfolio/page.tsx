import type { Metadata } from 'next';
import Link from 'next/link';
import { db } from '@/db';
import { requirePagePermission } from '@/access/server';
import PortalFrame from '@/components/portal/PortalFrame';
import ProductForm from '@/components/manage/ProductForm';
import ProductRow from '@/components/manage/ProductRow';
import { SectionLabel } from '@/components/ui';

export const metadata: Metadata = { title: 'Manage Portfolio' };

export default async function ManagePortfolioPage() {
	const viewer = await requirePagePermission('portfolio:manage');
	const products = await db.product.findMany({
		orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		select: {
			id: true,
			slug: true,
			name: true,
			category: true,
			status: true,
			summary: true,
			tags: true,
			sortOrder: true,
			published: true
		}
	});

	return (
		<PortalFrame label='Manage' title='Portfolio' email={viewer.email} back={{ href: '/portal', label: 'Portal' }}>
			<div className='grid gap-16 lg:grid-cols-12'>
				<section className='lg:col-span-7'>
					<div className='flex items-end justify-between gap-6'>
						<SectionLabel index='01'>Products</SectionLabel>
						<Link href='/portfolio' className='ods-link font-mono text-[11px] tracking-ods-wide text-white/70 uppercase'>
							View public page
						</Link>
					</div>
					{products.length === 0 ? (
						<p className='mt-8 text-sm text-ods-muted'>
							No products yet. The public page shows a “More coming soon” card until you add one.
						</p>
					) : (
						<ul className='mt-8 divide-y divide-white/10 border-y border-white/10'>
							{products.map((p) => (
								<ProductRow key={p.id} product={p} />
							))}
						</ul>
					)}
				</section>
				<section className='lg:col-span-5'>
					<SectionLabel index='02'>Add a product</SectionLabel>
					<div className='mt-8 border border-white/10 bg-ods-ink/60 p-6'>
						<ProductForm />
					</div>
				</section>
			</div>
		</PortalFrame>
	);
}
