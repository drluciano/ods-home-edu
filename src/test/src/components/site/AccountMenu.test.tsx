import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/auth', () => ({ signOut: vi.fn() }));

import AccountMenu from '@/components/site/AccountMenu';
import { signOut } from '@/utils/auth';

const account = {
	name: 'Test User',
	email: 'user@test.com',
	areas: [{ href: '/manage/cohorts', label: 'Cohorts' }]
};

describe('AccountMenu', () => {
	it('shows a Sign in link when signed out', () => {
		render(<AccountMenu account={null} />);
		expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/portal');
	});

	it('opens a menu with the portal, back ends, and sign out', () => {
		render(<AccountMenu account={account} />);
		const button = screen.getByRole('button', { name: /account menu/i });
		expect(screen.queryByRole('menu')).not.toBeInTheDocument();

		fireEvent.click(button);
		expect(button).toHaveAttribute('aria-expanded', 'true');
		expect(screen.getByRole('menuitem', { name: /my portal/i })).toHaveAttribute('href', '/portal');
		expect(screen.getByRole('menuitem', { name: /cohorts/i })).toHaveAttribute('href', '/manage/cohorts');

		fireEvent.click(screen.getByRole('menuitem', { name: /sign out/i }));
		expect(signOut).toHaveBeenCalledWith({ callbackUrl: '/portal?message=logged-out' });
	});

	it('closes on Escape and on a click outside', () => {
		render(<AccountMenu account={account} />);
		const button = screen.getByRole('button', { name: /account menu/i });

		fireEvent.click(button);
		fireEvent.keyDown(document, { key: 'Escape' });
		expect(screen.queryByRole('menu')).not.toBeInTheDocument();

		fireEvent.click(button);
		fireEvent.pointerDown(document.body);
		expect(screen.queryByRole('menu')).not.toBeInTheDocument();
	});

	it('hides the Manage section for people without back ends', () => {
		render(<AccountMenu account={{ ...account, areas: [] }} />);
		fireEvent.click(screen.getByRole('button', { name: /account menu/i }));
		expect(screen.queryByText('Manage')).not.toBeInTheDocument();
	});
});
