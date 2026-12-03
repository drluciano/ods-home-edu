import { NextResponse } from 'next/server';
import { db } from '@/db';
import logger from '@/logger';
import { requireApiPermission } from '@/access/server';
import { isUniqueViolation } from '@/utils/references';
import { handleError, ValidationError } from '../../../../error-handling';
import { productSchema } from '../../validation';

type Params = { params: Promise<{ id: string }> };

/** A portfolio manager edits a product, including hiding it from the public page. */
export async function PATCH(request: Request, { params }: Params) {
	const { viewer, denied } = await requireApiPermission('portfolio:manage');
	if (denied) {
		return denied;
	}
	const { id } = await params;

	try {
		const parsed = productSchema.partial().safeParse(await request.json());
		if (!parsed.success) {
			throw new ValidationError('Invalid product');
		}
		const existing = await db.product.findUnique({ where: { id } });
		if (!existing) {
			return NextResponse.json({ error: 'Not found' }, { status: 404 });
		}
		try {
			await db.product.update({ where: { id }, data: parsed.data });
		} catch (error) {
			if (isUniqueViolation(error)) {
				return NextResponse.json({ error: 'Slug already in use' }, { status: 409 });
			}
			throw error;
		}
		logger.audit(`Product ${existing.slug} updated by user id ${viewer.id}`);
		return NextResponse.json({ id }, { status: 200 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}

/** Removes a product for good. Hiding it (published: false) is the undoable option. */
export async function DELETE(request: Request, { params }: Params) {
	const { viewer, denied } = await requireApiPermission('portfolio:manage');
	if (denied) {
		return denied;
	}
	const { id } = await params;

	try {
		const existing = await db.product.findUnique({ where: { id } });
		if (!existing) {
			return NextResponse.json({ error: 'Not found' }, { status: 404 });
		}
		await db.product.delete({ where: { id } });
		logger.audit(`Product ${existing.slug} deleted by user id ${viewer.id}`);
		return NextResponse.json({ id }, { status: 200 });
	} catch (error) {
		return handleError(error as Error, request.method);
	}
}
