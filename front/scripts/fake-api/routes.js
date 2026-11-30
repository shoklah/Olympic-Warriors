import { readFileSync } from 'node:fs';
import { summary, summaryStaff } from '../../src/lib/fixtures/summary.js';
import { leaderboard, profile, allTime } from '../../src/lib/fixtures/players.js';
import { held } from '../../src/lib/fixtures/held.js';
import { builderPayload } from '../../src/lib/fixtures/builder.js';
import { registrationPayload } from '../../src/lib/fixtures/registration.js';
import { edition2027, summary2027, summary2027Staff } from './data.js';

/** The two fake tokens, and the `?as=` roles that set them. */
export const TOKENS = { player: 'fake-player', organiser: 'fake-organiser' };

/** The token a `?as=player` or `?as=organiser` URL asks for, else null. */
export const tokenFor = (url) => TOKENS[url.searchParams.get('as')] ?? null;

const AVATAR = readFileSync(new URL('./avatar.svg', import.meta.url), 'utf8');

const me = {
	id: 34, first_name: 'Xavier', last_name: 'Baby', username: 'xbaby', email: 'x@example.test',
	is_staff: false, is_person: true, can_register: true, photo: null, photo_locked: false,
	showcase: { auto: true, codes: [] }
};
const ME = {
	[TOKENS.player]: me,
	[TOKENS.organiser]: { ...me, id: 1, first_name: 'Hugo', is_staff: true, is_person: false, can_register: false }
};

const staff = (token) => token === TOKENS.organiser;
const ok = (body) => ({ status: 200, body });
const link = () => ok({ first_name: 'Léa', username: 'leamartin' });

/** Path patterns (trailing slash as the API has it) to GET handlers of `(token)`. */
const ROUTES = [
	[/^\/editions\/$/, () => ok([edition2027, summary.edition])],
	[/^\/edition\/year\/2026\/summary\/$/, (token) => ok(staff(token) ? summaryStaff : summary)],
	[/^\/edition\/year\/2027\/summary\/$/, (token) => ok(staff(token) ? summary2027Staff : summary2027)],
	[/^\/media\/avatars\/.+$/, () => ({ status: 200, body: AVATAR, type: 'image/svg+xml' })],
	[/^\/profiles\/$/, () => ok(leaderboard)],
	[/^\/profile\/34\/$/, () => ok(profile)],
	[/^\/discipline\/10\/all-time\/$/, () => ok(allTime)],
	[/^\/disciplines\/all-time\/$/, () => ok(held)],
	[/^\/builder\/2027\/$/, () => ok({ ...builderPayload, edition: { ...builderPayload.edition, year: 2027 } })],
	[/^\/registration\/$/, () => ok(registrationPayload)],
	[/^\/claim\/x\/y\/$/, link],
	[/^\/password-reset\/x\/y\/$/, link],
	[/^\/me\/$/, (token) => (ME[token] ? ok(ME[token]) : { status: 401, body: { detail: 'unauthorized' } })]
];

/** Writes that hand back a session, as a claim and a login do. */
const SESSION = /^\/(auth\/token|claim\/[^/]+\/[^/]+|password-reset\/[^/]+\/[^/]+)\/$/;

/**
 * The fake API's answer, `{ status, body }` (plus `type` for an image). A write answers
 * 200 with the GET of the same path, a session for a claim or a login, else `{}`, and
 * changes nothing.
 */
export function respond({ method, path, token = null }) {
	const route = ROUTES.find(([pattern]) => pattern.test(path));
	if (method === 'GET') return route ? route[1](token) : { status: 404, body: { error: 'not_found' } };
	if (SESSION.test(path)) return ok({ token: TOKENS.player, user_id: 34 });
	const read = route?.[1](token);
	return ok(read?.status === 200 ? read.body : {});
}
