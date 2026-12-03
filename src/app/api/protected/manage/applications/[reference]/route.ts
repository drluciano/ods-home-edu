import { NextResponse } from 'next/server';
import { db } from '@/db';
import logger from '@/logger';
import { can } from '@/access/permissions';
import { requireApiPermission } from '@/access/server';
import { handleError, ValidationError } from '../../../../error-handling';
import { applicationReviewSchema } from '../../validation';

/**
 * Reviewers change an application's status; reviewers and interviewers add notes.
 * Notes are internal and never shown to the applicant.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ reference: string }> }) {
	const { viewer, denied } = await requireApiPermission('applications:read');
	if (denied) {
		return denied;
	}
	const { reference } = await params;

	try {
		const parsed = applicationReviewSchema.safeParse(await request.json());
		if (!parsed.success) {
			throw new ValidationError('Invalid review update');
		}
		const { status, note } = parsed.data;

		const application = await db.application.findUnique({ where: { reference } });
		if (!application) {
			return NextResponse.json({ error: 'Not found' }, { status: 404 });
		}

		const statusChanged = !!status && status !== application.status;
		const refusal = refuse(viewer.roles, {
			statusChanged,
			hasNote: !!note,
			withdrawn: application.status === 'WITHDRAWN'
		});
		if (refusal) {
			return refusal;
		}

		await db.application.update({
			where: { id: application.id },
			data: {
				status: statusChanged ? status : undefined,
				events: {
					create: {
						actorId: viewer.id,
						type: statusChanged ? 'STATUS_CHANGED' : 'NOTE_ADDED',
						fromStatus: statusChanged ? application.status : null,
						toStatus: statusChanged ? status : null,
						note: note || null
					}
				}
			}
		});

		const change = statusChanged ? `${application.status} -> ${status}` : 'note added';
		logger.audit(`Application ${reference} updated by user id ${viewer.id}: ${change}`);
		return NextResponse.json({ status: statusChanged ? status : application.status }, { status: 200 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}

/** Why a review update can't go ahead, or undefined when it can. */
function refuse(
	roles: string[],
	{ statusChanged, hasNote, withdrawn }: { statusChanged: boolean; hasNote: boolean; withdrawn: boolean }
): NextResponse | undefined {
	if ((statusChanged && !can(roles, 'applications:review')) || (hasNote && !can(roles, 'applications:note'))) {
		return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	}
	if (withdrawn && statusChanged) {
		return NextResponse.json({ error: 'Withdrawn applications cannot be changed' }, { status: 409 });
	}
	if (!statusChanged && !hasNote) {
		throw new ValidationError('Nothing to change');
	}
}
