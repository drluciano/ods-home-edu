'use client';

import { signOut } from '@/utils/auth';
import { secondaryButtonClass } from '@/components/forms/FormParts';

export default function SignOutButton() {
	return (
		<button
			type='button'
			onClick={() => signOut({ callbackUrl: '/portal?message=logged-out' })}
			className={secondaryButtonClass}
		>
			Sign out
		</button>
	);
}
