import { NextResponse } from 'next/server';
import { db } from '@/db';
import logger from '@/logger';
import { requireApiPermission } from '@/access/server';
import { endSessions } from '@/access/accounts';
import { handleError, ValidationError } from '../../../error-handling';
import { roleGrantSchema } from '../validation';

async function resolve(request: Request) {
	const parsed = roleGrantSchema.safeParse(await request.json());
	if (!parsed.success) {
		throw new ValidationError('Invalid role change');
	}
	const [user, role] = await Promise.all([
		db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } }),
		db.role.findUnique({ where: { name: parsed.data.role }, select: { id: true, name: true } })
	]);
	return { user, role, requested: parsed.data.role };
}

function missingReason(user: { id: string } | null, requested: string): string {
	return user ? 'unknown role ' + requested : 'no account with that email';
}

/**
 * An admin grants a role. The person must have signed in once so their account exists.
 * Their sessions end, so the new role takes effect only after they sign in again.
 *
 * @stig V-222450 | The application must generate audit records when successful/unsuccessful attempts to grant privileges occur.
 * @stig V-222455 | The application must generate audit records when successful/unsuccessful attempts to modify security objects occur.
 * @stig V-222520 | The application must require users to reauthenticate when organization-defined circumstances or situations require reauthentication.
 */
export async function POST(request: Request) {
	const { viewer, denied } = await requireApiPermission('roles:grant');
	if (denied) {
		return denied;
	}
	try {
		const { user, role, requested } = await resolve(request);
		if (!user || !role) {
			logger.audit(`Role grant failed: ${missingReason(user, requested)}, by user id ${viewer.id}`, 'failure');
			return NextResponse.json({ error: user ? 'Unknown role' : 'No account with that email' }, { status: 404 });
		}
		await db.userRole.upsert({
			where: { userId_roleId: { userId: user.id, roleId: role.id } },
			create: { userId: user.id, roleId: role.id, grantedById: viewer.id },
			update: {}
		});
		logger.audit(`Role ${role.name} granted to user id ${user.id} by user id ${viewer.id}`);
		await endSessions(user.id, `role ${role.name} granted`);
		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		logger.audit(`Role grant failed for user id ${viewer.id}: ${(error as Error).message}`, 'failure');
		return handleError(error as Error, request.method);
	}
}

/**
 * An admin removes a role. Admins cannot remove their own admin role, so there is always a way back in.
 *
 * @stig V-222454 | The application must generate audit records when successful/unsuccessful attempts to modify privileges occur.
 * @stig V-222458 | The application must generate audit records when successful/unsuccessful attempts to delete privileges occur.
 * @stig V-222520 | The application must require users to reauthenticate when organization-defined circumstances or situations require reauthentication.
 */
export async function DELETE(request: Request) {
	const { viewer, denied } = await requireApiPermission('roles:grant');
	if (denied) {
		return denied;
	}
	try {
		const { user, role, requested } = await resolve(request);
		if (!user || !role) {
			logger.audit(`Role removal failed: ${missingReason(user, requested)}, by user id ${viewer.id}`, 'failure');
			return NextResponse.json({ error: 'Not found' }, { status: 404 });
		}
		if (user.id === viewer.id && role.name === 'admin') {
			logger.audit(`Role removal refused: user id ${viewer.id} tried to remove their own admin role`, 'failure');
			return NextResponse.json({ error: 'You cannot remove your own admin role' }, { status: 409 });
		}
		await db.userRole.deleteMany({ where: { userId: user.id, roleId: role.id } });
		logger.audit(`Role ${role.name} removed from user id ${user.id} by user id ${viewer.id}`);
		await endSessions(user.id, `role ${role.name} removed`);
		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		logger.audit(`Role removal failed for user id ${viewer.id}: ${(error as Error).message}`, 'failure');
		return handleError(error as Error, request.method);
	}
}
