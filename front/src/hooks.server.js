import { localeFrom } from '$lib/i18n/locale.js';
import { MOTION_COOKIE, motionFrom } from '$lib/motion.js';

/**
 * `<html lang>` follows the `lang` cookie, which the root layout reads for the pages too, and
 * `<html data-motion>` the `motion` cookie, set from /account.
 * A universal load's fetch during SSR may only read the response headers serialised into
 * the page: `apiGet` reads `content-type` (the discipline page's all-time table).
 */
export const handle = async ({ event, resolve }) => {
	const locale = localeFrom(event.cookies.get('lang'));
	const motion = motionFrom(event.cookies.get(MOTION_COOKIE));
	// The same URL renders differently per cookie: keep shared caches from cross-serving languages.
	event.setHeaders({ vary: 'Cookie' });
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', locale).replace('%motion%', motion),
		filterSerializedResponseHeaders: (name) => name === 'content-type'
	});
};
