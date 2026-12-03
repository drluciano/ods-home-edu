/**
 * @stig V-222606 | The application must validate all input.
 * @stig V-222609 | The application must not be subject to input handling vulnerabilities.
 */
import { z } from 'zod';
import { trackNames } from '@/content/site';

export const applicationSchema = z.object({
	fullName: z.string().trim().min(2).max(120),
	rank: z.string().trim().min(1).max(20),
	mos: z.string().trim().min(2).max(10),
	unit: z.string().trim().min(2).max(120),
	email: z.email().max(254),
	phone: z
		.string()
		.trim()
		.max(25)
		.regex(/^[0-9+().\-\s]*$/)
		.optional()
		.or(z.literal('')),
	track: z.enum(trackNames as [string, ...string[]]),
	experience: z.enum(['None', 'Self-taught', 'Some formal training', 'Professional']),
	links: z.string().trim().max(500).optional().or(z.literal('')),
	statement: z.string().trim().min(50).max(3000)
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
