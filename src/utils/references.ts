import { randomUUID } from 'crypto';

/** Short, human-friendly reference like ODS-1A2B3C4D or PRB-1A2B3C4D. */
export function newReference(prefix: 'ODS' | 'PRB'): string {
	return `${prefix}-${randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

/** True when a Prisma error is a unique constraint violation. */
export function isUniqueViolation(error: unknown): boolean {
	return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
