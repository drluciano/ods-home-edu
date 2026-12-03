'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { routes } from '@/routes';
import { FieldLabel, FormError, inputClass, primaryButtonClass } from '@/components/forms/FormParts';
import { ArrowIcon } from '@/components/ui';

type RoleOption = { name: string; label: string };

async function changeRole(method: 'POST' | 'DELETE', email: string, role: string): Promise<string | null> {
	try {
		const res = await fetch(routes.managePeople, {
			method,
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, role })
		});
		if (res.ok) {
			return null;
		}
		const data = (await res.json().catch(() => ({}))) as { error?: string };
		return data.error ?? 'Could not save. Try again.';
	} catch {
		return 'Network error. Please try again.';
	}
}

/** Grant a role by email. */
export function GrantRoleForm({ roles }: Readonly<{ roles: RoleOption[] }>) {
	const router = useRouter();
	const [email, setEmail] = useState('');
	const [role, setRole] = useState(roles[0]?.name ?? '');
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState(false);

	const submit = async (e: { preventDefault: () => void }) => {
		e.preventDefault();
		setPending(true);
		const result = await changeRole('POST', email.trim(), role);
		setPending(false);
		setError(result);
		if (!result) {
			setEmail('');
			router.refresh();
		}
	};

	return (
		<form onSubmit={(e) => void submit(e)} className='space-y-8'>
			<label className='block'>
				<FieldLabel label='Email' required />
				<input type='email' value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
				<span className='mt-2 block text-xs text-ods-muted'>The person needs to have signed in once.</span>
			</label>
			<label className='block'>
				<FieldLabel label='Role' />
				<select
					value={role}
					onChange={(e) => setRole(e.target.value)}
					className='mt-3 w-full border border-white/15 bg-ods-black px-3 py-3 text-sm text-white outline-none focus:border-ods-accent-text'
				>
					{roles.map((r) => (
						<option key={r.name} value={r.name}>
							{r.label}
						</option>
					))}
				</select>
			</label>
			<FormError message={error} />
			<button type='submit' disabled={pending || !email} className={primaryButtonClass}>
				{pending ? 'Granting…' : 'Grant role'}
				<ArrowIcon />
			</button>
		</form>
	);
}

/** The small "×" that removes one role from one person. */
export function RemoveRoleButton({ email, role, label }: Readonly<{ email: string; role: string; label: string }>) {
	const router = useRouter();
	const [pending, setPending] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const remove = async () => {
		setPending(true);
		const result = await changeRole('DELETE', email, role);
		setPending(false);
		setError(result);
		if (!result) {
			router.refresh();
		}
	};

	return (
		<span className='inline-flex items-center gap-2 border border-white/15 px-3 py-1 font-mono text-[10px] tracking-ods-tag text-white/70 uppercase'>
			{label}
			<button
				type='button'
				onClick={() => void remove()}
				disabled={pending}
				aria-label={`Remove ${label} from ${email}`}
				title={error ?? `Remove ${label}`}
				className={`${error ? 'text-red-300' : 'text-white/40'} hover:text-white`}
			>
				&times;
			</button>
		</span>
	);
}
