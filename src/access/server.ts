import { notFound } from 'next/navigation';
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import logger from '@/logger';
import { can, type Permission } from './permissions';
import { rolesFor } from './roles';

export type Viewer = { id: string; email: string; name: string | null; roles: string[] };

/** The signed-in user and their roles, or null when signed out. Roles are read fresh on every call. */
export async function getViewer(): Promise<Viewer | null> {
	const session = await auth();
	const id = session?.user?.id;
	if (!id) {
		return null;
	}
	return {
		id,
		email: session.user.email ?? '',
		name: session.user.name ?? null,
		roles: await rolesFor(id)
	};
}

/**
 * Records a refused attempt to use a privileged function.
 *
 * @stig V-222431 | The application must audit the execution of privileged functions.
 * @stig V-222450 | The application must generate audit records when successful/unsuccessful attempts to grant privileges occur.
 * @stig V-222452 | The application must generate audit records when successful/unsuccessful attempts to access security levels occur.
 * @stig V-222453 | The application must generate audit records when successful/unsuccessful attempts to access categories of information occur.
 */
function auditDenied(viewer: Viewer | null, permission: Permission | undefined, where: 'page' | 'api') {
	const who = viewer ? `user id ${viewer.id}` : 'signed-out request';
	const what = permission ? `permission ${permission}` : 'a signed-in session';
	logger.audit(`Access denied (${where}): ${who} lacks ${what}`, 'failure');
}

/**
 * For pages: returns the viewer if they hold the permission. Anyone else gets a 404,
 * so the page doesn't reveal that it exists.
 */
export async function requirePagePermission(permission: Permission): Promise<Viewer> {
	const viewer = await getViewer();
	if (!viewer || !can(viewer.roles, permission)) {
		auditDenied(viewer, permission, 'page');
		notFound();
	}
	return viewer;
}

/**
 * For API routes: returns the viewer, or a 401/403 response to send back.
 */
export async function requireApiPermission(
	permission?: Permission
): Promise<{ viewer: Viewer; denied?: undefined } | { viewer?: undefined; denied: NextResponse }> {
	const viewer = await getViewer();
	if (!viewer) {
		auditDenied(null, permission, 'api');
		return { denied: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
	}
	if (permission && !can(viewer.roles, permission)) {
		auditDenied(viewer, permission, 'api');
		return { denied: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
	}
	return { viewer };
}
