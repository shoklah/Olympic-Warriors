import { describe, expect, it } from 'vitest';
import { pageChange } from './navigation.js';

const at = (id, path) => ({ route: { id }, url: new URL(`http://localhost${path}`) });

const DISCIPLINE = '/[year=year]/disciplines/[id]';
const RAIL = ['/2026/disciplines/10', '/2026/disciplines/11'];

describe('pageChange', () => {
	it('tells another section by the route id', () => {
		expect(pageChange(at('/[year=year]/ranking', '/2026/ranking'), at(DISCIPLINE, '/2026/disciplines/10'), RAIL)).toEqual({
			nav: 'section'
		});
	});

	it('treats a first load as another section', () => {
		expect(pageChange(null, at(DISCIPLINE, '/2026/disciplines/10'), [])).toEqual({ nav: 'section' });
	});

	it('treats a route with no id (an unmatched 404) as another section', () => {
		expect(pageChange(at(null, '/2026/nope'), at(null, '/2026/nope2'), [])).toEqual({ nav: 'section' });
	});

	it('moves forward or back along the rail inside a section', () => {
		const ten = at(DISCIPLINE, '/2026/disciplines/10');
		const eleven = at(DISCIPLINE, '/2026/disciplines/11');

		expect(pageChange(ten, eleven, RAIL)).toEqual({ nav: 'inner', dir: 'fwd' });
		expect(pageChange(eleven, ten, RAIL)).toEqual({ nav: 'inner', dir: 'back' });
	});

	it('moves forward to a tab and back from it', () => {
		const edition = at(DISCIPLINE, '/2026/disciplines/10');
		const allTime = at(DISCIPLINE, '/2026/disciplines/10?tab=all-time');

		expect(pageChange(edition, allTime, [])).toEqual({ nav: 'inner', dir: 'fwd' });
		expect(pageChange(allTime, edition, [])).toEqual({ nav: 'inner', dir: 'back' });
	});

	it('moves forward between pages of one route off the rail', () => {
		const route = '/[year=year]/teams/[id]';

		expect(pageChange(at(route, '/2026/teams/1'), at(route, '/2026/teams/2'), [])).toEqual({ nav: 'inner', dir: 'fwd' });
	});
});
