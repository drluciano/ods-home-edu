import { formatDate } from '@/utils/dates';

/** The fields the site needs to show an application window. Safe to pass to client components. */
export type CohortWindow = {
	id: string;
	slug: string;
	name: string;
	opensAt: Date | string;
	closesAt: Date | string;
	startsOn: Date | string | null;
	tracks: string[];
};

export type CohortState = 'upcoming' | 'open' | 'closed';

export const cohortStateLabels: Record<CohortState, string> = {
	upcoming: 'Opens soon',
	open: 'Applications open',
	closed: 'Closed'
};

export function cohortState(cohort: Pick<CohortWindow, 'opensAt' | 'closesAt'>, now = new Date()): CohortState {
	if (now < new Date(cohort.opensAt)) {
		return 'upcoming';
	}
	return now <= new Date(cohort.closesAt) ? 'open' : 'closed';
}

/** "Open until 31 Jan 2027", "Opens 01 Mar 2027", or "Closed 31 Jan 2027". */
export function windowLabel(cohort: Pick<CohortWindow, 'opensAt' | 'closesAt'>, now = new Date()): string {
	const state = cohortState(cohort, now);
	if (state === 'upcoming') {
		return `Opens ${formatDate(cohort.opensAt)}`;
	}
	if (state === 'open') {
		return `Open until ${formatDate(cohort.closesAt)}`;
	}
	return `Closed ${formatDate(cohort.closesAt)}`;
}

export function startLabel(cohort: Pick<CohortWindow, 'startsOn'>): string {
	return cohort.startsOn ? formatDate(cohort.startsOn) : 'Start date TBD';
}

/** "2027-01-31" for a date input, read in UTC like every other date on the site. */
export function toDateInput(date: Date | string | null): string {
	return date ? new Date(date).toISOString().slice(0, 10) : '';
}

/** What the site-wide banner says. Built on the server so every visitor sees the same dates. */
export type CohortBanner = { open: boolean; message: string; action?: { href: string; label: string } };

export function cohortBanner(cohort: CohortWindow | null, now = new Date()): CohortBanner {
	if (!cohort) {
		return { open: false, message: 'Applications are closed. The next cohort will be announced here.' };
	}
	const start = cohort.startsOn ? ` Training starts ${formatDate(cohort.startsOn)}.` : '';
	if (cohortState(cohort, now) === 'open') {
		return {
			open: true,
			message: `Applications for ${cohort.name} are open through ${formatDate(cohort.closesAt)}.${start}`,
			action: { href: '/portal/apply', label: 'Apply' }
		};
	}
	return {
		open: false,
		message: `Applications are closed. ${cohort.name} opens ${formatDate(cohort.opensAt)}.${start}`
	};
}
