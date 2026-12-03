import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getViewer } from '@/access/server';
import { manageAreasFor } from '@/access/permissions';
import CohortSignIn from '@/components/portal/CohortSignIn';

/**
 * Every back end lives under /manage. Signed-out visitors get the sign-in screen, and signed-in users
 * without any manage permission get a 404. Each page also checks its own permission on the server.
 */
export default async function ManageLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	const viewer = await getViewer();
	if (!viewer) {
		return (
			<Suspense>
				<CohortSignIn />
			</Suspense>
		);
	}
	if (manageAreasFor(viewer.roles).length === 0) {
		notFound();
	}
	return <>{children}</>;
}
