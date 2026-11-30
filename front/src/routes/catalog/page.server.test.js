// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { load } from './+page.server.js';

const env = vi.hoisted(() => ({ dev: false }));
vi.mock('$app/environment', () => ({
	get dev() {
		return env.dev;
	}
}));

describe('catalog load', () => {
	it('is 404 outside dev', async () => {
		env.dev = false;

		await expect(load()).rejects.toMatchObject({ status: 404 });
	});

	it('hands the fixtures to the page in dev', async () => {
		env.dev = true;

		const data = await load();

		expect(data.summary.edition.year).toBe(2026);
		expect(data.builderPayload.players.length).toBeGreaterThan(0);
	});
});
