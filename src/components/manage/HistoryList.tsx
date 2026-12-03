import { Kicker } from '@/components/ui';
import { formatDateTime } from '@/utils/dates';

export type HistoryEntry = {
	id: string;
	type: 'SUBMITTED' | 'STATUS_CHANGED' | 'NOTE_ADDED' | 'WITHDRAWN';
	from?: string | null;
	to?: string | null;
	note: string | null;
	submitterNote?: string | null;
	actor: string;
	createdAt: Date;
};

const headline = (e: HistoryEntry) => {
	switch (e.type) {
		case 'SUBMITTED':
			return 'Submitted';
		case 'WITHDRAWN':
			return 'Withdrawn by the submitter';
		case 'STATUS_CHANGED':
			return `${e.from ?? ''} → ${e.to ?? ''}`;
		default:
			return 'Note added';
	}
};

/** Full history for managers, internal notes included. Newest first. */
export default function HistoryList({ entries }: Readonly<{ entries: HistoryEntry[] }>) {
	return (
		<ol className='space-y-6 border-l border-white/15 pl-5'>
			{entries.map((e) => (
				<li key={e.id}>
					<p className='text-sm text-white'>{headline(e)}</p>
					{e.note && <p className='mt-2 whitespace-pre-wrap text-sm leading-relaxed text-white/75'>{e.note}</p>}
					{e.submitterNote && (
						<p className='mt-2 whitespace-pre-wrap border-l-2 border-ods-accent-text/60 pl-3 text-sm leading-relaxed text-white/75'>
							<span className='font-mono text-[10px] tracking-ods-tag text-ods-accent-text uppercase'>To submitter </span>
							{e.submitterNote}
						</p>
					)}
					<Kicker size='xs' className='mt-2 block'>
						{e.actor} &middot; {formatDateTime(e.createdAt)}
					</Kicker>
				</li>
			))}
		</ol>
	);
}
