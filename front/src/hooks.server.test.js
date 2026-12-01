import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { handle } from './hooks.server.js';

const HTML = '<html lang="%lang%" data-motion="%motion%">';

const run = (cookies) => {
	const event = { cookies: { get: (name) => cookies[name] }, setHeaders: vi.fn() };
	const resolve = (_event, opts) => opts.transformPageChunk({ html: HTML });
	return handle({ event, resolve }).then((html) => ({ html, event }));
};

describe('handle', () => {
	it('fills the html lang from the cookie, French by default', async () => {
		expect((await run({ lang: 'en' })).html).toBe('<html lang="en" data-motion="on">');
		expect((await run({})).html).toBe('<html lang="fr" data-motion="on">');
		expect((await run({ lang: 'de' })).html).toBe('<html lang="fr" data-motion="on">');
	});

	it('fills data-motion from the motion cookie, on without it', async () => {
		expect((await run({ motion: 'off' })).html).toBe('<html lang="fr" data-motion="off">');
		expect((await run({})).html).toBe('<html lang="fr" data-motion="on">');
	});

	it('lets universal loads read the content type during SSR, and no other header', async () => {
		let options;
		const event = { cookies: { get: () => undefined }, setHeaders: vi.fn() };
		await handle({ event, resolve: (_event, opts) => (options = opts) });

		expect(options.filterSerializedResponseHeaders('content-type')).toBe(true);
		expect(options.filterSerializedResponseHeaders('set-cookie')).toBe(false);
	});

	it('varies the response on the cookie', async () => {
		const { event } = await run({ lang: 'en' });
		expect(event.setHeaders).toHaveBeenCalledWith({ vary: 'Cookie' });
	});

	it('has its placeholders in app.html', () => {
		// Vitest runs from the front root; import.meta.url is a Vite URL here, not file://.
		expect(readFileSync('src/app.html', 'utf8')).toContain(HTML);
	});
});
