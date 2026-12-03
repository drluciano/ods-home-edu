import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PortfolioGrid from '@/components/site/PortfolioGrid';
import type { PortfolioItem } from '@/content/site';

class MockObserver {
	observe() {}
	disconnect() {}
}
globalThis.IntersectionObserver = MockObserver as unknown as typeof IntersectionObserver;

const items: PortfolioItem[] = [
	{ slug: 'a', name: 'Alpha', category: 'Software', status: 'Production', summary: 'a', tags: [] },
	{ slug: 'b', name: 'Bravo', category: 'Data', status: 'Pilot', summary: 'b', tags: [] }
];

describe('PortfolioGrid', () => {
	it('filters items by category', () => {
		render(<PortfolioGrid items={items} />);
		expect(screen.getByText('Alpha')).toBeInTheDocument();
		expect(screen.getByText('Bravo')).toBeInTheDocument();

		fireEvent.click(screen.getByRole('tab', { name: 'Data' }));

		expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
		expect(screen.getByText('Bravo')).toBeInTheDocument();
	});

	it('shows More coming soon for an empty category and for a product with no tags', () => {
		render(<PortfolioGrid items={items} />);
		// Two products with no tags each show the chip.
		expect(screen.getAllByText('More coming soon')).toHaveLength(2);

		fireEvent.click(screen.getByRole('tab', { name: 'Platform' }));
		expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
		expect(screen.getByText('More coming soon.')).toBeInTheDocument();
	});
});
