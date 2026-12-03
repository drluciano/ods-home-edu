'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { routes } from '@/routes';
import { secondaryButtonClass } from '@/components/forms/FormParts';

export default function WithdrawProblemButton({ reference }: Readonly<{ reference: string }>) {
	const router = useRouter();
	const [confirming, setConfirming] = useState(false);
	const [pending, setPending] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const withdraw = async () => {
		setPending(true);
		setError(null);
		try {
			const res = await fetch(routes.withdrawProblem(reference), { method: 'POST' });
			if (!res.ok) {
				setError('We could not withdraw this problem. Refresh the page and try again.');
				return;
			}
			router.refresh();
		} catch {
			setError('Network error. Please try again.');
		} finally {
			setPending(false);
			setConfirming(false);
		}
	};

	if (!confirming) {
		return (
			<button type='button' onClick={() => setConfirming(true)} className={secondaryButtonClass}>
				Withdraw submission
			</button>
		);
	}

	return (
		<div className='space-y-4'>
			<p className='text-sm text-ods-muted'>
				Withdrawing stops the review. You can submit it again later if things change.
			</p>
			<div className='flex flex-wrap gap-3'>
				<button type='button' onClick={() => void withdraw()} disabled={pending} className={secondaryButtonClass}>
					{pending ? 'Withdrawing…' : 'Yes, withdraw it'}
				</button>
				<button
					type='button'
					onClick={() => setConfirming(false)}
					className='px-3 font-mono text-[11px] tracking-ods-wide text-ods-muted uppercase hover:text-white'
				>
					Keep it
				</button>
			</div>
			{error && <p className='text-sm text-red-300'>{error}</p>}
		</div>
	);
}
