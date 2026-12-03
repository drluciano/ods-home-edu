import { Suspense } from 'react';
import SiteHeader from '@/components/site/SiteHeader';
import SiteNav from '@/components/site/SiteNav';
import SiteFooter from '@/components/site/SiteFooter';

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<div className='relative min-h-screen w-full bg-ods-black text-white antialiased selection:bg-ods-accent selection:text-white'>
			{/* The nav shows right away and fills in the banner and account once the server knows them. */}
			<Suspense fallback={<SiteNav banner={null} account={undefined} />}>
				<SiteHeader />
			</Suspense>
			<main>{children}</main>
			<SiteFooter />
		</div>
	);
}
