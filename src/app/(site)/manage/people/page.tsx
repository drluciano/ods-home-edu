import type { Metadata } from 'next';
import { db } from '@/db';
import { requirePagePermission } from '@/access/server';
import { rolePermissions } from '@/access/permissions';
import PortalFrame from '@/components/portal/PortalFrame';
import { GrantRoleForm, RemoveRoleButton } from '@/components/manage/RoleControls';
import { ROLE_IDLE_LIMIT_DAYS } from '@/access/accounts';
import { Kicker, SectionLabel } from '@/components/ui';

export const metadata: Metadata = { title: 'Manage People' };

export default async function ManagePeoplePage() {
	const viewer = await requirePagePermission('roles:grant');
	const [roles, people] = await Promise.all([
		db.role.findMany({ orderBy: { label: 'asc' }, select: { name: true, label: true, description: true } }),
		db.user.findMany({
			where: { roles: { some: {} } },
			orderBy: { email: 'asc' },
			select: {
				email: true,
				name: true,
				roles: { select: { role: { select: { name: true, label: true } } } }
			}
		})
	]);

	return (
		<PortalFrame label='Manage' title='People' email={viewer.email} back={{ href: '/portal', label: 'Portal' }}>
			<div className='grid gap-16 lg:grid-cols-12'>
				<section className='lg:col-span-7'>
					<SectionLabel index='01'>People with roles</SectionLabel>
					<p className='mt-4 text-sm leading-relaxed text-ods-muted'>
						Roles lapse automatically when someone hasn&apos;t signed in for {ROLE_IDLE_LIMIT_DAYS} days; grant them again
						here if they still need them. Changing someone&apos;s roles signs them out so the change takes effect at their
						next sign-in.
					</p>
					<ul className='mt-8 divide-y divide-white/10 border-y border-white/10'>
						{people.map((person) => (
							<li key={person.email} className='flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between'>
								<div>
									<p className='text-base text-white'>{person.name ?? person.email}</p>
									<Kicker size='xs' className='mt-1 block normal-case tracking-normal'>
										{person.email}
									</Kicker>
								</div>
								<div className='flex flex-wrap items-center gap-2'>
									{person.roles.map(({ role }) => (
										<RemoveRoleButton key={role.name} email={person.email} role={role.name} label={role.label} />
									))}
								</div>
							</li>
						))}
					</ul>
				</section>
				<aside className='space-y-12 lg:col-span-5'>
					<div className='border border-white/10 bg-ods-ink/60 p-6'>
						<GrantRoleForm roles={roles} />
					</div>
					<div>
						<SectionLabel index='02'>What each role can do</SectionLabel>
						<dl className='mt-6 space-y-5'>
							{roles.map((role) => (
								<div key={role.name}>
									<dt className='text-sm text-white'>{role.label}</dt>
									<dd className='mt-1 text-sm leading-relaxed text-ods-muted'>
										{role.description}
										<span className='mt-1 block font-mono text-[10px] tracking-ods-tag text-white/40'>
											{(rolePermissions[role.name] ?? []).join(' · ') || 'No permissions mapped'}
										</span>
									</dd>
								</div>
							))}
						</dl>
					</div>
				</aside>
			</div>
		</PortalFrame>
	);
}
