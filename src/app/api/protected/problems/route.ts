import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import logger from '@/logger';
import { newReference } from '@/utils/references';
import { handleError, ValidationError } from '../../error-handling';
import { problemSchema } from './validation';

/** Problem submission. Anyone with a valid login can submit; the submitter always comes from the session. */
export async function POST(request: Request) {
	const session = await auth();
	if (!session?.user?.id) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}
	const userId = session.user.id;

	try {
		const parsed = problemSchema.safeParse(await request.json());
		if (!parsed.success) {
			throw new ValidationError('Invalid problem submission');
		}
		const { isPrimaryPoc, pocName, pocEmail, systems, commercial, comments, ...rest } = parsed.data;
		const primary = isPrimaryPoc === 'yes';
		const reference = newReference('PRB');

		await db.problem.create({
			data: {
				...rest,
				reference,
				isPrimaryPoc: primary,
				pocName: primary ? null : pocName || null,
				pocEmail: primary ? null : pocEmail || null,
				systems: systems || null,
				commercial: commercial || null,
				comments: comments || null,
				submitterId: userId,
				events: { create: { actorId: userId, type: 'SUBMITTED', toStatus: 'SUBMITTED' } }
			}
		});

		// Audit with ids only, never PII.
		logger.audit(`Problem ${reference} submitted by user id ${userId}`);
		return NextResponse.json({ reference }, { status: 201 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}
