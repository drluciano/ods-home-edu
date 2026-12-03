import { getViewer } from '@/access/server';
import { cohortBanner } from '@/content/cohorts';
import { getFeaturedCohort } from '@/utils/cohorts';
import SiteNav from './SiteNav';

/**
 * Reads who is signed in and the featured cohort on the server, then hands both to the nav.
 */
export default async function SiteHeader() {
	const [viewer, cohort] = await Promise.all([getViewer(), getFeaturedCohort()]);
	const account = viewer ? { name: viewer.name, email: viewer.email } : null;
	return <SiteNav banner={cohortBanner(cohort)} account={account} />;
}
