'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { routes } from '@/routes';
import {
	cohortState,
	cohortStateLabels,
	startLabel,
	toDateInput,
	windowLabel,
	type CohortWindow
} from '@/content/cohorts';
import { Kicker, Tag } from '@/components/ui';
import CohortForm from './CohortForm';

const linkButton =
	'font-mono text-[11px] tracking-ods-wide uppercase text-white/70 hover:text-white disabled:opacity-50';

const stateTone = {
	open: 'border-ods-accent-text/60 text-ods-accent-text',
	upcoming: 'border-amber-300/40 text-amber-300',
	closed: 'border-white/15 text-white/50'
} as const;

/** One cohort in /manage/cohorts, with edit, close now, and delete. */
export default function CohortRow({
	cohort,
	applicationCount
}: Readonly<{ cohort: CohortWindow; applicationCount: number }>) {
	const router = useRouter();
	const [editing, setEditing] = useState(false);
	const [confirm, setConfirm] = useState<'close' | 'delete' | null>(null);
	const [pending, setPending] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const state = cohortState(cohort);

	const send = async (method: 'PATCH' | 'DELETE', body?: object) => {
		setPending(true);
		setError(null);
		try {
			const res = await fetch(routes.manageCohort(cohort.id), {
				method,
				headers: body ? { 'Content-Type': 'application/json' } : undefined,
				body: body ? JSON.stringify(body) : undefined
			});
			if (!res.ok) {
				const data = (await res.json().catch(() => ({}))) as { error?: string };
				setError(data.error ?? 'Could not save. Try again.');
				return;
			}
			router.refresh();
		} catch {
			setError('Network error. Please try again.');
		} finally {
			setPending(false);
			setConfirm(null);
		}
	};

	// Closing early moves the close date to today, so applications stop at the end of the day (UTC).
	const closeToday = () => {
		const today = toDateInput(new Date());
		const opensOn = toDateInput(cohort.opensAt);
		void send('PATCH', {
			name: cohort.name,
			slug: cohort.slug,
			opensOn,
			closesOn: today < opensOn ? opensOn : today,
			startsOn: toDateInput(cohort.startsOn),
			tracks: cohort.tracks
		});
	};

	if (editing) {
		return (
			<li className='py-8'>
				<CohortForm cohort={cohort} onDone={() => setEditing(false)} />
			</li>
		);
	}

	const countLabel = applicationCount === 1 ? '1 application' : `${applicationCount} applications`;

	return (
		<li className='flex flex-col gap-6 py-8 lg:flex-row lg:items-start lg:justify-between'>
			<div className='max-w-2xl'>
				<div className='flex flex-wrap items-baseline gap-4'>
					<h3 className='text-2xl font-light'>{cohort.name}</h3>
					<span className={`border px-2 py-0.5 font-mono text-[10px] tracking-ods-tag uppercase ${stateTone[state]}`}>
						{cohortStateLabels[state]}
					</span>
				</div>
				<Kicker size='xs' className='mt-3 block'>
					{windowLabel(cohort)} &middot; Training starts {startLabel(cohort)} &middot;{' '}
					<Link href={`/manage/applications?cohort=${encodeURIComponent(cohort.id)}`} className='ods-link'>
						{countLabel}
					</Link>
				</Kicker>
				<ul className='mt-4 flex flex-wrap gap-2'>
					{cohort.tracks.map((track) => (
						<Tag key={track} as='li'>
							{track}
						</Tag>
					))}
				</ul>
				{error && <p className='mt-4 text-sm text-red-300'>{error}</p>}
			</div>
			<div className='flex shrink-0 flex-wrap items-center gap-5'>
				{confirm ? (
					<span className='flex items-center gap-4'>
						<button
							type='button'
							className={`${linkButton} text-red-300 hover:text-red-200`}
							onClick={() => (confirm === 'close' ? closeToday() : void send('DELETE'))}
							disabled={pending}
						>
							{confirm === 'close' ? 'Close at end of today' : 'Delete for good'}
						</button>
						<button type='button' className={linkButton} onClick={() => setConfirm(null)}>
							Cancel
						</button>
					</span>
				) : (
					<>
						<button type='button' className={linkButton} onClick={() => setEditing(true)} disabled={pending}>
							Edit
						</button>
						{state === 'open' && (
							<button type='button' className={linkButton} onClick={() => setConfirm('close')} disabled={pending}>
								Close now
							</button>
						)}
						{applicationCount === 0 && (
							<button type='button' className={linkButton} onClick={() => setConfirm('delete')} disabled={pending}>
								Delete
							</button>
						)}
					</>
				)}
			</div>
		</li>
	);
}
