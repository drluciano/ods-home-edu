'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { navLinks } from '@/content/site';
import type { CohortBanner } from '@/content/cohorts';
import { Dot, formatIndex } from '@/components/ui';
import AccountMenu, { CardIcon, signOutToPortal, type Account } from './AccountMenu';
import Wordmark from './Wordmark';

const mobileDelays = ['delay-75', 'delay-150', 'delay-200', 'delay-300', 'delay-500', 'delay-700'];

type SiteNavProps = {
	/** Null while it loads, so the banner doesn't flash the wrong state. */
	banner: CohortBanner | null;
	/** Undefined while loading, null when signed out. */
	account: Account | undefined;
};

export default function SiteNav({ banner, account }: Readonly<SiteNavProps>) {
	const pathname = usePathname();
	const [scrolled, setScrolled] = useState(false);
	const [open, setOpen] = useState(false);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 24);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	useEffect(() => {
		document.body.style.overflow = open ? 'hidden' : '';
		return () => {
			document.body.style.overflow = '';
		};
	}, [open]);

	const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
	// The banner folds away once the page scrolls or the mobile menu opens, so the bar stays slim.
	const showBanner = !!banner && !scrolled && !open;

	const accountLinks: { href: string; label: string }[] = account
		? [{ href: '/portal', label: 'My portal' }, ...account.areas.map((a) => ({ href: a.href, label: a.label }))]
		: [];
	const mobileLinks = [...navLinks, ...accountLinks];

	return (
		<>
			<header
				className={`fixed inset-x-0 top-0 z-30 transition-all duration-500 ${
					scrolled || open ? 'bg-ods-black/80 backdrop-blur-xl border-b border-white/10' : 'border-b border-transparent'
				}`}
			>
				{banner && (
					<div
						aria-hidden={!showBanner}
						className={`overflow-hidden border-b border-white/10 bg-ods-ink/80 transition-all duration-500 ${
							showBanner ? 'max-h-24 opacity-100' : 'pointer-events-none max-h-0 border-transparent opacity-0'
						}`}
					>
						<div className='mx-auto flex max-w-7xl items-center justify-center gap-3 px-6 py-2 text-center font-mono text-[10px] tracking-ods-tag text-white/70 uppercase sm:text-[11px] lg:px-10'>
							{banner.open ? <Dot pulse /> : <span className='h-1.5 w-1.5 shrink-0 bg-white/30' aria-hidden='true' />}
							<span>{banner.message}</span>
							{banner.action && (
								<Link
									href={banner.action.href}
									tabIndex={showBanner ? undefined : -1}
									className='ods-link shrink-0 text-white hover:text-white'
								>
									{banner.action.label} <span aria-hidden='true'>&rarr;</span>
								</Link>
							)}
						</div>
					</div>
				)}

				<nav className='mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10' aria-label='Primary'>
					<Wordmark logo />

					<ul className='hidden items-center gap-10 md:flex'>
						{navLinks.map((link) => (
							<li key={link.href}>
								<Link
									href={link.href}
									aria-current={isActive(link.href) ? 'page' : undefined}
									className={`ods-link pb-1 font-mono text-[11px] tracking-ods-label uppercase transition-colors duration-300 ${
										isActive(link.href) ? 'text-white' : 'text-white/60 hover:text-white'
									}`}
								>
									{link.label}
								</Link>
							</li>
						))}
					</ul>

					<div className='hidden md:block'>
						<AccountMenu account={account} />
					</div>

					<button
						type='button'
						className='relative flex h-10 w-10 items-center justify-center md:hidden'
						aria-label={open ? 'Close menu' : 'Open menu'}
						aria-expanded={open}
						onClick={() => setOpen((v) => !v)}
					>
						<span
							className={`absolute h-px w-6 bg-white transition-all duration-500 ${open ? 'rotate-45' : '-translate-y-1.5'}`}
						/>
						<span
							className={`absolute h-px w-6 bg-white transition-all duration-500 ${open ? '-rotate-45' : 'translate-y-1.5'}`}
						/>
					</button>
				</nav>
			</header>

			{/* Mobile menu: kept outside <header> because its backdrop-filter would trap position:fixed */}
			<div
				className={`fixed inset-x-0 top-20 bottom-0 z-30 overflow-y-auto bg-ods-black transition-all duration-500 md:hidden ${
					open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
				}`}
			>
				<ul className='flex flex-col gap-2 px-6 pt-10'>
					{mobileLinks.map((link, i) => (
						<li
							key={link.href}
							className={`border-b border-white/10 transition-all duration-700 ${
								open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
							} ${mobileDelays[Math.min(i, mobileDelays.length - 1)]}`}
						>
							<Link href={link.href} onClick={() => setOpen(false)} className='flex items-baseline justify-between py-6'>
								<span className='text-4xl font-light tracking-tight'>{link.label}</span>
								<span className='font-mono text-xs text-ods-muted'>{formatIndex(i + 1)}</span>
							</Link>
						</li>
					))}
				</ul>
				<div className='px-6 py-10'>
					{account === null && (
						<Link
							href='/portal'
							onClick={() => setOpen(false)}
							className='inline-flex items-center gap-3 border border-white/25 px-5 py-3 font-mono text-[11px] tracking-ods-label uppercase hover:border-white'
						>
							<CardIcon /> Sign in
						</Link>
					)}
					{account && (
						<div className='flex items-center justify-between gap-4'>
							<span className='truncate font-mono text-[11px] text-ods-muted'>{account.email}</span>
							<button
								type='button'
								onClick={signOutToPortal}
								className='shrink-0 border border-white/25 px-5 py-3 font-mono text-[11px] tracking-ods-label uppercase hover:border-white'
							>
								Sign out
							</button>
						</div>
					)}
				</div>
			</div>
		</>
	);
}
