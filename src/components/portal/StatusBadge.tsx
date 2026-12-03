import { Dot } from '@/components/ui';
import {
	applicationStatusLabels,
	problemStatusLabels,
	type ApplicationStatusKey,
	type ProblemStatusKey
} from '@/content/problems';

const tone: Record<ProblemStatusKey | ApplicationStatusKey, string> = {
	SUBMITTED: 'bg-white/60',
	IN_REVIEW: 'bg-sky-300',
	SCOPING: 'bg-amber-300',
	INTERVIEW: 'bg-amber-300',
	SELECTED: 'bg-ods-accent-text',
	DECLINED: 'bg-red-300',
	NOT_SELECTED: 'bg-red-300',
	WITHDRAWN: 'bg-white/25'
};

type StatusBadgeProps =
	{ kind: 'problem'; status: ProblemStatusKey } | { kind: 'application'; status: ApplicationStatusKey };

export default function StatusBadge(props: Readonly<StatusBadgeProps>) {
	const label = props.kind === 'problem' ? problemStatusLabels[props.status] : applicationStatusLabels[props.status];
	return (
		<span className='inline-flex items-center gap-2 whitespace-nowrap font-mono text-[10px] tracking-ods-wide text-white/70 uppercase'>
			<Dot color={tone[props.status]} />
			{label}
		</span>
	);
}
