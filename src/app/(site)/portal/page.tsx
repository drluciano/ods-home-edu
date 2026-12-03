import type { Metadata } from 'next';
import Link from 'next/link';
import { db } from '@/db';
import { getViewer } from '@/access/server';
import { manageAreasFor } from '@/access/permissions';
import { getFeaturedCohort } from '@/utils/cohorts';
import { cohortState, startLabel, windowLabel } from '@/content/cohorts';
import { problemStatusHelp } from '@/content/problems';
import PortalFrame from '@/components/portal/PortalFrame';
import StatusBadge from '@/components/portal/StatusBadge';
import { ArrowLink, Cell, CellGrid, Kicker, SectionLabel } from '@/components/ui';
import { formatDate } from '@/utils/dates';

export const metadata: Metadata = {
	title: 'Portal',
	description: 'Your problem submissions and cohort applications, and where each one stands.'
};

export default async function PortalPage() {
	const viewer = await getViewer();
	// The layout shows the sign-in screen to anyone without a session.
	if (!viewer) {
		return null;
	}

	const [problems, applications, cohort] = await Promise.all([
		db.problem.findMany({
			where: { submitterId: viewer.id },
			orderBy: { createdAt: 'desc' },
			select: {
				reference: true,
				title: true,
				status: true,
				createdAt: true,
				events: {
					where: { submitterNote: { not: null } },
					orderBy: { createdAt: 'desc' },
					take: 1,
					select: { submitterNote: true }
				}
			}
		}),
		db.application.findMany({
			where: { userId: viewer.id },
			orderBy: { createdAt: 'desc' },
			select: {
				reference: true,
				cohortId: true,
				cohort: { select: { name: true } },
				track: true,
				status: true,
				createdAt: true
			}
		}),
		getFeaturedCohort()
	]);

	const canApply =
		cohort !== null && cohortState(cohort) === 'open' && !applications.some((a) => a.cohortId === cohort.id);
	const areas = manageAreasFor(viewer.roles);
	const firstName = viewer.name?.split(' ')[0] ?? 'there';

	return (
		<PortalFrame
			label='Portal'
			title={
				<>
					Welcome, <span className='text-white/50'>{firstName}.</span>
				</>
			}
			email={viewer.email}
		>
			<div className='grid gap-16 lg:grid-cols-12'>
				<div className='space-y-20 lg:col-span-8'>
					<section aria-labelledby='my-problems'>
						<div className='flex items-end justify-between gap-6'>
							<SectionLabel index='01'>
								<span id='my-problems'>My problem submissions</span>
							</SectionLabel>
							<Link
								href='/portal/problems/new'
								className='ods-link font-mono text-[11px] tracking-ods-wide text-white/70 uppercase hover:text-white'
							>
								Submit a problem
							</Link>
						</div>
						{problems.length === 0 ? (
							<EmptyState
								body='You have not submitted a problem yet. If something in your directorate keeps getting in the way, tell us about it.'
								href='/problems'
								action='How problem submission works'
							/>
						) : (
							<ul className='mt-8 divide-y divide-white/10 border-y border-white/10'>
								{problems.map((p) => (
									<li key={p.reference}>
										<Link
											href={`/portal/problems/${p.reference}`}
											className='group flex flex-col gap-3 py-6 transition-colors duration-300 hover:bg-white/[0.02] sm:flex-row sm:items-start sm:justify-between'
										>
											<div className='max-w-xl'>
												<p className='text-lg font-light group-hover:text-white'>{p.title}</p>
												<p className='mt-2 text-sm leading-relaxed text-ods-muted'>
													{p.events[0]?.submitterNote ?? problemStatusHelp[p.status]}
												</p>
												<Kicker size='xs' className='mt-3 block'>
													{p.reference} &middot; Submitted {formatDate(p.createdAt)}
												</Kicker>
											</div>
											<StatusBadge kind='problem' status={p.status} />
										</Link>
									</li>
								))}
							</ul>
						)}
					</section>

					<section aria-labelledby='my-applications'>
						<div className='flex items-end justify-between gap-6'>
							<SectionLabel index='02'>
								<span id='my-applications'>My cohort applications</span>
							</SectionLabel>
							{canApply && (
								<Link
									href='/portal/apply'
									className='ods-link font-mono text-[11px] tracking-ods-wide text-white/70 uppercase hover:text-white'
								>
									Apply to {cohort?.name}
								</Link>
							)}
						</div>
						{applications.length === 0 ? (
							<EmptyState body={noApplicationsCopy(cohort)} href='/portal/apply' action='Start an application' />
						) : (
							<ul className='mt-8 divide-y divide-white/10 border-y border-white/10'>
								{applications.map((a) => (
									<li key={a.reference} className='flex flex-col gap-3 py-6 sm:flex-row sm:items-start sm:justify-between'>
										<div>
											<p className='text-lg font-light'>
												{a.track} <span className='text-white/50'>&middot; {a.cohort.name}</span>
											</p>
											<Kicker size='xs' className='mt-3 block'>
												{a.reference} &middot; Submitted {formatDate(a.createdAt)}
											</Kicker>
										</div>
										<StatusBadge kind='application' status={a.status} />
									</li>
								))}
							</ul>
						)}
					</section>
				</div>

				<aside className='lg:col-span-4'>
					<div className='space-y-10 lg:sticky lg:top-28'>
						<CellGrid>
							<StatusRow label='Cohort' value={cohort?.name ?? 'None scheduled'} />
							<StatusRow label='Window' value={cohort ? windowLabel(cohort) : 'Closed'} accent />
							<StatusRow label='Start' value={cohort ? startLabel(cohort) : 'TBD'} />
						</CellGrid>

						{areas.length > 0 && (
							<div>
								<Kicker as='p'>Manage</Kicker>
								<CellGrid className='mt-4'>
									{areas.map((area) => (
										<Cell key={area.href}>
											<Link href={area.href} className='group block px-5 py-5 transition-colors hover:bg-white/[0.03]'>
												<span className='flex items-center justify-between text-sm'>
													{area.label}
													<span className='text-ods-muted transition-transform duration-300 group-hover:translate-x-1'>&rarr;</span>
												</span>
												<span className='mt-2 block text-xs leading-relaxed text-ods-muted'>{area.description}</span>
											</Link>
										</Cell>
									))}
								</CellGrid>
							</div>
						)}
					</div>
				</aside>
			</div>
		</PortalFrame>
	);
}

function EmptyState({ body, href, action }: Readonly<{ body: string; href: string; action: string }>) {
	return (
		<div className='mt-8 border border-dashed border-white/15 p-8'>
			<p className='max-w-md text-sm leading-relaxed text-ods-muted'>{body}</p>
			<div className='mt-6'>
				<ArrowLink href={href}>{action}</ArrowLink>
			</div>
		</div>
	);
}

function StatusRow({ label, value, accent = false }: Readonly<{ label: string; value: string; accent?: boolean }>) {
	return (
		<Cell className='flex items-center justify-between px-5 py-4'>
			<Kicker size='xs'>{label}</Kicker>
			<span className={`text-sm ${accent ? 'text-ods-accent-text' : 'text-white'}`}>{value}</span>
		</Cell>
	);
}

function noApplicationsCopy(cohort: Awaited<ReturnType<typeof getFeaturedCohort>>): string {
	if (!cohort) {
		return 'You have not applied to a cohort yet. No cohort is taking applications right now.';
	}
	// Open reads "is open until 01 Feb 2027"; upcoming reads "opens 01 Mar 2027".
	const verb = cohortState(cohort) === 'open' ? ' is' : '';
	return `You have not applied to a cohort yet. ${cohort.name}${verb} ${windowLabel(cohort).toLowerCase()}.`;
}
