<script>
	import { useT } from '$lib/i18n';

	/**
	 * Year of the edition the tabs point at; nothing renders without one.
	 * @type {number | string | null}
	 */
	export let year = null;
	/** Current pathname, used to mark the active section. */
	export let pathname = '';
	/** External album of the edition, when it has one. */
	export let photosUrl = null;

	const t = useT();

	$: current = Number(year);
	$: visible = year !== null && year !== undefined && !Number.isNaN(current);
	$: items = visible
		? [
				// A team page is reached from the ranking, so it lights that item.
				{ name: t('nav.ranking'), url: `/${current}/ranking`, also: `/${current}/teams` },
				{ name: t('nav.disciplines'), url: `/${current}/disciplines` },
				// Spans every edition, so it points outside the year segment.
				{ name: t('nav.players'), url: '/players' },
				...(photosUrl ? [{ name: t('nav.photos'), url: photosUrl, external: true }] : [])
			]
		: [];
</script>

{#if visible}
	<nav class="tabbar" aria-label={t('nav.sections')}>
		{#each items as item}
			{#if item.external}
				<a href={item.url} target="_blank" rel="noopener" data-slot="tab">
					<span class="icon" aria-hidden="true"></span>
					<span class="name">{item.name}</span>
				</a>
			{:else}
				<a
					href={item.url}
					data-slot="tab"
					aria-current={[item.url, item.also].some((u) => u && pathname.startsWith(u))
						? 'page'
						: undefined}
				>
					<span class="icon" aria-hidden="true"></span>
					<span class="name">{item.name}</span>
				</a>
			{/if}
		{/each}
	</nav>
{/if}

<style>
	.tabbar {
		position: fixed;
		z-index: 20;
		bottom: 0;
		left: 0;
		right: 0;
		height: var(--tabbar);
		display: flex;
		align-items: center;
		/* DESIGN.md's tab bar: a touch more opaque than a panel, an amber hairline and an upward glow. */
		background: rgba(7, 4, 10, 0.92);
		border-top: 1px solid var(--line-strong);
		box-shadow: 0 -6px 20px rgba(255, 123, 28, 0.15);
	}

	a {
		flex: 1;
		/* Four Orbitron names share 375px: no item may push the bar wider than the screen. */
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		height: 100%;
		color: var(--muted);
		text-decoration: none;
	}

	a:hover {
		color: var(--primary);
		text-decoration: none;
	}

	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	/* The current item gold, glowing like the header's current tab. */
	a[aria-current='page'] {
		color: var(--gold);
		text-shadow: 0 0 10px rgba(255, 180, 60, 0.7);
	}

	a[aria-current='page'] .icon {
		box-shadow: 0 0 10px rgba(255, 180, 60, 0.7);
	}

	.icon {
		width: 18px;
		height: 18px;
		border: 2px solid currentColor;
		border-radius: 3px;
	}

	.name {
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.55rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		line-height: 1;
	}

	@media (min-width: 1000px) {
		.tabbar {
			display: none;
		}
	}
</style>
