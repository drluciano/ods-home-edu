import { describe, expect, it } from 'vitest';
import { cohortBanner, cohortState, startLabel, toDateInput, windowLabel } from '@/content/cohorts';
import { cohortData, cohortSchema } from '@/app/api/protected/manage/validation';

const window = { opensAt: '2027-01-01T00:00:00.000Z', closesAt: '2027-01-31T23:59:59.999Z' };

describe('cohort windows', () => {
	it('is upcoming before it opens, open during, and closed after', () => {
		expect(cohortState(window, new Date('2026-12-31T23:59:59Z'))).toBe('upcoming');
		expect(cohortState(window, new Date('2027-01-01T00:00:00Z'))).toBe('open');
		expect(cohortState(window, new Date('2027-01-31T23:00:00Z'))).toBe('open');
		expect(cohortState(window, new Date('2027-02-01T00:00:00Z'))).toBe('closed');
	});

	it('labels the window for each state', () => {
		expect(windowLabel(window, new Date('2026-12-01'))).toBe('Opens 01 Jan 2027');
		expect(windowLabel(window, new Date('2027-01-10'))).toBe('Open until 31 Jan 2027');
		expect(windowLabel(window, new Date('2027-03-01'))).toBe('Closed 31 Jan 2027');
		expect(startLabel({ startsOn: null })).toBe('Start date TBD');
		expect(toDateInput(window.closesAt)).toBe('2027-01-31');
	});
});

describe('cohortSchema', () => {
	const valid = {
		slug: 'cohort-3',
		name: 'Cohort 3',
		opensOn: '2027-01-01',
		closesOn: '2027-01-31',
		startsOn: '',
		tracks: ['Software Engineering']
	};

	it('accepts a valid cohort and spans whole UTC days', () => {
		const parsed = cohortSchema.parse(valid);
		const data = cohortData(parsed);
		expect(data.opensAt.toISOString()).toBe('2027-01-01T00:00:00.000Z');
		expect(data.closesAt.toISOString()).toBe('2027-01-31T23:59:59.999Z');
		expect(data.startsOn).toBeNull();
	});

	it('rejects a window that closes before it opens', () => {
		expect(cohortSchema.safeParse({ ...valid, closesOn: '2026-12-31' }).success).toBe(false);
	});

	it('rejects unknown or missing tracks', () => {
		expect(cohortSchema.safeParse({ ...valid, tracks: [] }).success).toBe(false);
		expect(cohortSchema.safeParse({ ...valid, tracks: ['Underwater Basket Weaving'] }).success).toBe(false);
	});
});

describe('cohortBanner', () => {
	const cohort = { id: 'c', slug: 'c', name: 'Cohort 3', startsOn: null, tracks: [], ...window };

	it('says applications are open, with the close date and an Apply link', () => {
		const banner = cohortBanner(cohort, new Date('2027-01-10'));
		expect(banner.open).toBe(true);
		expect(banner.message).toBe('Applications for Cohort 3 are open through 31 Jan 2027.');
		expect(banner.action?.href).toBe('/portal/apply');
	});

	it('says when the next window opens, and adds the training start when known', () => {
		const banner = cohortBanner({ ...cohort, startsOn: '2027-04-01' }, new Date('2026-12-10'));
		expect(banner.open).toBe(false);
		expect(banner.message).toBe('Applications are closed. Cohort 3 opens 01 Jan 2027. Training starts 01 Apr 2027.');
		expect(banner.action).toBeUndefined();
	});

	it('says applications are closed when no cohort is scheduled', () => {
		expect(cohortBanner(null).message).toBe('Applications are closed. The next cohort will be announced here.');
	});
});
