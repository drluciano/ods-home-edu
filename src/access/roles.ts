import { db } from '@/db';

/** Names of the roles a user holds, read from our own tables (never from the identity provider). */
export async function rolesFor(userId: string): Promise<string[]> {
	const rows = await db.userRole.findMany({ where: { userId }, select: { role: { select: { name: true } } } });
	return rows.map((row) => row.role.name);
}
