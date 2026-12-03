import { db } from '@/db';
import type { CohortWindow } from '@/content/cohorts';

const select = {
	id: true,
	slug: true,
	name: true,
	opensAt: true,
	closesAt: true,
	startsOn: true,
	tracks: true
} as const;

/** The cohort taking applications right now, if any. Windows cannot overlap, so there is at most one. */
export async function getOpenCohort(now = new Date()): Promise<CohortWindow | null> {
	return db.cohort.findFirst({
		where: { opensAt: { lte: now }, closesAt: { gte: now } },
		orderBy: { opensAt: 'asc' },
		select
	});
}

/** The cohort to feature on the portal: the open one, or else the next one to open. */
export async function getFeaturedCohort(now = new Date()): Promise<CohortWindow | null> {
	return (
		(await getOpenCohort(now)) ??
		db.cohort.findFirst({ where: { opensAt: { gt: now } }, orderBy: { opensAt: 'asc' }, select })
	);
}

/** Returns the name of a cohort whose window overlaps [opensAt, closesAt], ignoring `exceptId`. */
export async function overlappingCohort(opensAt: Date, closesAt: Date, exceptId?: string): Promise<string | null> {
	const clash = await db.cohort.findFirst({
		where: { opensAt: { lte: closesAt }, closesAt: { gte: opensAt }, ...(exceptId && { id: { not: exceptId } }) },
		select: { name: true }
	});
	return clash?.name ?? null;
}
