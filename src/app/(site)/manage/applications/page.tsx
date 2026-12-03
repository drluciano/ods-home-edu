import type { Metadata } from 'next';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { db } from '@/db';
import { requirePagePermission } from '@/access/server';
import { applicationStatusLabels, type ApplicationStatusKey } from '@/content/problems';
import { trackNames } from '@/content/site';
import PortalFrame from '@/components/portal/PortalFrame';
import StatusBadge from '@/components/portal/StatusBadge';
import FilterBar from '@/components/manage/FilterBar';
import { Kicker } from '@/components/ui';
import { formatDate } from '@/utils/dates';

export const metadata: Metadata = { title: 'Manage Applications' };

type PageProps = { searchParams: Promise<{ status?: string; track?: string; cohort?: string; q?: string }> };

export default async function ManageApplicationsPage({ searchParams }: Readonly<PageProps>) {
	const viewer = await requirePagePermission('applications:read');
	const params = await searchParams;
	const status =
		params.status && params.status in applicationStatusLabels ? (params.status as ApplicationStatusKey) : undefined;
	const track = trackNames.includes(params.track ?? '') ? params.track : undefined;
	const cohortId = params.cohort?.slice(0, 60) || undefined;
	const search = params.q?.trim().slice(0, 100);

	const where: Prisma.ApplicationWhereInput = {
		status,
		track,
		cohortId,
		...(search && {
			OR: [
				{ fullName: { contains: search, mode: 'insensitive' } },
				{ unit: { contains: search, mode: 'insensitive' } },
				{ reference: { contains: search, mode: 'insensitive' } }
			]
		})
	};

	const [applications, cohorts] = await Promise.all([
		db.application.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			take: 200,
			select: {
				reference: true,
				fullName: true,
				rank: true,
				unit: true,
				track: true,
				cohort: { select: { name: true } },
				status: true,
				createdAt: true
			}
		}),
		db.cohort.findMany({ select: { id: true, name: true }, orderBy: { opensAt: 'desc' } })
	]);

	return (
		<PortalFrame label='Manage' title='Applications' email={viewer.email} back={{ href: '/portal', label: 'Portal' }}>
			<FilterBar
				resetHref='/manage/applications'
				selects={[
					{
						name: 'cohort',
						label: 'Cohort',
						value: cohortId,
						options: cohorts.map((c) => ({ value: c.id, label: c.name }))
					},
					{ name: 'track', label: 'Track', value: track, options: trackNames.map((t) => ({ value: t, label: t })) },
					{
						name: 'status',
						label: 'Status',
						value: status,
						options: Object.entries(applicationStatusLabels).map(([value, label]) => ({ value, label }))
					}
				]}
				search={{ name: 'q', placeholder: 'Name, unit, or reference', value: search }}
			/>

			{applications.length === 0 ? (
				<p className='mt-12 text-sm text-ods-muted'>No applications match these filters.</p>
			) : (
				<div className='mt-10 overflow-x-auto'>
					<table className='w-full min-w-[720px] text-left text-sm'>
						<thead>
							<tr className='border-b border-white/15'>
								{['Applicant', 'Unit', 'Track', 'Submitted', 'Status'].map((h) => (
									<th
										key={h}
										className='py-3 pr-6 font-mono text-[10px] font-normal tracking-ods-label text-ods-muted uppercase'
									>
										{h}
									</th>
								))}
							</tr>
						</thead>
						<tbody className='divide-y divide-white/10'>
							{applications.map((a) => (
								<tr key={a.reference} className='hover:bg-white/[0.02]'>
									<td className='py-4 pr-6'>
										<Link href={`/manage/applications/${a.reference}`} className='ods-link text-white'>
											{a.rank} {a.fullName}
										</Link>
										<Kicker size='xs' className='mt-1 block'>
											{a.reference} &middot; {a.cohort.name}
										</Kicker>
									</td>
									<td className='py-4 pr-6 text-white/80'>{a.unit}</td>
									<td className='py-4 pr-6 text-white/80'>{a.track}</td>
									<td className='py-4 pr-6 text-white/60'>{formatDate(a.createdAt)}</td>
									<td className='py-4'>
										<StatusBadge kind='application' status={a.status} />
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</PortalFrame>
	);
}
