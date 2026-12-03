import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import logger from '@/logger';
import { can } from '@/access/permissions';
import { requirePagePermission } from '@/access/server';
import { routes } from '@/routes';
import { problemStatusLabels } from '@/content/problems';
import PortalFrame from '@/components/portal/PortalFrame';
import StatusBadge from '@/components/portal/StatusBadge';
import ProblemAnswers from '@/components/problems/ProblemAnswers';
import RecordUpdateForm from '@/components/manage/RecordUpdateForm';
import HistoryList from '@/components/manage/HistoryList';
import { Kicker } from '@/components/ui';
import { formatDate } from '@/utils/dates';

export const metadata: Metadata = { title: 'Manage Problem' };

const triageOptions = (['SUBMITTED', 'IN_REVIEW', 'SCOPING', 'SELECTED', 'DECLINED'] as const).map((value) => ({
	value,
	label: problemStatusLabels[value]
}));

export default async function ManageProblemPage({ params }: Readonly<{ params: Promise<{ reference: string }> }>) {
	const viewer = await requirePagePermission('problems:read');
	const { reference } = await params;

	const problem = await db.problem.findUnique({
		where: { reference },
		include: {
			submitter: { select: { name: true, email: true } },
			events: { orderBy: { createdAt: 'desc' }, include: { actor: { select: { name: true, email: true } } } }
		}
	});
	if (!problem) {
		notFound();
	}
	// Viewing a submission is access to PII, so it is audited like a change.
	logger.audit(`Problem ${reference} viewed by user id ${viewer.id}`);

	const canTriage = can(viewer.roles, 'problems:triage') && problem.status !== 'WITHDRAWN';

	return (
		<PortalFrame
			label={problem.reference}
			title={problem.title}
			email={viewer.email}
			back={{ href: '/manage/problems', label: 'Problems' }}
		>
			<div className='grid gap-16 lg:grid-cols-12'>
				<div className='lg:col-span-7'>
					<div className='mb-10 flex flex-wrap items-center gap-6'>
						<StatusBadge kind='problem' status={problem.status} />
						<Kicker size='xs'>
							Submitted {formatDate(problem.createdAt)} by {problem.submitter.name ?? 'Unknown'} ({problem.submitter.email})
						</Kicker>
					</div>
					<ProblemAnswers problem={problem} />
				</div>
				<aside className='space-y-12 lg:col-span-5'>
					{canTriage && (
						<RecordUpdateForm
							endpoint={routes.manageProblem(problem.reference)}
							currentStatus={problem.status}
							statusOptions={triageOptions}
							canChangeStatus
							canNote
							showSubmitterNote
						/>
					)}
					<div>
						<Kicker as='p' size='xs' className='mb-6'>
							History
						</Kicker>
						<HistoryList
							entries={problem.events.map((e) => ({
								id: e.id,
								type: e.type,
								from: e.fromStatus && problemStatusLabels[e.fromStatus],
								to: e.toStatus && problemStatusLabels[e.toStatus],
								note: e.note,
								submitterNote: e.submitterNote,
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
