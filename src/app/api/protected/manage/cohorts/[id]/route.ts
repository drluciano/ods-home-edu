import { NextResponse } from 'next/server';
import { db } from '@/db';
import logger from '@/logger';
import { requireApiPermission } from '@/access/server';
import { isUniqueViolation } from '@/utils/references';
import { overlappingCohort } from '@/utils/cohorts';
import { handleError, ValidationError } from '../../../../error-handling';
import { cohortData, cohortSchema } from '../../validation';

type Params = { params: Promise<{ id: string }> };

/** A cohort manager edits a window, including closing it early by moving its close date. */
export async function PATCH(request: Request, { params }: Params) {
	const { viewer, denied } = await requireApiPermission('cohorts:manage');
	if (denied) {
		return denied;
	}
	const { id } = await params;

	try {
		const parsed = cohortSchema.safeParse(await request.json());
		if (!parsed.success) {
			throw new ValidationError('Invalid cohort');
		}
		const existing = await db.cohort.findUnique({ where: { id }, select: { slug: true } });
		if (!existing) {
			return NextResponse.json({ error: 'Not found' }, { status: 404 });
		}
		const data = cohortData(parsed.data);
		const clash = await overlappingCohort(data.opensAt, data.closesAt, id);
		if (clash) {
			return NextResponse.json({ error: `The window overlaps ${clash}.` }, { status: 409 });
		}
		try {
			await db.cohort.update({ where: { id }, data });
		} catch (error) {
			if (isUniqueViolation(error)) {
				return NextResponse.json({ error: 'Another cohort already uses that slug.' }, { status: 409 });
			}
			throw error;
		}
		logger.audit(`Cohort ${existing.slug} updated by user id ${viewer.id}`);
		return NextResponse.json({ id }, { status: 200 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}

/** Removes a cohort that nobody has applied to. A cohort with applications is closed instead. */
export async function DELETE(request: Request, { params }: Params) {
	const { viewer, denied } = await requireApiPermission('cohorts:manage');
	if (denied) {
		return denied;
	}
	const { id } = await params;

	try {
		const existing = await db.cohort.findUnique({
			where: { id },
			select: { slug: true, _count: { select: { applications: true } } }
		});
		if (!existing) {
			return NextResponse.json({ error: 'Not found' }, { status: 404 });
		}
		if (existing._count.applications > 0) {
			return NextResponse.json(
				{ error: 'This cohort has applications, so it can only be closed, not deleted.' },
				{ status: 409 }
			);
		}
		await db.cohort.delete({ where: { id } });
		logger.audit(`Cohort ${existing.slug} deleted by user id ${viewer.id}`);
		return NextResponse.json({ id }, { status: 200 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}
