import { localeFrom } from '$lib/i18n/locale.js';

/**
 * `<html lang>` follows the `lang` cookie, which the root layout reads for the pages too.
 * A universal load's fetch during SSR may only read the response headers serialised into
 * the page: `apiGet` reads `content-type` (the discipline page's all-time table).
 */
export const handle = async ({ event, resolve }) => {
	const locale = localeFrom(event.cookies.get('lang'));
	// The same URL renders differently per cookie: keep shared caches from cross-serving languages.
	event.setHeaders({ vary: 'Cookie' });
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', locale),
		filterSerializedResponseHeaders: (name) => name === 'content-type'
	});
};
