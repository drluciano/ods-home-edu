import { describe, expect, it } from 'vitest';
import { can, manageAreasFor, permissionsFor } from '@/access/permissions';

describe('permissions', () => {
	it('grants nothing to a user with no roles', () => {
		expect(permissionsFor([]).size).toBe(0);
		expect(can(undefined, 'problems:read')).toBe(false);
		expect(manageAreasFor([])).toEqual([]);
	});

	it('combines permissions across several roles', () => {
		const roles = ['problem-manager', 'portfolio-manager'];
		expect(can(roles, 'problems:triage')).toBe(true);
		expect(can(roles, 'portfolio:manage')).toBe(true);
		expect(can(roles, 'applications:read')).toBe(false);
	});

	it('keeps leadership read-only', () => {
		expect(can(['leadership'], 'problems:read')).toBe(true);
		expect(can(['leadership'], 'problems:triage')).toBe(false);
		expect(can(['leadership'], 'applications:review')).toBe(false);
	});

	it('lets interviewers read and note applications but not change status', () => {
		expect(can(['interviewer'], 'applications:read')).toBe(true);
		expect(can(['interviewer'], 'applications:note')).toBe(true);
		expect(can(['interviewer'], 'applications:review')).toBe(false);
	});

	it('gives admins every manage area', () => {
		expect(manageAreasFor(['admin']).map((a) => a.href)).toEqual([
			'/manage/problems',
			'/manage/applications',
			'/manage/cohorts',
			'/manage/portfolio',
			'/manage/people'
		]);
	});

	it('ignores unknown role names', () => {
		expect(can(['not-a-role'], 'roles:grant')).toBe(false);
	});
});
