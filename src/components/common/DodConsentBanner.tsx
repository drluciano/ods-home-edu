'use client';

import Backdrop from './Backdrop';
import { useState } from 'react';
import Modal from './Modal';
import { CornerTicks } from '@/components/ui';

// @stig V-222436 | The publicly accessible application must display the Standard Mandatory DoD Notice and Consent Banner before granting access to the application.
// @stig V-222435 | The application must retain the Standard Mandatory DoD Notice and Consent Banner on the screen until users acknowledge the usage conditions and take explicit actions to log on for further access.
// @stig V-222434 | The application must display the Standard Mandatory DoD Notice and Consent Banner before granting access to the application.
export default function DodConsentBanner({ isLogoutMessage }: Readonly<{ isLogoutMessage: boolean }>) {
	const [showBanner, setShowBanner] = useState(!isLogoutMessage);

	return (
		<>
			<Modal showModal={showBanner} widthClass='max-w-[92%] lg:max-w-3xl'>
				<div
					role='dialog'
					aria-modal='true'
					aria-labelledby='dod-consent-title'
					className='relative flex flex-col gap-8 border border-white/15 bg-ods-black p-8 text-white shadow-2xl sm:p-12'
				>
					<CornerTicks />
					<span aria-hidden='true' className='absolute inset-x-0 top-0 h-0.5 bg-ods-accent' />
					<h1 id='dod-consent-title' className='text-2xl font-light leading-tight tracking-tight lg:text-4xl'>
						STANDARD MANDATORY DOD NOTICE AND CONSENT
					</h1>
					<h2 className='border-l-2 border-ods-accent pl-4 font-mono text-[11px] leading-relaxed tracking-ods-tag text-white/80'>
						YOU ARE ACCESSING A U.S. GOVERNMENT (USG) INFORMATION SYSTEM (IS) THAT IS PROVIDED FOR USG-AUTHORIZED USE ONLY. BY
						USING THIS IS (WHICH INCLUDES ANY DEVICE ATTACHED TO THIS IS), YOU CONSENT TO THE FOLLOWING CONDITIONS:
					</h2>
					<ul className='space-y-4 border-t border-white/10 pt-8 text-sm leading-relaxed text-ods-muted marker:text-ods-accent-text list-[square] pl-5'>
						<li>
							The USG routinely intercepts and monitors communications on this IS for purposes including, but not limited to,
							penetration testing, COMSEC monitoring, network operations and defense, personnel misconduct (PM), law
							enforcement (LE), and counterintelligence (CI) investigations.
						</li>
						<li>At any time, the USG may inspect and seize data stored on this IS.</li>
						<li>
							Communications using, or data stored on, this IS are not private, are subject to routine monitoring,
							interception, and search, and may be disclosed or used for any USG-authorized purpose.
						</li>
						<li>
							This IS includes security measures (e.g., authentication and access controls) to protect USG interests--not for
							your personal benefit or privacy.
						</li>
						<li>
							Notwithstanding the above, using this IS does not constitute consent to PM, LE or CI investigative searching or
							monitoring of the content of privileged communications, or work product, related to personal representation or
							services by attorneys, psychotherapists, or clergy, and their assistants. Such communications and work product
							are private and confidential. See User Agreement for details.
						</li>
					</ul>
					<button
						type='button'
						autoFocus
						className='group inline-flex items-center gap-4 self-start bg-white px-8 py-4 font-mono text-xs tracking-ods-wide text-black transition-colors duration-500 hover:bg-ods-accent hover:text-white focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-ods-accent-text'
						onClick={() => setShowBanner(false)}
					>
						I Consent
					</button>
				</div>
			</Modal>
			<Backdrop show={showBanner} zIndex='z-40' />
		</>
	);
}
