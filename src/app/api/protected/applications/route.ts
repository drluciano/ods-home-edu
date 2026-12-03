import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import logger from '@/logger';
import { getOpenCohort } from '@/utils/cohorts';
import { isUniqueViolation, newReference } from '@/utils/references';
import { handleError, ValidationError } from '../../error-handling';
import { applicationSchema } from './validation';

/**
 * Cohort application submission. One application per person per cohort, enforced by a unique index.
 * The user id always comes from the session, never from the form.
 */
export async function POST(request: Request) {
	const session = await auth();
	if (!session?.user?.id) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}
	const userId = session.user.id;

	try {
		const parsed = applicationSchema.safeParse(await request.json());
		if (!parsed.success) {
			throw new ValidationError('Invalid application: please check the highlighted fields');
		}
		// The cohort comes from the server clock, never from the form.
		const cohort = await getOpenCohort();
		if (!cohort) {
			return NextResponse.json({ error: 'Applications are closed' }, { status: 409 });
		}
		if (!cohort.tracks.includes(parsed.data.track)) {
			throw new ValidationError('That track is not offered in this cohort');
		}
		const { phone, links, ...rest } = parsed.data;
		const reference = newReference('ODS');

		try {
			await db.application.create({
				data: {
					...rest,
					phone: phone || null,
					links: links || null,
					reference,
					cohortId: cohort.id,
					userId,
					events: { create: { actorId: userId, type: 'SUBMITTED', toStatus: 'SUBMITTED' } }
				}
			});
		} catch (error) {
			if (isUniqueViolation(error)) {
				logger.audit(`Duplicate cohort application rejected for user id ${userId}`, 'failure');
				return NextResponse.json({ error: 'Already applied' }, { status: 409 });
			}
			throw error;
		}

		// @stig V-222471 | Audit with ids only, never PII.
		logger.audit(`Cohort application ${reference} submitted by user id ${userId}`);
		return NextResponse.json({ reference }, { status: 201 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}
