import type { Metadata } from 'next';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { db } from '@/db';
import { requirePagePermission } from '@/access/server';
import { problemStatusLabels, type ProblemStatusKey } from '@/content/problems';
import PortalFrame from '@/components/portal/PortalFrame';
import StatusBadge from '@/components/portal/StatusBadge';
import FilterBar from '@/components/manage/FilterBar';
import { Kicker } from '@/components/ui';
import { formatDate } from '@/utils/dates';

export const metadata: Metadata = { title: 'Manage Problems' };

type PageProps = { searchParams: Promise<{ status?: string; q?: string }> };

export default async function ManageProblemsPage({ searchParams }: Readonly<PageProps>) {
	const viewer = await requirePagePermission('problems:read');
	const { status, q } = await searchParams;
	const statusFilter = status && status in problemStatusLabels ? (status as ProblemStatusKey) : undefined;
	const search = q?.trim().slice(0, 100);

	const where: Prisma.ProblemWhereInput = {
		status: statusFilter,
		...(search && {
			OR: [
				{ title: { contains: search, mode: 'insensitive' } },
				{ directorate: { contains: search, mode: 'insensitive' } },
				{ reference: { contains: search, mode: 'insensitive' } }
			]
		})
	};

	const [problems, counts] = await Promise.all([
		db.problem.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			take: 200,
			select: { reference: true, title: true, directorate: true, status: true, createdAt: true }
		}),
		db.problem.groupBy({ by: ['status'], _count: { _all: true } })
	]);
	const countFor = (s: ProblemStatusKey) => counts.find((c) => c.status === s)?._count._all ?? 0;

	return (
		<PortalFrame label='Manage' title='Problems' email={viewer.email} back={{ href: '/portal', label: 'Portal' }}>
			<dl className='grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-3 lg:grid-cols-6'>
				{(Object.keys(problemStatusLabels) as ProblemStatusKey[]).map((s) => (
					<Link key={s} href={`/manage/problems?status=${s}`} className='bg-ods-black px-5 py-4 hover:bg-white/[0.03]'>
						<dt>
							<Kicker size='xs'>{problemStatusLabels[s]}</Kicker>
						</dt>
						<dd className='mt-2 text-2xl font-light'>{countFor(s)}</dd>
					</Link>
				))}
			</dl>

			<div className='mt-12'>
				<FilterBar
					resetHref='/manage/problems'
					selects={[
						{
							name: 'status',
							label: 'Stage',
							value: statusFilter,
							options: Object.entries(problemStatusLabels).map(([value, label]) => ({ value, label }))
						}
					]}
					search={{ name: 'q', placeholder: 'Title, directorate, or reference', value: search }}
				/>
			</div>

			{problems.length === 0 ? (
				<p className='mt-12 text-sm text-ods-muted'>No problems match these filters.</p>
			) : (
				<div className='mt-10 overflow-x-auto'>
					<table className='w-full min-w-[640px] text-left text-sm'>
						<thead>
							<tr className='border-b border-white/15'>
								{['Problem', 'Directorate', 'Submitted', 'Stage'].map((h) => (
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
							{problems.map((p) => (
								<tr key={p.reference} className='hover:bg-white/[0.02]'>
									<td className='py-4 pr-6'>
										<Link href={`/manage/problems/${p.reference}`} className='ods-link text-white'>
											{p.title}
										</Link>
										<Kicker size='xs' className='mt-1 block'>
											{p.reference}
										</Kicker>
									</td>
									<td className='py-4 pr-6 text-white/80'>{p.directorate}</td>
									<td className='py-4 pr-6 text-white/60'>{formatDate(p.createdAt)}</td>
									<td className='py-4'>
										<StatusBadge kind='problem' status={p.status} />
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
