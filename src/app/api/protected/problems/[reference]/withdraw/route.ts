import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import logger from '@/logger';
import { withdrawableStatuses } from '@/content/problems';
import { handleError } from '../../../../error-handling';

/** The submitter withdraws their own problem, only before scoping starts. */
export async function POST(request: Request, { params }: { params: Promise<{ reference: string }> }) {
	const session = await auth();
	if (!session?.user?.id) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}
	const userId = session.user.id;
	const { reference } = await params;

	try {
		const problem = await db.problem.findUnique({ where: { reference } });
		// Someone else's problem looks the same as a missing one.
		if (problem?.submitterId !== userId) {
			return NextResponse.json({ error: 'Not found' }, { status: 404 });
		}
		if (!withdrawableStatuses.includes(problem.status)) {
			return NextResponse.json({ error: 'Cannot withdraw at this stage' }, { status: 409 });
		}

		await db.problem.update({
			where: { id: problem.id },
			data: {
				status: 'WITHDRAWN',
				events: {
					create: { actorId: userId, type: 'WITHDRAWN', fromStatus: problem.status, toStatus: 'WITHDRAWN' }
				}
			}
		});
		logger.audit(`Problem ${reference} withdrawn by user id ${userId}`);
		return NextResponse.json({ status: 'WITHDRAWN' }, { status: 200 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}
