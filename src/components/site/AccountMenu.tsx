'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { signOut } from '@/utils/auth';

export type Account = {
	name: string | null;
	email: string;
	/** Back ends this person can open, already filtered by permission on the server. */
	areas: { href: string; label: string }[];
} | null;

const itemClass =
	'flex w-full items-center justify-between px-5 py-3 text-left font-mono text-[11px] tracking-ods-label uppercase text-white/70 outline-none transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:bg-white/[0.05] focus-visible:text-white';

/** An ID card, for CAC/PIV sign-in. */
export function CardIcon({ className = 'h-4 w-4' }: Readonly<{ className?: string }>) {
	return (
		<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' aria-hidden='true' className={className}>
			<rect x='2.5' y='5' width='19' height='14' rx='1.5' />
			<rect x='5.5' y='9' width='4' height='3.5' rx='0.5' />
			<path d='M12.5 9.5h6M12.5 12.5h4.5M5.5 15.5h13' strokeLinecap='round' />
		</svg>
	);
}

export function UserIcon({ className = 'h-4 w-4' }: Readonly<{ className?: string }>) {
	return (
		<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' aria-hidden='true' className={className}>
			<circle cx='12' cy='8.5' r='3.75' />
			<path d='M4.75 20c.9-3.6 3.75-5.75 7.25-5.75S18.35 16.4 19.25 20' strokeLinecap='round' />
		</svg>
	);
}

export function signOutToPortal() {
	signOut({ callbackUrl: '/portal?message=logged-out' });
}

/** Top-right of the nav: a Sign in button, or a user menu with the portal, back ends, and Sign out. */
export default function AccountMenu({ account }: Readonly<{ account: Account | undefined }>) {
	const [open, setOpen] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const menuId = useId();

	useEffect(() => {
		if (!open) {
			return;
		}
		const onPointer = (event: PointerEvent) => {
			if (!rootRef.current?.contains(event.target as Node)) {
				setOpen(false);
			}
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOpen(false);
				buttonRef.current?.focus();
			}
		};
		document.addEventListener('pointerdown', onPointer);
		document.addEventListener('keydown', onKey);
		// Move focus into the menu so keyboard users land on the first item.
		rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
		return () => {
			document.removeEventListener('pointerdown', onPointer);
			document.removeEventListener('keydown', onKey);
		};
	}, [open]);

	// Still loading who is signed in: hold the space so the nav doesn't jump.
	if (account === undefined) {
		return <span className='inline-block h-10 w-28' aria-hidden='true' />;
	}

	if (account === null) {
		return (
			<Link
				href='/portal'
				className='group relative inline-flex items-center gap-3 overflow-hidden border border-white/25 px-5 py-2.5 font-mono text-[11px] tracking-ods-label uppercase transition-colors duration-500 hover:border-white hover:text-black'
			>
				<span className='absolute inset-0 -translate-x-full bg-white transition-transform duration-500 ease-out group-hover:translate-x-0' />
				<CardIcon className='relative h-4 w-4' />
				<span className='relative'>Sign in</span>
			</Link>
		);
	}

	// Arrow keys move between items, as in any menu.
	const onMenuKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
			return;
		}
		event.preventDefault();
		const items = [...(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
		const index = items.indexOf(document.activeElement as HTMLElement);
		const step = event.key === 'ArrowDown' ? 1 : -1;
		items[(index + step + items.length) % items.length]?.focus();
	};

	return (
		<div ref={rootRef} className='relative'>
			<button
				ref={buttonRef}
				type='button'
				aria-haspopup='menu'
				aria-expanded={open}
				aria-controls={menuId}
				aria-label={`Account menu for ${account.name ?? account.email}`}
				onClick={() => setOpen((v) => !v)}
				className={`flex h-10 w-10 items-center justify-center border transition-colors duration-300 ${
					open ? 'border-white bg-white text-black' : 'border-white/25 text-white hover:border-white'
				}`}
			>
				<UserIcon className='h-5 w-5' />
			</button>

			{open && (
				<div
					id={menuId}
					role='menu'
					aria-label='Account'
					onKeyDown={onMenuKey}
					className='absolute right-0 top-full mt-3 w-72 border border-white/15 bg-ods-black/95 shadow-2xl backdrop-blur-xl animate-ods-rise motion-reduce:animate-none'
				>
					<div className='border-b border-white/10 px-5 py-4'>
						{account.name && <p className='truncate text-sm text-white'>{account.name}</p>}
						<p className='truncate font-mono text-[11px] text-ods-muted'>{account.email}</p>
					</div>
					<div className='py-2'>
						<Link role='menuitem' href='/portal' onClick={() => setOpen(false)} className={itemClass}>
							My portal <span aria-hidden='true'>&rarr;</span>
						</Link>
					</div>
					{account.areas.length > 0 && (
						<div className='border-t border-white/10 py-2'>
							<p className='px-5 pb-1 pt-2 font-mono text-[10px] tracking-ods-tag text-white/40 uppercase'>Manage</p>
							{account.areas.map((area) => (
								<Link key={area.href} role='menuitem' href={area.href} onClick={() => setOpen(false)} className={itemClass}>
									{area.label} <span aria-hidden='true'>&rarr;</span>
								</Link>
							))}
						</div>
					)}
					<div className='border-t border-white/10 py-2'>
						<button type='button' role='menuitem' onClick={signOutToPortal} className={itemClass}>
							Sign out
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
