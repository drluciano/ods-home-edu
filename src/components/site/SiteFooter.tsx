import Link from 'next/link';
import Image from 'next/image';
import { navLinks, site } from '@/content/site';
import { Container, Kicker } from '@/components/ui';
import Wordmark from './Wordmark';

type FooterLink = { href: string; label: string };

const joinLinks: FooterLink[] = [
	{ href: '/portal/apply', label: 'Apply to a cohort' },
	{ href: '/portal/problems/new', label: 'Submit a problem' }
];

export default function SiteFooter() {
	return (
		<footer className='relative border-t border-white/10 bg-ods-black'>
			<Container className='grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4'>
				<div className='sm:col-span-2'>
					<div className='flex items-center gap-5'>
						<Image
							src='/brand/xviii-abc-ssi.svg'
							alt='XVIII Airborne Corps shoulder sleeve insignia'
							width={35}
							height={48}
							className='h-12 w-auto'
						/>
						<span className='h-10 w-px bg-white/15' aria-hidden='true' />
						<Wordmark logo />
					</div>
					<p className='mt-6 max-w-sm text-sm leading-relaxed text-ods-muted'>
						The {site.unit} {site.name} is where Warfighters build software, platforms, and data tools for the Corps.
					</p>
				</div>
				<FooterColumn title='Navigate' links={navLinks} />
				<FooterColumn title='Join' links={joinLinks} />
			</Container>
			<Container className='flex flex-col gap-2 border-t border-white/10 py-6 font-mono text-[10px] tracking-ods-wide text-ods-muted uppercase sm:flex-row sm:justify-between'>
				<span>
					&copy; {new Date().getFullYear()} {site.unit}
				</span>
				<span>Built by warfighters, for warfighters</span>
			</Container>
		</footer>
	);
}

function FooterColumn({ title, links }: Readonly<{ title: string; links: FooterLink[] }>) {
	return (
		<div>
			<Kicker as='p'>{title}</Kicker>
			<ul className='mt-5 space-y-3 text-sm'>
				{links.map((link) => (
					<li key={`${link.href}-${link.label}`}>
						<Link href={link.href} className='ods-link text-white/80 hover:text-white'>
							{link.label}
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
