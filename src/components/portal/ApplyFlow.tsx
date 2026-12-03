'use client';

import { useState } from 'react';
import { ArrowLink, Callout, Kicker } from '@/components/ui';
import ApplicationForm from './ApplicationForm';

/** The application form, swapped for a confirmation once it is submitted. */
export default function ApplyFlow({ tracks }: Readonly<{ tracks: string[] }>) {
	const [reference, setReference] = useState<string | null>(null);

	if (reference) {
		return (
			<Callout className='p-10 animate-ods-rise motion-reduce:animate-none'>
				<Kicker as='p' tone='accent'>
					Application received
				</Kicker>
				<h2 className='mt-6 text-3xl font-light'>You’re in the queue.</h2>
				<p className='mt-4 max-w-lg text-sm leading-relaxed text-ods-muted'>
					Your reference number is <span className='font-mono text-white'>{reference}</span>. The selection team will reach
					out through the email on your application, and you can follow its status from your portal.
				</p>
				<div className='mt-8'>
					<ArrowLink href='/portal'>Back to your portal</ArrowLink>
				</div>
			</Callout>
		);
	}

	return <ApplicationForm tracks={tracks} onSubmitted={setReference} />;
}
