import { fireEvent, screen, waitFor, within } from '@testing-library/svelte';
import { onMount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith } from '$lib/test-utils';
import { summary, summaryStaff } from '$lib/fixtures/summary.js';
import { allTime, leaderboard, profile } from '$lib/fixtures/players.js';
import { held } from '$lib/fixtures/held.js';
import { builderPayload } from '$lib/fixtures/builder.js';
import { registrationPayload } from '$lib/fixtures/registration.js';
import Page from './+page.svelte';

const pageState = vi.hoisted(() => ({
	url: new URL('http://localhost/catalog'),
	params: {},
	data: { editions: [{ id: 1, year: 2026, host: 'Paris', photos_url: null }], latestYear: 2026 },
	error: null
}));

vi.mock('$app/stores', () => ({
	page: {
		subscribe(run) {
			run(pageState);
			return () => {};
		}
	}
}));

// SvelteKit runs every afterNavigate callback once the page is mounted (the 'enter'
// navigation of a first load): `enter()` does the same, so a test sees what follows it.
const nav = vi.hoisted(() => ({ callbacks: [] }));
vi.mock('$app/navigation', () => ({
	afterNavigate: (fn) => onMount(() => nav.callbacks.push(fn)),
	goto: vi.fn(),
	invalidateAll: vi.fn()
}));
const enter = () => nav.callbacks.forEach((fn) => fn({ type: 'enter' }));

vi.mock('$app/forms', async (importOriginal) => ({
	...(await importOriginal()),
	enhance: () => ({ destroy() {} })
}));

const data = { summary, summaryStaff, leaderboard, profile, allTime, held, builderPayload, registrationPayload };
const visit = (search = '') => {
	pageState.url = new URL(`http://localhost/catalog${search}`);
	return renderWith(Page, { data });
};

const section = (name) => within(screen.getByRole('heading', { level: 2, name }).closest('section'));

afterEach(() => {
	nav.callbacks = [];
	document.body.style.overflow = '';
});

describe('catalog page', () => {
	it('heads a section with each shared component', () => {
		visit();

		for (const name of ['Avatar', 'BadgeSheet', 'Header', 'PlayerSheet', 'Scene', 'ScoreSheet', 'SectionTabs', 'PhotoEditor']) {
			expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
		}
	});

	it('opens no dialog without ?open=', () => {
		visit();

		expect(screen.queryByRole('dialog')).toBeNull();
	});

	// A refused PasswordLinkForm focuses its first field on mount: shown on load, it would open
	// the catalog scrolled deep down with focus in that field.
	it('shows the refused PasswordLinkForm on demand only', async () => {
		visit();
		expect(document.getElementById('catalog-refused-password')).toBeNull();
		expect(document.activeElement).toBe(document.body);

		await fireEvent.click(section('PasswordLinkForm').getByRole('button', { name: 'Refused' }));
		expect(document.getElementById('catalog-refused-password')).toHaveAttribute('aria-invalid', 'true');
	});

	it('shows the refused PasswordLinkForm with ?open=PasswordLinkForm-refused', () => {
		visit('?open=PasswordLinkForm-refused');
		expect(document.getElementById('catalog-refused-password')).toHaveAttribute('aria-invalid', 'true');
	});

	it('opens the dialog ?open= names on load', () => {
		visit('?open=BadgeSheet');

		expect(screen.getByRole('dialog')).toBeInTheDocument();
	});

	it('opens the header section menu with ?open=menu, after the header closed it on entering', async () => {
		visit('?open=menu');
		enter();

		await waitFor(() => expect(screen.getAllByRole('button', { name: 'Menu' })[0]).toHaveAttribute('aria-expanded', 'true'));
	});

	it('leaves the menu closed without ?open=menu', () => {
		visit();

		expect(screen.getAllByRole('button', { name: 'Menu' })[0]).toHaveAttribute('aria-expanded', 'false');
	});

	it('labels each PlayerCard state, each card in a list of its own', () => {
		visit();

		for (const label of ['not placed', 'placed with notes', 'locked', 'incomplete, unmet request']) {
			const variant = section('PlayerCard').getByText(label).closest('.variant');
			expect(within(variant).getAllByRole('listitem'), label).toHaveLength(1);
		}
	});

	it('shows the organiser headers without ?as=', () => {
		visit();

		expect(section('Header').getAllByRole('button', { name: 'Orga · Log out' })).toHaveLength(2);
	});

	it("gives the organiser who never played their account link beside the ORGA pill", () => {
		visit();

		expect(section('Header').getByRole('link', { name: 'Hugo · My account' })).toHaveAttribute('href', '/account');
	});

	it('shows a TabBar with the photos tab', () => {
		visit();

		expect(section('TabBar').getByRole('link', { name: 'Photos' })).toBeInTheDocument();
	});

	it("shows the theme's button: outlined, filled and disabled", () => {
		visit();

		const buttons = section('Theme rules').getAllByRole('button');
		const plain = buttons.filter((b) => b.matches('.button:not(.primary):not(:disabled)'));
		expect(plain.length).toBeGreaterThan(0);
		expect(buttons.filter((b) => b.matches('.button.primary')).length).toBeGreaterThan(0);
		expect(buttons.filter((b) => b.matches('.button:disabled')).length).toBeGreaterThan(0);
		expect(buttons.filter((b) => b.matches('.button.primary:disabled')).length).toBeGreaterThan(0);
		expect(section('Theme rules').getByRole('link', { name: 'Link' })).toHaveClass('button');
	});

	// A bottom sheet is fixed to the viewport: the section names `.sheet` and links to each
	// dialog's own capture rather than holding one.
	it("shows the theme's panel and links each .sheet dialog", () => {
		visit();

		const rules = screen.getByRole('heading', { level: 2, name: 'Theme rules' }).closest('section');
		expect(rules.querySelector('.panel')).not.toBeNull();
		expect(within(rules).getByText('.sheet')).toBeInTheDocument();
		const hrefs = within(rules)
			.getAllByRole('link')
			.map((link) => link.getAttribute('href'));
		for (const dialog of ['BadgeSheet', 'ScoreSheet', 'PhotoEditor', 'PlayerSheet']) {
			expect(hrefs).toContain(`/catalog?open=${dialog}`);
		}
	});

	it("shows the theme's meter empty, half and full", () => {
		visit();

		const rules = screen.getByRole('heading', { level: 2, name: 'Theme rules' }).closest('section');
		const fills = [...rules.querySelectorAll('.meter > .meter-fill')].map((fill) => fill.style.width);
		expect(fills).toEqual(['0%', '50%', '100%']);
	});

	it('shows a text field at rest and refused in Theme rules', () => {
		visit();

		const rules = screen.getByRole('heading', { level: 2, name: 'Theme rules' }).closest('section');
		expect(within(rules).getByRole('textbox', { name: 'Field at rest' })).toHaveClass('field');
		expect(within(rules).getByRole('textbox', { name: 'Refused field' })).toHaveAttribute('aria-invalid', 'true');
	});

	it('keeps the Theme rules section last', () => {
		visit();

		const headings = screen.getAllByRole('heading', { level: 2 });
		expect(headings.at(-1)).toHaveTextContent('Theme rules');
	});

	it('shows the BuilderTeams too-few error', () => {
		visit();

		expect(section('BuilderTeams').getByText('There must be at least two teams: lower the number of players per team.')).toBeInTheDocument();
	});

	it.each([
		['?open=BadgeSheet-locked', /Podium regular/],
		['?open=BadgeSheet-out-of-reach', /Out of reach: one of the first three ranked editions was off the podium/],
		['?open=ScoreSheet-error', /Could not save/],
		['?open=PhotoEditor-locked', /Photo uploads have been turned off by an organiser/],
		['?open=PlayerSheet-compare', /Effect of the swap/]
	])('opens the extra dialog state %s', (search, text) => {
		visit(search);

		expect(screen.getByRole('dialog')).toHaveTextContent(text);
	});
});
