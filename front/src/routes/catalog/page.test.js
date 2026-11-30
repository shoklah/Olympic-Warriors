import { screen, waitFor } from '@testing-library/svelte';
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

afterEach(() => {
	nav.callbacks = [];
	document.body.style.overflow = '';
});

describe('catalog page', () => {
	it('heads a section with each shared component', () => {
		visit();

		for (const name of ['Avatar', 'BadgeSheet', 'Header', 'PlayerSheet', 'ScoreSheet', 'PhotoEditor']) {
			expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
		}
	});

	it('opens no dialog without ?open=', () => {
		visit();

		expect(screen.queryByRole('dialog')).toBeNull();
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
});
