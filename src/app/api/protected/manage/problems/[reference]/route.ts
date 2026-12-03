import { NextResponse } from 'next/server';
import { db } from '@/db';
import logger from '@/logger';
import { requireApiPermission } from '@/access/server';
import { handleError, ValidationError } from '../../../../error-handling';
import { problemTriageSchema } from '../../validation';

/** A problem manager moves a problem's stage and/or adds notes. Every change is a new history row. */
export async function PATCH(request: Request, { params }: { params: Promise<{ reference: string }> }) {
	const { viewer, denied } = await requireApiPermission('problems:triage');
	if (denied) {
		return denied;
	}
	const { reference } = await params;

	try {
		const parsed = problemTriageSchema.safeParse(await request.json());
		if (!parsed.success) {
			throw new ValidationError('Invalid triage update');
		}
		const { status, note, submitterNote } = parsed.data;

		const problem = await db.problem.findUnique({ where: { reference } });
		if (!problem) {
			return NextResponse.json({ error: 'Not found' }, { status: 404 });
		}
		if (problem.status === 'WITHDRAWN') {
			return NextResponse.json({ error: 'Withdrawn problems cannot be changed' }, { status: 409 });
		}

		const statusChanged = !!status && status !== problem.status;
		if (!statusChanged && !note && !submitterNote) {
			throw new ValidationError('Nothing to change');
		}

		await db.problem.update({
			where: { id: problem.id },
			data: {
				status: statusChanged ? status : undefined,
				events: {
					create: {
						actorId: viewer.id,
						type: statusChanged ? 'STATUS_CHANGED' : 'NOTE_ADDED',
						fromStatus: statusChanged ? problem.status : null,
						toStatus: statusChanged ? status : null,
						note: note || null,
						submitterNote: submitterNote || null
					}
				}
			}
		});

		const change = statusChanged ? `${problem.status} -> ${status}` : 'note added';
		logger.audit(`Problem ${reference} updated by user id ${viewer.id}: ${change}`);
		return NextResponse.json({ status: statusChanged ? status : problem.status }, { status: 200 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}
