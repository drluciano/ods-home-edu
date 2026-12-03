import { describe, expect, it } from 'vitest';
import { applicationSchema } from '@/app/api/protected/applications/validation';

const valid = {
	fullName: 'Jane Doe',
	rank: 'SSG',
	mos: '17C',
	unit: '18th Airborne Corps',
	email: 'jane.doe@army.mil',
	phone: '',
	track: 'Software Engineering',
	experience: 'Self-taught',
	links: '',
	statement: 'I have built internal tools for my unit and want to ship software for the Corps full time.'
};

describe('applicationSchema', () => {
	it('accepts a valid application', () => {
		expect(applicationSchema.safeParse(valid).success).toBe(true);
	});

	it('rejects an unknown track', () => {
		expect(applicationSchema.safeParse({ ...valid, track: 'Underwater Basket Weaving' }).success).toBe(false);
	});

	it('rejects a short statement', () => {
		expect(applicationSchema.safeParse({ ...valid, statement: 'too short' }).success).toBe(false);
	});

	it('rejects an invalid email', () => {
		expect(applicationSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false);
	});
});
