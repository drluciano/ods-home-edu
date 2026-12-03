import type { Metadata } from 'next';
import Link from 'next/link';
import { getViewer } from '@/access/server';
import PortalFrame from '@/components/portal/PortalFrame';
import ProblemForm from '@/components/portal/ProblemForm';
import { Kicker, formatIndex } from '@/components/ui';
import { problemStages } from '@/content/problems';

export const metadata: Metadata = {
	title: 'Submit a Problem',
	description: 'Tell the Operational Data Section about a problem your directorate is facing.'
};

export default async function NewProblemPage() {
	const viewer = await getViewer();
	if (!viewer) {
		return null;
	}

	return (
		<PortalFrame
			label='Submit a problem'
			title={
				<>
					What’s getting <span className='text-white/50'>in the way?</span>
				</>
			}
			email={viewer.email}
			back={{ href: '/portal', label: 'Portal' }}
		>
			<div className='grid gap-16 lg:grid-cols-12'>
				<aside className='lg:col-span-4'>
					<div className='space-y-8 lg:sticky lg:top-28'>
						<p className='text-sm leading-relaxed text-ods-muted'>
							Write the way you would explain it to a teammate. Specific examples help more than polished prose, and the
							optional questions can stay blank.
						</p>
						<ol className='space-y-4 border-t border-white/10 pt-8'>
							{problemStages.map((stage, i) => (
								<li key={stage.step} className='flex items-center gap-5 text-sm text-white/70'>
									<Kicker size='xs' tone='accent'>
										{formatIndex(i + 1)}
									</Kicker>
									<span className='h-px w-6 bg-white/20' />
									{stage.step}
								</li>
							))}
						</ol>
						<Link href='/problems' className='ods-link inline-block text-sm text-white/70 hover:text-white'>
							How we review problems
						</Link>
					</div>
				</aside>
				<div className='lg:col-span-8'>
					<ProblemForm />
				</div>
			</div>
		</PortalFrame>
	);
}
