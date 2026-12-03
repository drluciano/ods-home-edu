import { NextResponse } from 'next/server';
import { db } from '@/db';
import logger from '@/logger';
import { requireApiPermission } from '@/access/server';
import { isUniqueViolation } from '@/utils/references';
import { handleError, ValidationError } from '../../../error-handling';
import { productSchema } from '../validation';

/** A portfolio manager adds a product. */
export async function POST(request: Request) {
	const { viewer, denied } = await requireApiPermission('portfolio:manage');
	if (denied) {
		return denied;
	}

	try {
		const parsed = productSchema.safeParse(await request.json());
		if (!parsed.success) {
			throw new ValidationError('Invalid product');
		}
		try {
			const product = await db.product.create({ data: parsed.data });
			logger.audit(`Product ${product.slug} created by user id ${viewer.id}`);
			return NextResponse.json({ id: product.id }, { status: 201 });
		} catch (error) {
			if (isUniqueViolation(error)) {
				return NextResponse.json({ error: 'Slug already in use' }, { status: 409 });
			}
			throw error;
		}
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}
