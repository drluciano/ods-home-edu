import { longQuestions } from '@/content/problems';
import { Kicker } from '@/components/ui';

type ProblemAnswersProps = {
	problem: {
		directorate: string;
		dutyPosition: string;
		isPrimaryPoc: boolean;
		pocName: string | null;
		pocEmail: string | null;
	} & Record<(typeof longQuestions)[number]['name'], string | null>;
};

/** A problem's answers, read-only. Text is rendered as text, never HTML. */
export default function ProblemAnswers({ problem }: Readonly<ProblemAnswersProps>) {
	return (
		<div className='space-y-12'>
			<dl className='grid gap-8 border-y border-white/10 py-8 sm:grid-cols-3'>
				<Detail label='Directorate or section' value={problem.directorate} />
				<Detail label='Duty position' value={problem.dutyPosition} />
				<Detail
					label='Point of contact'
					value={problem.isPrimaryPoc ? 'The submitter' : `${problem.pocName ?? ''} (${problem.pocEmail ?? ''})`}
				/>
			</dl>
			{longQuestions.map((q) => (
				<section key={q.name}>
					<Kicker as='h3' size='xs'>
						{q.label}
					</Kicker>
					{problem[q.name] ? (
						<p className='mt-4 whitespace-pre-wrap text-sm leading-relaxed text-white/85'>{problem[q.name]}</p>
					) : (
						<p className='mt-4 text-sm text-white/30'>Left blank</p>
					)}
				</section>
			))}
		</div>
	);
}

function Detail({ label, value }: Readonly<{ label: string; value: string }>) {
	return (
		<div>
			<Kicker as='p' size='xs'>
				{label}
			</Kicker>
			<dd className='mt-3 text-sm text-white'>{value}</dd>
		</div>
	);
}
