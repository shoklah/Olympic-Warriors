import { error } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { summary, summaryStaff } from '$lib/fixtures/summary.js';
import { allTime, leaderboard, profile } from '$lib/fixtures/players.js';
import { held } from '$lib/fixtures/held.js';
import { builderPayload } from '$lib/fixtures/builder.js';
import { registrationPayload } from '$lib/fixtures/registration.js';

/** The component catalog, for the UI checks: dev only, on the test fixtures, never the API. */
export const load = async () => {
	if (!dev) error(404, 'Not found');
	return { summary, summaryStaff, leaderboard, profile, allTime, held, builderPayload, registrationPayload };
};
