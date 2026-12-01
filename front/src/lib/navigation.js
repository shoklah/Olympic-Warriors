/**
 * The kind of page change (DESIGN.md's page-change slot) between two SvelteKit navigation
 * targets: another route is another `section`; the same route with another id or tab is a
 * change `inner` to the section, `back` when the target comes earlier in the discipline rail
 * (`railPaths`, the pathnames of its links in order) or when it leaves a tab for none, else `fwd`.
 */
export function pageChange(from, to, railPaths) {
	const id = from?.route?.id;
	if (!id || id !== to?.route?.id) return { nav: 'section' };

	const a = railPaths.indexOf(from.url.pathname);
	const b = railPaths.indexOf(to.url.pathname);
	const back =
		a !== -1 && b !== -1 && a !== b ? b < a : from.url.searchParams.has('tab') && !to.url.searchParams.has('tab');
	return { nav: 'inner', dir: back ? 'back' : 'fwd' };
}
