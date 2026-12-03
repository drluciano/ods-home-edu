/**
 * @stig V-222615 | The application performing organization-defined security functions must verify correct operation of security functions.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '@/db';
import { endSessions, lapseIdleRoles, ROLE_IDLE_LIMIT_DAYS } from '@/access/accounts';
import { sessionRef } from '@/utils/session-ref';

vi.mock('@/db', () => ({
	db: {
		session: { updateMany: vi.fn(), findFirst: vi.fn() },
		userRole: { findMany: vi.fn(), findFirst: vi.fn(), deleteMany: vi.fn() }
	}
}));
vi.mock('@/logger', () => ({ default: { audit: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const DAY = 24 * 60 * 60 * 1000;
const now = new Date('2026-12-02T12:00:00Z');
const daysAgo = (n: number) => new Date(now.getTime() - n * DAY);

beforeEach(() => {
	vi.resetAllMocks();
});

describe('lapseIdleRoles', () => {
	it('does nothing for a user with no roles', async () => {
		vi.mocked(db.userRole.findMany).mockResolvedValue([]);
		expect(await lapseIdleRoles('u1', now)).toEqual([]);
		expect(db.userRole.deleteMany).not.toHaveBeenCalled();
	});

	it('keeps roles for someone active within the limit', async () => {
		vi.mocked(db.userRole.findMany).mockResolvedValue([{ roleId: 'r1', role: { name: 'admin' } }] as never);
		vi.mocked(db.session.findFirst).mockResolvedValue({ updatedAt: daysAgo(ROLE_IDLE_LIMIT_DAYS - 1) } as never);
		vi.mocked(db.userRole.findFirst).mockResolvedValue({ createdAt: daysAgo(90) } as never);
		expect(await lapseIdleRoles('u1', now)).toEqual([]);
		expect(db.userRole.deleteMany).not.toHaveBeenCalled();
	});

	it('removes every role after more than the limit without a sign-in', async () => {
		vi.mocked(db.userRole.findMany).mockResolvedValue([
			{ roleId: 'r1', role: { name: 'admin' } },
			{ roleId: 'r2', role: { name: 'interviewer' } }
		] as never);
		vi.mocked(db.session.findFirst).mockResolvedValue({ updatedAt: daysAgo(ROLE_IDLE_LIMIT_DAYS + 1) } as never);
		vi.mocked(db.userRole.findFirst).mockResolvedValue({ createdAt: daysAgo(120) } as never);
		expect(await lapseIdleRoles('u1', now)).toEqual(['admin', 'interviewer']);
		expect(db.userRole.deleteMany).toHaveBeenCalledWith({ where: { userId: 'u1' } });
	});

	it('counts a recent grant as activity, so a fresh grant is not removed at once', async () => {
		vi.mocked(db.userRole.findMany).mockResolvedValue([{ roleId: 'r1', role: { name: 'admin' } }] as never);
		vi.mocked(db.session.findFirst).mockResolvedValue({ updatedAt: daysAgo(200) } as never);
		vi.mocked(db.userRole.findFirst).mockResolvedValue({ createdAt: daysAgo(2) } as never);
		expect(await lapseIdleRoles('u1', now)).toEqual([]);
	});
});

describe('endSessions', () => {
	it('expires the live sessions of the user', async () => {
		vi.mocked(db.session.updateMany).mockResolvedValue({ count: 2 });
		expect(await endSessions('u1', 'role changed')).toBe(2);
		const [args] = vi.mocked(db.session.updateMany).mock.calls[0] ?? [];
		expect(args?.where?.userId).toBe('u1');
	});
});

describe('sessionRef', () => {
	it('never returns the token itself', () => {
		const token = '7f1c2a9e-1111-2222-3333-444455556666';
		const ref = sessionRef(token);
		expect(ref).not.toContain(token);
		expect(ref).toMatch(/^sess_[0-9a-f]{16}$/);
		expect(sessionRef(token)).toBe(ref);
	});

	it('marks a missing token', () => {
		expect(sessionRef(undefined)).toBe('not-set');
	});
});
