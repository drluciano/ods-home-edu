import type { Product, ProductCategory, ProductStatus } from '@prisma/client';
import type { PortfolioItem } from './site';

export const productCategoryLabels: Record<ProductCategory, PortfolioItem['category']> = {
	SOFTWARE: 'Software',
	PLATFORM: 'Platform',
	DATA: 'Data'
};

export const productStatusLabels: Record<ProductStatus, PortfolioItem['status']> = {
	PRODUCTION: 'Production',
	PILOT: 'Pilot',
	IN_DEVELOPMENT: 'In Development'
};

export function toPortfolioItem(product: Pick<Product, 'slug' | 'name' | 'category' | 'status' | 'summary' | 'tags'>): PortfolioItem {
	return {
		slug: product.slug,
		name: product.name,
		category: productCategoryLabels[product.category],
		status: productStatusLabels[product.status],
		summary: product.summary,
		tags: product.tags
	};
}
