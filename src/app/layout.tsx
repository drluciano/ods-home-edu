// This line forces the Next.js application to always run in dynamic mode, which may not be optimal for performance. 
// However, it is currently necessary to support a nonce-based Content Security Policy (CSP) 
// See: https://nextjs.org/docs/pages/guides/content-security-policy#adding-a-nonce-with-middleware
// @stig V-222602 | The application must protect from Cross-Site Scripting (XSS) vulnerabilities.
export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';
import './globals.css';
import ClassificationMarking from '@/components/common/ClassificationMarking';

export const metadata: Metadata = {
	title: {
		default: 'ODS | XVIII Airborne Corps Operational Data Section',
		template: '%s | ODS'
	},
	description:
		'The XVIII Airborne Corps Operational Data Section builds software, data, and platforms for the Corps at the speed of relevance.'
};

// The root layout is intentionally public. Authenticated areas (portal, dashboard, tabs)
// wrap themselves in the session gate via their own layouts. See components/common/AppShell.
export default function RootLayout({
	children
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' className='main-background'>
			<body>
				<ClassificationMarking />
				{children}
			</body>
		</html>
	);
}
