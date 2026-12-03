import type { Metadata } from 'next';
import { connection } from 'next/server';
import CtaBand from '@/components/site/CtaBand';
import PageHero from '@/components/site/PageHero';
import PortfolioGrid from '@/components/site/PortfolioGrid';
import { Container } from '@/components/ui';
import { db } from '@/db';
import { toPortfolioItem } from '@/content/products';

export const metadata: Metadata = {
	title: 'Portfolio',
	description: 'Software, platforms, and data products built by the Operational Data Section.'
};

export default async function PortfolioPage() {
	// Products live in the database and can change without a deploy, so read them on every request rather than at build time.
	await connection();
	const products = await db.product.findMany({
		where: { published: true },
		orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		select: { slug: true, name: true, category: true, status: true, summary: true, tags: true }
	});

	return (
		<>
			<PageHero
				label='Portfolio'
				lines={[{ text: 'Shipped.' }, { text: 'In the field.', muted: true }]}
				aside='A selection of the software, platforms, and data products our teams have built and operate for the Corps.'
			/>

			<Container as='section' className='py-24 lg:py-32'>
				<PortfolioGrid items={products.map(toPortfolioItem)} />
			</Container>

			<CtaBand title='Want your name on the next one?' />
		</>
	);
}
