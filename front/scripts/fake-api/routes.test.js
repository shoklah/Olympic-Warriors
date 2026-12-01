// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { respond, tokenFor, TOKENS } from './routes.js';
import { summary, summaryStaff } from '../../src/lib/fixtures/summary.js';
import { profile } from '../../src/lib/fixtures/players.js';
import { registrationPayload } from '../../src/lib/fixtures/registration.js';

const get = (path, token) => respond({ method: 'GET', path, token });

describe('respond', () => {
	it('lists 2027 then 2026', () => {
		const { status, body } = get('/editions/');
		expect(status).toBe(200);
		expect(body.map((e) => e.year)).toEqual([2027, 2026]);
	});

	it('serves the 2026 summary, the staff one to an organiser', () => {
		expect(get('/edition/year/2026/summary/').body).toEqual(summary);
		expect(get('/edition/year/2026/summary/', TOKENS.organiser).body).toEqual(summaryStaff);
	});

	it('answers /me/ by token', () => {
		expect(get('/me/').status).toBe(401);
		expect(get('/me/', 'someone-else').status).toBe(401);
		expect(get('/me/', TOKENS.player).body).toMatchObject({ is_person: true, id: 34 });
		expect(get('/me/', TOKENS.organiser).body).toMatchObject({ is_staff: true, is_person: false });
	});

	it('serves profile 34 and 404s another', () => {
		expect(get('/profile/34/').body).toEqual(profile);
		expect(get('/profile/99/')).toEqual({ status: 404, body: { error: 'not_found' } });
	});

	it('answers a write and changes nothing', () => {
		const put = respond({ method: 'PUT', path: '/registration/', token: TOKENS.player });
		expect(put.status).toBe(200);
		expect(get('/registration/', TOKENS.player).body).toEqual(registrationPayload);
	});

	it('serves an upcoming 2027 edition, with games for the organiser', () => {
		const pub = get('/edition/year/2027/summary/').body;
		expect(pub.edition.year).toBe(2027);
		expect(pub.disciplines.length).toBeGreaterThanOrEqual(6);
		expect(pub.teams.length).toBeGreaterThanOrEqual(4);
		for (const team of pub.teams) {
			expect(team.players.length).toBeGreaterThanOrEqual(6);
			expect(team.players.length).toBeLessThanOrEqual(11);
		}
		expect(pub.games).toEqual([]);

		const staff = get('/edition/year/2027/summary/', TOKENS.organiser).body;
		expect(staff.games.some((g) => g.discipline === 20)).toBe(true);
		expect(staff.rounds.some((r) => r.discipline === 21)).toBe(false);
		expect(staff.results.some((r) => r.discipline === 21 && r.points != null)).toBe(true);
	});

	it('answers any avatar with an image', () => {
		const res = get('/media/avatars/anything.webp');
		expect(res.status).toBe(200);
		expect(res.type).toMatch(/^image\//);
	});
});

describe('tokenFor', () => {
	it('reads ?as= for the two known roles only', () => {
		expect(tokenFor(new URL('http://x/2026?as=organiser'))).toBe('fake-organiser');
		expect(tokenFor(new URL('http://x/2026?as=player'))).toBe('fake-player');
		expect(tokenFor(new URL('http://x/2026?as=root'))).toBeNull();
		expect(tokenFor(new URL('http://x/2026'))).toBeNull();
	});
});
