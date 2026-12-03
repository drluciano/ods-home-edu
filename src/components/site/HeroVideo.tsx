'use client';

import { useEffect, useRef, useState } from 'react';
import { site } from '@/content/site';

/**
 * Muted, looping, autoplaying B-roll behind the home hero.
 * Place your file at public/media/hero-broll.mp4 (optional poster: hero-poster.jpg).
 * If no file is present, the animated grid behind it remains as the fallback.
 */
export default function HeroVideo() {
	const ref = useRef<HTMLVideoElement>(null);
	const [ready, setReady] = useState(false);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		const video = ref.current;
		if (!video) {
			return;
		}
		// Respect reduced-motion users: show the first frame, do not play.
		if (reducedMotion()) {
			video.pause();
			return;
		}
		video.muted = true;
		video.play().catch(() => {
			/* Autoplay can be blocked; the poster / grid fallback stays visible. */
		});
	}, []);

	return (
		<div className='absolute inset-0 overflow-hidden' aria-hidden='true'>
			{/* Fallback / underlay: slowly panning engineering grid */}
			<div className='absolute inset-0 ods-grid animate-ods-pan motion-reduce:animate-none' />
			<div className='absolute left-1/2 top-1/3 h-[60vh] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ods-accent/30 blur-[120px]' />

			{!failed && (
				<video
					ref={ref}
					className={`absolute inset-0 h-full w-full scale-105 object-cover blur-[8px] transition-opacity duration-[2000ms] ease-out ${
						ready ? 'opacity-60' : 'opacity-0'
					}`}
					autoPlay
					muted
					loop
					playsInline
					preload='auto'
					poster={site.heroVideo.poster}
					onCanPlay={(e) => {
						setReady(true);
						if (e.currentTarget.paused && !reducedMotion()) {
							e.currentTarget.play().catch(() => undefined);
						}
					}}
					onError={(e) => {
						// Only give up when the <video> itself fails. React also reports errors from
						// child <source> elements here (e.g. an optional format that 404s).
						if (e.target === e.currentTarget) {
							setFailed(true);
						}
					}}
				>
					<source src={site.heroVideo.mp4} type='video/mp4' />
				</video>
			)}

			<div className='absolute inset-0 ods-vignette' />
			<div className='absolute inset-0 bg-ods-black/30' />
			{/* Scanline sweep */}
			<div className='pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-transparent via-white/[0.03] to-transparent animate-ods-scan motion-reduce:hidden' />
		</div>
	);
}

function reducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
