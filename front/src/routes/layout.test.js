import { render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
	const navigation = {
		from: { route: { id: '/[year=year]/ranking' }, url: new URL('http://localhost/2026/ranking') },
		to: { route: { id: '/[year=year]/disciplines/[id]' }, url: new URL('http://localhost/2026/disciplines/10') },
		complete: Promise.resolve()
	};

	// The callback the layout gave onNavigate, run as SvelteKit would on a navigation.
	const navigate = () => {
		onNavigate.mockClear();
		const { unmount } = renderAt('/players', '/players');
		onNavigate.mock.calls[0][0](navigation);
		unmount();
	};

	const start = vi.fn(() => ({ finished: Promise.resolve() }));

	afterEach(() => {
		delete document.startViewTransition;
		delete document.documentElement.dataset.motion;
		vi.unstubAllGlobals();
		start.mockClear();
	});

	it('runs a view transition when motion is on', () => {
		document.startViewTransition = start;

		navigate();

		expect(start).toHaveBeenCalledOnce();
	});

	it('runs none when the motion setting is off', () => {
		document.startViewTransition = start;
		document.documentElement.dataset.motion = 'off';

		navigate();

		expect(start).not.toHaveBeenCalled();
	});

	it('runs none when the device asks for reduced motion', () => {
		document.startViewTransition = start;
		vi.stubGlobal('matchMedia', (query) => ({ matches: query === '(prefers-reduced-motion: reduce)' }));

		navigate();

		expect(start).not.toHaveBeenCalled();
	});
});
