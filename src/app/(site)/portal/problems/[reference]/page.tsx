import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { getViewer } from '@/access/server';
import { problemStatusHelp, problemStatusLabels, withdrawableStatuses } from '@/content/problems';
import PortalFrame from '@/components/portal/PortalFrame';
import StatusBadge from '@/components/portal/StatusBadge';
import WithdrawProblemButton from '@/components/portal/WithdrawProblemButton';
import ProblemAnswers from '@/components/problems/ProblemAnswers';
import { Callout, Kicker } from '@/components/ui';
import { formatDate } from '@/utils/dates';

export const metadata: Metadata = { title: 'Your Problem Submission' };

type PageProps = {
	params: Promise<{ reference: string }>;
	searchParams: Promise<{ submitted?: string }>;
};

export default async function ProblemDetailPage({ params, searchParams }: Readonly<PageProps>) {
	const viewer = await getViewer();
	if (!viewer) {
		return null;
	}
	const { reference } = await params;
	const { submitted } = await searchParams;

	const problem = await db.problem.findUnique({
		where: { reference },
		include: {
			// The submitter sees stage changes and notes written for them, never internal notes.
			events: {
				where: { OR: [{ type: { in: ['SUBMITTED', 'STATUS_CHANGED', 'WITHDRAWN'] } }, { submitterNote: { not: null } }] },
				orderBy: { createdAt: 'desc' },
				select: { id: true, type: true, toStatus: true, submitterNote: true, createdAt: true }
			}
		}
	});
	// Someone else's problem looks the same as a missing one.
	if (problem?.submitterId !== viewer.id) {
		notFound();
	}

	return (
		<PortalFrame
			label={problem.reference}
			title={problem.title}
			email={viewer.email}
			back={{ href: '/portal', label: 'Portal' }}
		>
			{submitted && (
				<Callout role='status' className='mb-12 p-8'>
					<Kicker as='p' tone='accent'>
						Problem received
					</Kicker>
					<p className='mt-4 max-w-xl text-sm leading-relaxed text-white/85'>
						Thank you. Your reference is <span className='font-mono text-white'>{problem.reference}</span>, and you can come
						back here any time to see where it stands.
					</p>
				</Callout>
			)}

			<div className='grid gap-16 lg:grid-cols-12'>
				<aside className='lg:col-span-4'>
					<div className='space-y-10 lg:sticky lg:top-28'>
						<div>
							<Kicker as='p' size='xs'>
								Current stage
							</Kicker>
							<div className='mt-4'>
								<StatusBadge kind='problem' status={problem.status} />
							</div>
							<p className='mt-4 text-sm leading-relaxed text-ods-muted'>{problemStatusHelp[problem.status]}</p>
						</div>

						<div>
							<Kicker as='p' size='xs'>
								History
							</Kicker>
							<ol className='mt-4 space-y-5 border-l border-white/15 pl-5'>
								{problem.events.map((event) => (
									<li key={event.id}>
										<p className='text-sm text-white'>
											{event.toStatus && event.type !== 'NOTE_ADDED' ? problemStatusLabels[event.toStatus] : 'Note from the team'}
										</p>
										{event.submitterNote && (
											<p className='mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ods-muted'>{event.submitterNote}</p>
										)}
										<Kicker size='xs' className='mt-2 block'>
											{formatDate(event.createdAt)}
										</Kicker>
									</li>
								))}
							</ol>
						</div>

						{withdrawableStatuses.includes(problem.status) && <WithdrawProblemButton reference={problem.reference} />}
					</div>
				</aside>
				<div className='lg:col-span-8'>
					<ProblemAnswers problem={problem} />
				</div>
			</div>
		</PortalFrame>
	);
}
