import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Page from './+page.svelte';
import { summary, summaryManual } from '$lib/fixtures/summary.js';
import { renderWith } from '$lib/test-utils';

describe('ranking page', () => {
	it('lists teams in rank order with their roster and total points', () => {
		renderWith(Page, { data: { summary } });

		const cards = screen.getAllByTestId('team-card');
		expect(cards).toHaveLength(3);
		expect(cards[0]).toHaveTextContent(/1\s*Bisons\s*Chloé Nguyen\s*5 pts/);
		expect(cards[1]).toHaveTextContent(/2\s*Aigles\s*Ana Lopez · Bob Martin\s*3 pts/);
		expect(cards[2]).toHaveTextContent(/3\s*Cerfs\s*2 pts/);
		// the whole card is the link
		expect(cards.map((card) => card.getAttribute('href'))).toEqual([
			'/2026/teams/2',
			'/2026/teams/1',
			'/2026/teams/3'
		]);
		expect(screen.getByText('Ana Lopez')).toBeInTheDocument();
	});

	it('medals the top three by rank, not by row position', () => {
		renderWith(Page, { data: { summary } });

		const cards = screen.getAllByTestId('team-card');
		expect(cards[0]).toHaveClass('gold');
		expect(cards[1]).toHaveClass('silver');
		expect(cards[2]).toHaveClass('bronze');
	});

	// DESIGN.md's page change: another year of the ranking pushes the content with the title.
	it('pushes its list and its empty state on a page change', () => {
		const { unmount } = renderWith(Page, { data: { summary } });
		expect(screen.getAllByTestId('team-card')[0].parentElement).toHaveAttribute('data-slot', 'push');
		unmount();

		renderWith(Page, { data: { summary: { ...summary, teams: [] } } });
		expect(screen.getByText(/The teams have not been formed yet/)).toHaveAttribute('data-slot', 'push');
	});

	// The empty state is the only panel: no empty list panel glows under it.
	it('draws no list without teams', () => {
		const { container } = renderWith(Page, { data: { summary: { ...summary, teams: [] }, editable: true } }, 'en', true);
		expect([...container.querySelectorAll('[data-slot="push"]')].map((e) => e.tagName)).toEqual(['A', 'P']);
	});

	it('links every discipline and dims the hidden ones', () => {
		renderWith(Page, { data: { summary } });

		const relay = screen.getByRole('link', { name: 'Relay' });
		expect(relay).toHaveAttribute('href', '/2026/disciplines/10');
		expect(relay).not.toHaveAttribute('aria-disabled');

		const orienteering = screen.getByRole('link', { name: 'Orienteering' });
		expect(orienteering).toHaveAttribute('href', '/2026/disciplines/11');
		expect(orienteering).not.toHaveAttribute('aria-disabled');
		expect(orienteering).toHaveClass('unrevealed');
	});

	it('speaks French under fr', () => {
		renderWith(Page, { data: { summary } }, 'fr');

		expect(screen.getByRole('heading', { name: 'Classement' })).toBeInTheDocument();
		expect(screen.getByRole('navigation', { name: 'Épreuves' })).toBeInTheDocument();
		expect(screen.getAllByTestId('team-card')[0]).toHaveTextContent(/1\s*Bisons\s*Chloé Nguyen\s*5 pts/);
	});

	it('shows a hand-ranked edition without points', () => {
		renderWith(Page, { data: { summary: summaryManual } });

		const cards = screen.getAllByTestId('team-card');
		expect(cards[0]).toHaveTextContent(/^\s*1\s*Bisons\s*Chloé Nguyen\s*$/);
		expect(cards[1]).toHaveTextContent(/^\s*2\s*Aigles\s*Ana Lopez · Bob Martin\s*$/);
		expect(cards[2]).toHaveTextContent(/^\s*—\s*Cerfs\s*$/);
		expect(screen.queryByText(/pts/)).not.toBeInTheDocument();
		expect(cards[0]).toHaveClass('gold');
		expect(cards[2]).not.toHaveClass('bronze');
	});

	it('shows a hand-ranked edition without points in French', () => {
		renderWith(Page, { data: { summary: summaryManual } }, 'fr');

		expect(screen.getByRole('heading', { name: 'Classement' })).toBeInTheDocument();
		expect(screen.queryByText(/pts/)).not.toBeInTheDocument();
	});

	it('offers the team builder to an organiser of the latest edition while there is no team', () => {
		renderWith(Page, { data: { summary: { ...summary, teams: [] }, editable: true } }, 'en', true);

		expect(screen.getByRole('link', { name: 'Build the teams' })).toHaveAttribute('href', '/2026/builder');
	});

	it('hides the team builder from visitors and once teams exist', () => {
		const { unmount } = renderWith(Page, { data: { summary: { ...summary, teams: [] }, editable: false } });
		expect(screen.queryByRole('link', { name: 'Build the teams' })).toBeNull();
		unmount();

		renderWith(Page, { data: { summary, editable: true } }, 'en', true);
		expect(screen.queryByRole('link', { name: 'Build the teams' })).toBeNull();
	});

	it('offers the announcement visuals to an organiser of the latest edition once there are teams', () => {
		renderWith(Page, { data: { summary, editable: true } }, 'en', true);

		expect(screen.getByRole('link', { name: 'Announce the teams' })).toHaveAttribute('href', '/2026/announce');
	});

	it('hides the announcement link from visitors and while there are no teams', () => {
		renderWith(Page, { data: { summary, editable: false } });
		expect(screen.queryByRole('link', { name: 'Announce the teams' })).toBeNull();
	});

	it('hides the announcement link while there are no teams', () => {
		renderWith(Page, { data: { summary: { ...summary, teams: [], results: [] }, editable: true } }, 'en', true);
		expect(screen.queryByRole('link', { name: 'Announce the teams' })).toBeNull();
	});
});
