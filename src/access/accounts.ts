/**
 * Account lifecycle for privileged roles: ending sessions, and the 35-day idle rule.
 *
 * Every user signs in with a CAC through EAMS-A, and the enterprise identity service handles
 * inactive accounts, so this app never locks anyone out. What the app does own is its
 * management roles: those lapse after 35 days without a sign-in and an admin re-grants them.
 *
 * No auth or Next.js imports, so the sign-in callback and API routes can both use it.
 */
import { db } from '@/db';
import logger from '@/logger';

export const ROLE_IDLE_LIMIT_DAYS = 35;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Ends every live session a user has, so their next request has to sign in again.
 * Sessions are expired rather than deleted, matching the sign-out behavior in auth.ts.
 *
 * @stig V-222520 | The application must require users to reauthenticate when organization-defined circumstances or situations require reauthentication.
 */
export async function endSessions(userId: string, reason: string): Promise<number> {
	const now = new Date();
	const { count } = await db.session.updateMany({
		where: { userId, expires: { gt: now } },
		data: { expires: now }
	});
	if (count > 0) {
		logger.audit(`Ended ${count} session(s) for user id ${userId}: ${reason}`);
	}
	return count;
}

/**
 * When the user last used the app: their most recent session activity (sessions update on
 * every request), or when they were most recently granted a role, so a fresh grant restarts
 * the clock. Null when the user has neither.
 */
export async function lastActivity(userId: string): Promise<Date | null> {
	const [session, grant] = await Promise.all([
		db.session.findFirst({ where: { userId }, orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
		db.userRole.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } })
	]);
	const times = [session?.updatedAt, grant?.createdAt].filter((t): t is Date => !!t);
	return times.length ? new Date(Math.max(...times.map((t) => t.getTime()))) : null;
}

/**
 * Run at sign-in. If the person holds management roles and has not used the app for more
 * than 35 days, the roles are removed and each removal is audit-logged. The person still
 * signs in as a standard user. Returns the names of the roles removed.
 *
 * @stig V-222411 | The application must automatically disable accounts after a 35 day period of account inactivity.
 * @stig V-222458 | The application must generate audit records when successful/unsuccessful attempts to delete privileges occur.
 * @stig V-222467 | The application must generate audit records for all account creations, modifications, disabling, and termination events.
 */
export async function lapseIdleRoles(userId: string, now = new Date()): Promise<string[]> {
	const held = await db.userRole.findMany({
		where: { userId },
		select: { roleId: true, role: { select: { name: true } } }
	});
	if (held.length === 0) {
		return [];
	}
	const last = await lastActivity(userId);
	if (!last || now.getTime() - last.getTime() <= ROLE_IDLE_LIMIT_DAYS * DAY_MS) {
		return [];
	}
	await db.userRole.deleteMany({ where: { userId } });
	const names = held.map((h) => h.role.name);
	for (const name of names) {
		logger.audit(
			`Role ${name} removed from user id ${userId}: no sign-in since ${last.toISOString()} (over ${ROLE_IDLE_LIMIT_DAYS} days)`
		);
	}
	return names;
}
