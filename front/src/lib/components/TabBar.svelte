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
	// Each icon a line drawing on a 24px grid, stroked like the header's icons.
	$: items = visible
		? [
				// A podium. A team page is reached from the ranking, so it lights that item.
				{
					name: t('nav.ranking'),
					icon: 'M3 21h18M4 21v-9h5M9 21V4h6v17M15 15h5v6',
					url: `/${current}/ranking`,
					also: `/${current}/teams`
				},
				// A stopwatch.
				{
					name: t('nav.disciplines'),
					icon: 'M5 14a7 7 0 1 0 14 0a7 7 0 1 0-14 0M12 14l3-3M10 3h4M12 3v4',
					url: `/${current}/disciplines`
				},
				// Two people. Spans every edition, so it points outside the year segment.
				{
					name: t('nav.players'),
					icon: 'M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M2 21v-1a7 7 0 0 1 14 0v1M16 3.1a4 4 0 0 1 0 7.8M22 21v-1a5 5 0 0 0-4-4.9',
					url: '/players'
				},
				// The profile's « Changer ma photo » camera, its lens as a path.
				...(photosUrl
					? [
							{
								name: t('nav.photos'),
								icon: 'M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM8.8 12.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0',
								url: photosUrl,
								external: true
							}
						]
					: [])
			]
		: [];
</script>

{#if visible}
	<nav class="tabbar" aria-label={t('nav.sections')}>
		{#each items as item}
			<a
				href={item.url}
				target={item.external ? '_blank' : undefined}
				rel={item.external ? 'noopener' : undefined}
				data-slot="tab"
				aria-current={!item.external &&
				[item.url, item.also].some((u) => u && pathname.startsWith(u))
					? 'page'
					: undefined}
			>
				<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon} /></svg>
				<span class="name">{item.name}</span>
			</a>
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
		background: var(--tabbar-fill);
		border-top: 1px solid var(--line-strong);
		box-shadow: var(--glow-tabbar);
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
		text-shadow: var(--glow-current);
	}

	a[aria-current='page'] .icon {
		filter: drop-shadow(var(--glow-current));
	}

	.icon {
		width: 22px;
		height: 22px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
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
