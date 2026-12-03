import type { Metadata } from 'next';
import { db } from '@/db';
import { getViewer } from '@/access/server';
import { getFeaturedCohort } from '@/utils/cohorts';
import { cohortState, startLabel, windowLabel } from '@/content/cohorts';
import PortalFrame from '@/components/portal/PortalFrame';
import ApplyFlow from '@/components/portal/ApplyFlow';
import StatusBadge from '@/components/portal/StatusBadge';
import { formatDate } from '@/utils/dates';
import { ArrowLink, Callout, Cell, CellGrid, Kicker } from '@/components/ui';

export const metadata: Metadata = {
	title: 'Apply',
	description: 'Apply for a future ODS cohort.'
};

export default async function ApplyPage() {
	const viewer = await getViewer();
	if (!viewer) {
		return null;
	}

	const cohort = await getFeaturedCohort();
	const isOpen = cohort ? cohortState(cohort) === 'open' : false;
	const existing = cohort ? await findApplication(viewer.id, cohort.id) : null;

	return (
		<PortalFrame
			label='Cohort application'
			title={
				<>
					Apply to <span className='text-white/50'>{cohort?.name ?? 'a cohort'}.</span>
				</>
			}
			email={viewer.email}
			back={{ href: '/portal', label: 'Portal' }}
		>
			<div className='grid gap-16 lg:grid-cols-12'>
				<aside className='lg:col-span-4'>
					<CellGrid className='lg:sticky lg:top-28'>
						<Row label='Cohort' value={cohort?.name ?? 'None scheduled'} />
						<Row label='Window' value={cohort ? windowLabel(cohort) : 'Closed'} />
						<Row label='Start' value={cohort ? startLabel(cohort) : 'TBD'} />
					</CellGrid>
				</aside>
				<div className='lg:col-span-8'>
					{existing && (
						<Callout className='p-10'>
							<Kicker as='p' tone='accent'>
								Already applied
							</Kicker>
							<h2 className='mt-6 text-3xl font-light'>Your application is on file.</h2>
							<p className='mt-4 max-w-lg text-sm leading-relaxed text-ods-muted'>
								You applied to the {existing.track} track with reference{' '}
								<span className='font-mono text-white'>{existing.reference}</span>. Each person can apply once per cohort.
							</p>
							<div className='mt-6'>
								<StatusBadge kind='application' status={existing.status} />
							</div>
							<div className='mt-8'>
								<ArrowLink href='/portal'>Back to your portal</ArrowLink>
							</div>
						</Callout>
					)}
					{!existing && cohort && isOpen && <ApplyFlow tracks={cohort.tracks} />}
					{!existing && !isOpen && (
						<Callout className='p-10'>
							<Kicker as='p' tone='accent'>
								{cohort ? 'Opening soon' : 'Applications closed'}
							</Kicker>
							<h2 className='mt-6 text-3xl font-light'>
								{cohort
									? `${cohort.name} opens on ${formatDate(cohort.opensAt)}.`
									: 'No cohort is taking applications right now.'}
							</h2>
							<p className='mt-4 max-w-lg text-sm leading-relaxed text-ods-muted'>
								{cohort
									? 'Come back once the window opens to start your application.'
									: 'Check back here when the next cohort is announced. In the meantime, the Tracks page explains what each role does.'}
							</p>
							<div className='mt-8'>
								<ArrowLink href={cohort ? '/portal' : '/tracks'}>
									{cohort ? 'Back to your portal' : 'Explore the tracks'}
								</ArrowLink>
							</div>
						</Callout>
					)}
				</div>
			</div>
		</PortalFrame>
	);
}

function Row({ label, value }: Readonly<{ label: string; value: string }>) {
	return (
		<Cell className='flex items-center justify-between px-5 py-4'>
			<Kicker size='xs'>{label}</Kicker>
			<span className='text-sm text-white'>{value}</span>
		</Cell>
	);
}

function findApplication(userId: string, cohortId: string) {
	return db.application.findUnique({
		where: { userId_cohortId: { userId, cohortId } },
		select: { reference: true, status: true, track: true }
	});
}
