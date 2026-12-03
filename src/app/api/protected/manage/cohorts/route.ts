import { NextResponse } from 'next/server';
import { db } from '@/db';
import logger from '@/logger';
import { requireApiPermission } from '@/access/server';
import { isUniqueViolation } from '@/utils/references';
import { overlappingCohort } from '@/utils/cohorts';
import { handleError, ValidationError } from '../../../error-handling';
import { cohortData, cohortSchema } from '../validation';

/** A cohort manager creates an application window. */
export async function POST(request: Request) {
	const { viewer, denied } = await requireApiPermission('cohorts:manage');
	if (denied) {
		return denied;
	}

	try {
		const parsed = cohortSchema.safeParse(await request.json());
		if (!parsed.success) {
			throw new ValidationError('Invalid cohort');
		}
		const data = cohortData(parsed.data);
		const clash = await overlappingCohort(data.opensAt, data.closesAt);
		if (clash) {
			return NextResponse.json({ error: `The window overlaps ${clash}.` }, { status: 409 });
		}
		try {
			const cohort = await db.cohort.create({ data });
			logger.audit(`Cohort ${cohort.slug} created by user id ${viewer.id}`);
			return NextResponse.json({ id: cohort.id }, { status: 201 });
		} catch (error) {
			if (isUniqueViolation(error)) {
				return NextResponse.json({ error: 'Another cohort already uses that slug.' }, { status: 409 });
			}
			throw error;
		}
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}
