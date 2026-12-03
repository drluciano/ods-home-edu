import type { Metadata } from 'next';
import { db } from '@/db';
import { requirePagePermission } from '@/access/server';
import PortalFrame from '@/components/portal/PortalFrame';
import CohortForm from '@/components/manage/CohortForm';
import CohortRow from '@/components/manage/CohortRow';
import { SectionLabel } from '@/components/ui';

export const metadata: Metadata = { title: 'Manage Cohorts' };

export default async function ManageCohortsPage() {
	const viewer = await requirePagePermission('cohorts:manage');
	const cohorts = await db.cohort.findMany({
		orderBy: { opensAt: 'desc' },
		select: {
			id: true,
			slug: true,
			name: true,
			opensAt: true,
			closesAt: true,
			startsOn: true,
			tracks: true,
			_count: { select: { applications: true } }
		}
	});

	return (
		<PortalFrame label='Manage' title='Cohorts' email={viewer.email} back={{ href: '/portal', label: 'Portal' }}>
			<div className='grid gap-16 lg:grid-cols-12'>
				<section className='lg:col-span-7'>
					<SectionLabel index='01'>Application windows</SectionLabel>
					{cohorts.length === 0 ? (
						<p className='mt-8 text-sm text-ods-muted'>
							No cohorts yet. Until you create one, the portal tells people that applications are closed.
						</p>
					) : (
						<ul className='mt-8 divide-y divide-white/10 border-y border-white/10'>
							{cohorts.map(({ _count, ...cohort }) => (
								<CohortRow key={cohort.id} cohort={cohort} applicationCount={_count.applications} />
							))}
						</ul>
					)}
				</section>
				<section className='lg:col-span-5'>
					<SectionLabel index='02'>Create a cohort</SectionLabel>
					<div className='mt-8 border border-white/10 bg-ods-ink/60 p-6'>
						<CohortForm />
					</div>
				</section>
			</div>
		</PortalFrame>
	);
}
