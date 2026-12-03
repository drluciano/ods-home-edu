import { describe, expect, it } from 'vitest';
import { problemSchema } from '@/app/api/protected/problems/validation';

const valid = {
	title: 'Range certifications tracked by hand',
	directorate: 'G3',
	dutyPosition: 'Training NCO',
	isPrimaryPoc: 'yes',
	description: 'We track every range certification in a spreadsheet emailed between three sections.',
	affected: 'Company training NCOs and the G3 training section.',
	frequency: 'Weekly, and daily before a major exercise.',
	impact: 'Roughly ten hours a week of reconciliation, and missed certifications.',
	workaround: 'A shared Excel workbook and a weekly sync meeting.',
	systems: '',
	commercial: '',
	comments: ''
};

describe('problemSchema', () => {
	it('accepts a valid submission with the optional answers blank', () => {
		expect(problemSchema.safeParse(valid).success).toBe(true);
	});

	it('requires the point of contact when the submitter is not it', () => {
		expect(problemSchema.safeParse({ ...valid, isPrimaryPoc: 'no' }).success).toBe(false);
		expect(
			problemSchema.safeParse({ ...valid, isPrimaryPoc: 'no', pocName: 'CPT Smith', pocEmail: 'smith@army.mil' }).success
		).toBe(true);
	});

	it('allows 5,000 characters and rejects 5,001', () => {
		expect(problemSchema.safeParse({ ...valid, description: 'a'.repeat(5000) }).success).toBe(true);
		expect(problemSchema.safeParse({ ...valid, description: 'a'.repeat(5001) }).success).toBe(false);
		expect(problemSchema.safeParse({ ...valid, comments: 'a'.repeat(5001) }).success).toBe(false);
	});

	it('rejects a missing required answer', () => {
		expect(problemSchema.safeParse({ ...valid, impact: '   ' }).success).toBe(false);
	});
});
