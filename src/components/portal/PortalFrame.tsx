import Link from 'next/link';
import { SectionLabel } from '@/components/ui';
import SignOutButton from './SignOutButton';

type PortalFrameProps = {
	label: string;
	title: React.ReactNode;
	email?: string;
	/** Breadcrumb back link, e.g. { href: '/portal', label: 'Portal' }. */
	back?: { href: string; label: string };
	children: React.ReactNode;
};

/** Page frame shared by the portal and the manage back ends: header band, sign-out, content column. */
export default function PortalFrame({ label, title, email, back, children }: Readonly<PortalFrameProps>) {
	return (
		<section className='relative min-h-svh'>
			<div className='absolute inset-x-0 top-0 h-[480px] ods-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]' />

			<div className='relative mx-auto max-w-7xl px-6 pb-32 pt-36 lg:px-10 lg:pt-44'>
				<div className='flex flex-col gap-8 border-b border-white/10 pb-12 lg:flex-row lg:items-end lg:justify-between'>
					<div className='animate-ods-rise motion-reduce:animate-none'>
						{back && (
							<Link
								href={back.href}
								className='mb-6 inline-block font-mono text-[11px] tracking-ods-wide text-ods-muted uppercase hover:text-white'
							>
								&larr; {back.label}
							</Link>
						)}
						<SectionLabel index='//'>{label}</SectionLabel>
						<h1 className='mt-8 text-4xl font-light tracking-[-0.03em] lg:text-6xl'>{title}</h1>
					</div>
					<div className='flex items-center gap-6 animate-ods-rise motion-reduce:animate-none [animation-delay:150ms]'>
						{email && <span className='hidden font-mono text-[11px] tracking-ods-tag text-ods-muted sm:block'>{email}</span>}
						<SignOutButton />
					</div>
				</div>
				<div className='mt-16'>{children}</div>
			</div>
		</section>
	);
}
