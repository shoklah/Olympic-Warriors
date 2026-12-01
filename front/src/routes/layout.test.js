import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { onNavigate } from '$app/navigation';
import Layout from './+layout.svelte';

// The page store as the layout reads it: each test sets the route before rendering, and
// Svelte reads the store's current value synchronously at init.
const pageState = vi.hoisted(() => ({
	route: { id: '/players' },
	params: {},
	url: new URL('http://localhost/players'),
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
vi.mock('$app/navigation', () => ({ goto: vi.fn(), afterNavigate: vi.fn(), onNavigate: vi.fn() }));

const data = { locale: 'en', organiser: false, me: null, editions: pageState.data.editions, latestYear: 2026 };

const renderAt = (routeId, pathname, error = null) => {
	pageState.route = { id: routeId };
	pageState.url = new URL(`http://localhost${pathname}`);
	pageState.error = error;
	return render(Layout, { props: { data } });
};

describe('root layout', () => {
	it('gives a section page the bottom tab bar', () => {
		const { container } = renderAt('/players', '/players');

		expect(container.querySelector('.app')).toHaveClass('has-tabbar');
		expect(screen.getAllByRole('link', { name: 'Players' }).length).toBeGreaterThan(1);
	});

	it('gives the login, claim, account, forgot, reset, register and catalog pages no tab bar', () => {
		for (const [routeId, pathname] of [
			['/login', '/login'],
			['/claim/[uid]/[token]', '/claim/MzQ/claim-token-demo'],
			['/account', '/account'],
			['/forgot', '/forgot'],
			['/reset/[uid]/[token]', '/reset/MzQ/claim-token-demo'],
			['/register', '/register'],
			['/catalog', '/catalog']
		]) {
			const { container, unmount } = renderAt(routeId, pathname);

			expect(container.querySelector('.app'), routeId).not.toHaveClass('has-tabbar');
			// Only the header's own tab is left.
			expect(screen.getAllByRole('link', { name: 'Players' }), routeId).toHaveLength(1);
			unmount();
		}
	});

	it('draws the large scene on the hub routes', () => {
		for (const [routeId, pathname] of [
			['/', '/'],
			['/[year=year]', '/2026']
		]) {
			const { container, unmount } = renderAt(routeId, pathname);

			expect(container.querySelector('.app > [data-variant]'), routeId).toHaveAttribute('data-variant', 'large');
			unmount();
		}
	});

	it('draws the standard scene elsewhere, on a 404 and on an error of a hub route', () => {
		for (const [routeId, pathname, error] of [
			['/[year=year]/ranking', '/2026/ranking', null],
			[null, '/2026/nope', { message: 'Not Found' }],
			['/[year=year]', '/2031', { message: 'Not Found' }]
		]) {
			const { container, unmount } = renderAt(routeId, pathname, error);

			expect(container.querySelector('.app > [data-variant]'), pathname).toHaveAttribute('data-variant', 'standard');
			unmount();
		}
	});
});

describe('root layout page change', () => {
	const at = (id, path) => ({ route: { id }, url: new URL(`http://localhost${path}`) });
	const DISCIPLINE = '/[year=year]/disciplines/[id]';
	const toSection = { from: at('/[year=year]/ranking', '/2026/ranking'), to: at(DISCIPLINE, '/2026/disciplines/10') };
	const root = document.documentElement;

	// The callback the layout gave onNavigate, run as SvelteKit would on each navigation.
	let callback;
	const navigate = (navigation) => callback({ ...navigation, complete: Promise.resolve() });

	// Each started transition's `finished`, settled (or rejected, an aborted navigation) by the test.
	let settles;
	let aborts;
	const start = vi.fn(() => {
		let settle;
		let abort;
		const finished = new Promise((resolve, reject) => ((settle = resolve), (abort = reject)));
		settles.push(settle);
		aborts.push(abort);
		return { finished };
	});
	const flush = () => new Promise((resolve) => setTimeout(resolve));

	beforeEach(() => {
		settles = [];
		aborts = [];
		onNavigate.mockClear();
		renderAt('/players', '/players');
		callback = onNavigate.mock.calls[0][0];
		document.startViewTransition = start;
	});

	afterEach(() => {
		delete document.startViewTransition;
		delete root.dataset.motion;
		delete root.dataset.nav;
		delete root.dataset.dir;
		document.querySelector('[data-rail]')?.remove();
		vi.unstubAllGlobals();
		start.mockClear();
	});

	it('runs a view transition when motion is on', () => {
		navigate(toSection);

		expect(start).toHaveBeenCalledOnce();
	});

	it('runs none when the browser has no view transitions', () => {
		delete document.startViewTransition;

		expect(navigate(toSection)).toBeUndefined();
		expect(root.dataset.nav).toBeUndefined();
	});

	it('runs none when the motion setting is off', () => {
		root.dataset.motion = 'off';

		navigate(toSection);

		expect(start).not.toHaveBeenCalled();
	});

	it('runs none when the device asks for reduced motion', () => {
		vi.stubGlobal('matchMedia', (query) => ({ matches: query === '(prefers-reduced-motion: reduce)' }));

		navigate(toSection);

		expect(start).not.toHaveBeenCalled();
	});

	it('runs none towards the page already shown', () => {
		const here = at(DISCIPLINE, '/2026/disciplines/10?tab=all-time');

		navigate({ from: here, to: at(DISCIPLINE, '/2026/disciplines/10?tab=all-time') });

		expect(start).not.toHaveBeenCalled();
		expect(root.dataset.nav).toBeUndefined();
	});

	it('marks the change from the rail and clears it once the transition settles', async () => {
		document.body.insertAdjacentHTML(
			'beforeend',
			'<div data-rail><a href="/2026/disciplines/10"></a><a href="/2026/disciplines/11"></a></div>'
		);

		navigate({ from: at(DISCIPLINE, '/2026/disciplines/11'), to: at(DISCIPLINE, '/2026/disciplines/10') });

		expect(root.dataset.nav).toBe('inner');
		expect(root.dataset.dir).toBe('back');

		settles[0]();
		await flush();

		expect(root.dataset.nav).toBeUndefined();
		expect(root.dataset.dir).toBeUndefined();
	});

	// An aborted navigation rejects `finished`: the marks still go, and nothing is left unhandled.
	it('clears the marks of an aborted transition without an unhandled rejection', async () => {
		const unhandled = vi.fn();
		process.on('unhandledRejection', unhandled);
		try {
			navigate(toSection);
			aborts[0](new DOMException('Transition was skipped', 'AbortError'));
			await flush();
			await flush();

			expect(root.dataset.nav).toBeUndefined();
			expect(unhandled).not.toHaveBeenCalled();
		} finally {
			process.off('unhandledRejection', unhandled);
		}
	});

	it('keeps a newer change marked when an older transition settles', async () => {
		navigate({ from: at(DISCIPLINE, '/2026/disciplines/10'), to: at(DISCIPLINE, '/2026/disciplines/11') });
		navigate({ from: at(DISCIPLINE, '/2026/disciplines/11'), to: at(DISCIPLINE, '/2026/disciplines/11?tab=all-time') });

		settles[0]();
		await flush();

		expect(root.dataset.nav).toBe('inner');
		expect(root.dataset.dir).toBe('fwd');

		settles[1]();
		await flush();

		expect(root.dataset.nav).toBeUndefined();
	});
});
