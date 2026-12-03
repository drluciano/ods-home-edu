'use client';

import { useEffect, useRef, useState } from 'react';

type RevealProps = {
	children: React.ReactNode;
	className?: string;
	/** Tailwind delay class, e.g. 'delay-150'. Kept as a class so it works under a strict CSP. */
	delayClass?: string;
	as?: 'div' | 'section' | 'li' | 'article';
};

/** Fades/rises its children into view the first time they scroll on screen. */
export default function Reveal({ children, className = '', delayClass = '', as = 'div' }: Readonly<RevealProps>) {
	const ref = useRef<HTMLElement | null>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const node = ref.current;
		if (!node) {
			return;
		}
		// Anything already on screen when the page loads shows right away, without waiting for a scroll.
		const rect = node.getBoundingClientRect();
		if (rect.top < window.innerHeight && rect.bottom > 0) {
			setVisible(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setVisible(true);
					observer.disconnect();
				}
			},
			// Reveal as soon as any part is on screen, so content already in view on load shows without a scroll.
			{ threshold: 0 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, []);

	const Tag = as;
	return (
		<Tag
			ref={(el: HTMLElement | null) => {
				ref.current = el;
			}}
			className={`ods-reveal ${delayClass} ${visible ? 'is-visible' : ''} ${className}`}
		>
			{children}
		</Tag>
	);
}
