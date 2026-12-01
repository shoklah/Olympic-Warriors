<script>
	import Header from '$lib/components/Header.svelte';
	import Scene from '$lib/components/Scene.svelte';
	import TabBar from '$lib/components/TabBar.svelte';
	import './styles.css';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/stores';
	import { setContext } from 'svelte';
	import { I18N } from '$lib/i18n';
	import { pageChange } from '$lib/navigation';
	import { ORGANISER } from '$lib/session';

	export let data;

	// The language is decided on the server per request; switching it is a full
	// page load (plain form POST + redirect), so init-time context is enough.
	setContext(I18N, data.locale);
	setContext(ORGANISER, data.organiser);

	// The hub, the login, claim, account and registration pages and the dev catalog carry no section, so they get no bottom tab bar.
	const NO_TAB_BAR = new Set(['/', '/[year=year]', '/login', '/claim/[uid]/[token]', '/account', '/forgot', '/reset/[uid]/[token]', '/register', '/[year=year]/builder', '/[year=year]/announce', '/catalog']);

	// The hub draws the scene large as its hero; an error page there, as any other page, the standard one.
	const HUB = new Set(['/', '/[year=year]']);

	// An unmatched 404 has no route id: no section to show, so no tab bar either.
	$: showTabBar = $page.route.id !== null && !NO_TAB_BAR.has($page.route.id);
	// On an error page the year in the URL may be one with no edition, so fall back to the latest.
	$: variant = !$page.error && HUB.has($page.route.id) ? 'large' : 'standard';
	$: year = ($page.error ? null : $page.params.year) ?? $page.data.latestYear;
	$: photosUrl =
		($page.data.editions ?? []).find((e) => e.year === Number(year))?.photos_url ?? null;

	// The page change of DESIGN.md: none at all (not even the browser's cross-fade) with motion
	// off or reduced, or towards the page already shown; else `data-nav` (and `data-dir` inside a
	// section) tell the theme which one. `latest` keeps an older transition, skipped by a newer
	// one, from clearing the newer one's marks.
	let latest = null;
	onNavigate((navigation) => {
		const root = document.documentElement;
		if (
			!document.startViewTransition ||
			root.dataset.motion === 'off' ||
			window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
			navigation.from?.url.href === navigation.to?.url.href
		)
			return;

		const rail = [...document.querySelectorAll('[data-rail] a')].map((a) => new URL(a.href).pathname);
		const { nav, dir } = pageChange(navigation.from, navigation.to, rail);
		root.dataset.nav = nav;
		if (dir) root.dataset.dir = dir;
		else delete root.dataset.dir;

		return new Promise((resolve) => {
			const transition = document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
			latest = transition;
			// An aborted navigation rejects `finished`: the marks go all the same, the rejection is dropped.
			transition.finished
				.finally(() => {
					if (latest !== transition) return;
					delete root.dataset.nav;
					delete root.dataset.dir;
				})
				.catch(() => {});
		});
	});
</script>

<div class="app" class:has-tabbar={showTabBar}>
	<Scene {variant} />

	<!-- `me` as a prop, not a context: the pill's photo and name follow invalidateAll(). -->
	<Header me={data.me} />

	<main>
		<slot />
	</main>

	{#if showTabBar}
		<TabBar {year} pathname={$page.url.pathname} {photosUrl} />
	{/if}
</div>

<style>
	.app {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
	}

	main {
		flex: 1;
		display: flex;
		flex-direction: column;
		width: 100%;
		margin: 0;
	}
</style>
