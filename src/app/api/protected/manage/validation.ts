/**
 * @stig V-222606 | The application must validate all input.
 */
import { z } from 'zod';
import { trackNames } from '@/content/site';

const note = z.string().trim().max(5000).optional().or(z.literal(''));

export const problemTriageSchema = z.object({
	status: z.enum(['SUBMITTED', 'IN_REVIEW', 'SCOPING', 'SELECTED', 'DECLINED']).optional(),
	note,
	submitterNote: note
});

export const applicationReviewSchema = z.object({
	status: z.enum(['SUBMITTED', 'IN_REVIEW', 'INTERVIEW', 'SELECTED', 'NOT_SELECTED']).optional(),
	note
});

export const productSchema = z.object({
	slug: z
		.string()
		.trim()
		.min(2)
		.max(60)
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
	name: z.string().trim().min(1).max(80),
	category: z.enum(['SOFTWARE', 'PLATFORM', 'DATA']),
	status: z.enum(['PRODUCTION', 'PILOT', 'IN_DEVELOPMENT']),
	summary: z.string().trim().min(10).max(600),
	tags: z.array(z.string().trim().min(1).max(30)).max(12),
	sortOrder: z.coerce.number().int().min(0).max(9999),
	published: z.boolean()
});

export type ProductInput = z.input<typeof productSchema>;

export const roleGrantSchema = z.object({
	email: z.email().max(254),
	role: z.string().trim().min(1).max(60)
});

const day = z.iso.date();

export const cohortSchema = z
	.object({
		slug: z
			.string()
			.trim()
			.min(2)
			.max(60)
			.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
		name: z.string().trim().min(2).max(80),
		opensOn: day,
		closesOn: day,
		startsOn: day.optional().or(z.literal('')),
		tracks: z
			.array(z.enum(trackNames as [string, ...string[]]))
			.min(1)
			.max(trackNames.length)
	})
	.refine((c) => c.closesOn >= c.opensOn, {
		message: 'The window must close on or after the day it opens',
		path: ['closesOn']
	});

export type CohortInput = z.input<typeof cohortSchema>;

/** Dates are whole days in UTC: a window opens at the start of its first day and closes at the end of its last. */
export function cohortData(input: z.output<typeof cohortSchema>) {
	return {
		slug: input.slug,
		name: input.name,
		opensAt: new Date(`${input.opensOn}T00:00:00.000Z`),
		closesAt: new Date(`${input.closesOn}T23:59:59.999Z`),
		startsOn: input.startsOn ? new Date(`${input.startsOn}T00:00:00.000Z`) : null,
		tracks: [...new Set(input.tracks)]
	};
}
