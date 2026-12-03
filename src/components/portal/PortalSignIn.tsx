'use client';

import { signIn } from 'next-auth/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { env } from '@/env/client';
import DodConsentBanner from '@/components/common/DodConsentBanner';
import {
	ArrowIcon,
	Callout,
	Container,
	CornerTicks,
	Dot,
	Kicker,
	MaskedHeadline,
	SectionLabel,
	formatIndex
} from '@/components/ui';

const steps = ['Sign in', 'Submit a problem or apply to a cohort', 'Follow its status here', 'Hear back from the team'];

/** `cohort` is the featured application window, worked out on the server, or null when none is scheduled. */
export default function PortalSignIn({
	cohort = null
}: Readonly<{ cohort?: { name: string; window: string } | null }>) {
	const params = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();
	const isLoggedOut = params.get('message') === 'logged-out';
	const [showLoggedOut, setShowLoggedOut] = useState(isLoggedOut);
	const [pending, setPending] = useState(false);

	// @stig V-222392 | Display an explicit logoff message, then clean the URL.
	useEffect(() => {
		if (isLoggedOut) {
			router.replace(pathname);
		}
	}, [isLoggedOut, router, pathname]);

	const handleSignIn = () => {
		setPending(true);
		const providerId = env.NEXT_PUBLIC_PROVIDER_ID;
		void (providerId ? signIn(providerId, { redirectTo: pathname }) : signIn(undefined, { redirectTo: pathname }));
	};

	return (
		<section className='relative min-h-svh overflow-hidden'>
			<div className='absolute inset-0 ods-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]' />
			<div className='absolute left-1/4 top-1/3 h-[480px] w-[480px] rounded-full bg-ods-accent/30 blur-[140px]' />

			<Container className='relative grid min-h-svh items-center gap-16 pb-24 pt-36 lg:grid-cols-2'>
				<div>
					<div className='animate-ods-fade motion-reduce:animate-none'>
						<SectionLabel index='//'>Cohort Portal</SectionLabel>
					</div>
					<MaskedHeadline size='panel' lines={[{ text: 'Build with' }, { text: 'the Corps.', muted: true }]} />
					<ol className='mt-12 space-y-4 animate-ods-rise motion-reduce:animate-none [animation-delay:450ms]'>
						{steps.map((step, i) => (
							<li key={step} className='flex items-center gap-5 text-sm text-white/70'>
								<span className='font-mono text-[11px] tracking-ods-wide text-ods-muted'>{formatIndex(i + 1)}</span>
								<span className='h-px w-6 bg-white/20' />
								{step}
							</li>
						))}
					</ol>
				</div>

				<div className='animate-ods-rise motion-reduce:animate-none [animation-delay:500ms]'>
					<div className='relative border border-white/10 bg-ods-ink/80 p-8 backdrop-blur-xl lg:p-12'>
						<CornerTicks />

						{showLoggedOut && (
							<Callout role='status' className='mb-8 flex items-start justify-between gap-4 px-4 py-3 text-sm'>
								<span>Your session has been terminated and you have been signed out.</span>
								<button
									type='button'
									className='font-mono text-[10px] tracking-ods-wide text-ods-muted uppercase hover:text-white'
									onClick={() => setShowLoggedOut(false)}
								>
									Close
								</button>
							</Callout>
						)}

						<Kicker as='div' size='xs' className='flex items-center justify-between'>
							<span>{cohort?.name ?? 'Portal'}</span>
							<span className='flex items-center gap-2'>
								{cohort && <Dot pulse />}
								{cohort?.window ?? 'Applications closed'}
							</span>
						</Kicker>
						<h2 className='mt-10 text-3xl font-light tracking-tight'>Sign in</h2>
						<p className='mt-4 text-sm leading-relaxed text-ods-muted'>
							Sign in with your authorized account to submit a problem, apply to a cohort, and follow where each one stands.
						</p>

						<button
							type='button'
							onClick={handleSignIn}
							disabled={pending}
							className='group relative mt-12 flex w-full items-center justify-between overflow-hidden bg-white px-6 py-4 font-mono text-xs tracking-ods-wide text-black uppercase transition-colors duration-500 hover:bg-ods-accent hover:text-white disabled:opacity-70'
						>
							<span>{pending ? 'Redirecting…' : 'Sign in'}</span>
							<ArrowIcon />
						</button>

						<p className='mt-8 border-t border-white/10 pt-6 text-xs leading-relaxed text-ods-muted'>
							U.S. Government information system. Use is subject to monitoring and the DoD Notice and Consent.
						</p>
					</div>
				</div>
			</Container>

			<DodConsentBanner isLogoutMessage={isLoggedOut} />
		</section>
	);
}
