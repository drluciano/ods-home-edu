// Plain module (no 'use client') so server components can call it too.

// Literal class names so Tailwind generates them (and they stay CSP-safe, unlike inline styles).
const staggerSteps = {
	100: ['delay-0', 'delay-100', 'delay-200', 'delay-300', 'delay-500'],
	150: ['delay-0', 'delay-150', 'delay-300', 'delay-500', 'delay-700']
} as const;

/** Delay class for the i-th item of a list, so items fade in one after another. */
export function stagger(i: number, step: keyof typeof staggerSteps = 150): string {
	return staggerSteps[step][i] ?? staggerSteps[step][staggerSteps[step].length - 1];
}
