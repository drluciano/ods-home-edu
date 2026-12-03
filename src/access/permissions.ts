/**
 * Role -> permission mapping. Pages and APIs check permissions, never role names,
 * so a person can hold several roles and adding a role is one row in the `roles`
 * table plus one entry here.
 *
 * Roles are stored in our own database and granted by an admin. They never come from
 * the identity provider, so moving sign-in from Keycloak to CAC/PIV changes nothing here.
 *
 * This file has no server imports so client components can use it to show or hide links.
 * Hiding a link is never the control: every page and API checks on the server.
 */

export const permissions = [
	'problems:read',
	'problems:triage',
	'applications:read',
	'applications:review',
	'applications:note',
	'cohorts:manage',
	'portfolio:manage',
	'roles:grant'
] as const;

export type Permission = (typeof permissions)[number];

export const rolePermissions: Record<string, readonly Permission[]> = {
	admin: permissions,
	'problem-manager': ['problems:read', 'problems:triage'],
	'application-reviewer': ['applications:read', 'applications:review', 'applications:note', 'cohorts:manage'],
	// Interviewers see every field of an application. Limiting them to assigned applicants
	// needs an assignment table, which comes with the interview workflow.
	interviewer: ['applications:read', 'applications:note'],
	'portfolio-manager': ['portfolio:manage'],
	leadership: ['problems:read', 'applications:read']
};

export function permissionsFor(roles: readonly string[]): Set<Permission> {
	const granted = new Set<Permission>();
	for (const role of roles) {
		for (const permission of rolePermissions[role] ?? []) {
			granted.add(permission);
		}
	}
	return granted;
}

export function can(roles: readonly string[] | undefined, permission: Permission): boolean {
	return permissionsFor(roles ?? []).has(permission);
}
