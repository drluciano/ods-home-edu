import { connection } from 'next/server';
import { getFeaturedCohort } from '@/utils/cohorts';
import { windowLabel } from '@/content/cohorts';
import PortalSignIn from './PortalSignIn';

/** The sign-in screen with the featured cohort's window, read from the database. */
export default async function CohortSignIn() {
	await connection();
	const cohort = await getFeaturedCohort();
	return <PortalSignIn cohort={cohort ? { name: cohort.name, window: windowLabel(cohort) } : null} />;
}
