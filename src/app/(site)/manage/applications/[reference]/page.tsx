import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import logger from '@/logger';
import { can } from '@/access/permissions';
import { requirePagePermission } from '@/access/server';
import { routes } from '@/routes';
import { applicationStatusLabels } from '@/content/problems';
import PortalFrame from '@/components/portal/PortalFrame';
import StatusBadge from '@/components/portal/StatusBadge';
import RecordUpdateForm from '@/components/manage/RecordUpdateForm';
import HistoryList from '@/components/manage/HistoryList';
import { Kicker } from '@/components/ui';
import { formatDate } from '@/utils/dates';

export const metadata: Metadata = { title: 'Manage Application' };

const reviewOptions = (['SUBMITTED', 'IN_REVIEW', 'INTERVIEW', 'SELECTED', 'NOT_SELECTED'] as const).map((value) => ({
	value,
	label: applicationStatusLabels[value]
}));

export default async function ManageApplicationPage({ params }: Readonly<{ params: Promise<{ reference: string }> }>) {
	const viewer = await requirePagePermission('applications:read');
	const { reference } = await params;

	const application = await db.application.findUnique({
		where: { reference },
		include: {
			cohort: { select: { name: true } },
			events: { orderBy: { createdAt: 'desc' }, include: { actor: { select: { name: true, email: true } } } }
		}
	});
	if (!application) {
		notFound();
	}
	// Viewing an application is access to PII, so it is audited like a change.
	logger.audit(`Application ${reference} viewed by user id ${viewer.id}`);

	const canReview = can(viewer.roles, 'applications:review') && application.status !== 'WITHDRAWN';
	const canNote = can(viewer.roles, 'applications:note');

	const details: [string, string][] = [
		['Rank', application.rank],
		['MOS / AOC', application.mos],
		['Unit', application.unit],
		['Email', application.email],
		['Phone', application.phone ?? 'Not given'],
		['Track', application.track],
		['Software experience', application.experience],
		['Cohort', application.cohort.name]
	];

	return (
		<PortalFrame
			label={application.reference}
			title={application.fullName}
			email={viewer.email}
			back={{ href: '/manage/applications', label: 'Applications' }}
		>
			<div className='grid gap-16 lg:grid-cols-12'>
				<div className='space-y-12 lg:col-span-7'>
					<div className='flex flex-wrap items-center gap-6'>
						<StatusBadge kind='application' status={application.status} />
						<Kicker size='xs'>Submitted {formatDate(application.createdAt)}</Kicker>
					</div>
					<dl className='grid gap-8 border-y border-white/10 py-8 sm:grid-cols-2'>
						{details.map(([label, value]) => (
							<div key={label}>
								<Kicker as='p' size='xs'>
									{label}
								</Kicker>
								<dd className='mt-3 text-sm text-white'>{value}</dd>
							</div>
						))}
					</dl>
					<section>
						<Kicker as='h3' size='xs'>
							Links
						</Kicker>
						{/* Shown as text, never as clickable links, so nothing an applicant typed runs in a reviewer's browser. */}
						<p className='mt-4 whitespace-pre-wrap break-all font-mono text-xs text-white/80'>
							{application.links || 'None given'}
						</p>
					</section>
					<section>
						<Kicker as='h3' size='xs'>
							Why the ODS?
						</Kicker>
						<p className='mt-4 whitespace-pre-wrap text-sm leading-relaxed text-white/85'>{application.statement}</p>
					</section>
				</div>
				<aside className='space-y-12 lg:col-span-5'>
					{(canReview || canNote) && (
						<RecordUpdateForm
							endpoint={routes.manageApplication(application.reference)}
							currentStatus={application.status}
							statusOptions={reviewOptions}
							canChangeStatus={canReview}
							canNote={canNote}
						/>
					)}
					<div>
						<Kicker as='p' size='xs' className='mb-6'>
							History
						</Kicker>
						<HistoryList
							entries={application.events.map((e) => ({
								id: e.id,
								type: e.type,
								from: e.fromStatus && applicationStatusLabels[e.fromStatus],
								to: e.toStatus && applicationStatusLabels[e.toStatus],
								note: e.note,
								actor: e.actor.name ?? e.actor.email,
								createdAt: e.createdAt
							}))}
						/>
					</div>
				</aside>
			</div>
		</PortalFrame>
	);
}
