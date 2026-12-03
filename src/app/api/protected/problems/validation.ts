/**
 * @stig V-222606 | The application must validate all input.
 * @stig V-222609 | The application must not be subject to input handling vulnerabilities.
 */
import { z } from 'zod';
import { LONG_ANSWER_MAX } from '@/content/problems';

const required = z.string().trim().min(1).max(LONG_ANSWER_MAX);
const optional = z.string().trim().max(LONG_ANSWER_MAX).optional().or(z.literal(''));

export const problemSchema = z
	.object({
		title: z.string().trim().min(3).max(120),
		directorate: z.string().trim().min(1).max(120),
		dutyPosition: z.string().trim().min(1).max(120),
		isPrimaryPoc: z.enum(['yes', 'no']),
		pocName: z.string().trim().max(120).optional().or(z.literal('')),
		pocEmail: z.email().max(254).optional().or(z.literal('')),
		description: required,
		affected: required,
		frequency: required,
		impact: required,
		workaround: required,
		systems: optional,
		commercial: optional,
		comments: optional
	})
	.refine((v) => v.isPrimaryPoc === 'yes' || (!!v.pocName && !!v.pocEmail), {
		message: 'Name and email of the point of contact are required',
		path: ['pocName']
	});

export type ProblemInput = z.input<typeof problemSchema>;
