<script>
	import Avatar from '$lib/components/Avatar.svelte';
	import MedalRank from '$lib/components/MedalRank.svelte';
	import Showcase from '$lib/components/Showcase.svelte';
	import { formatAverage, fullName, showcaseLabel, shownPlaces, spokenPlaces } from '$lib/players';
	import { useLocale, useT } from '$lib/i18n';

	export let data;

	const locale = useLocale();
	const t = useT();

	// Past these rows the list is below the fold: they appear without the entrance.
	const ENTER_ROWS = 12;

	$: ranked = data.players.filter((player) => player.position !== null);
	$: waiting = data.players.filter((player) => player.position === null);

	// The row is one link: the showcase's medallions are aria-hidden, so their names join
	// this sentence (nothing for a player without a badge).
	const spoken = (player) => {
		const average = t('players.averageSpoken', { value: formatAverage(player.average_rank, locale) });
		return [spokenPlaces(player.places, locale), average, showcaseLabel(player.showcase, locale)]
			.filter(Boolean)
			.join(', ');
	};
</script>

<div class="page">
	<h1>{t('players.title')}</h1>
	<p class="subtitle">{t('players.subtitle')}</p>

	{#if ranked.length > 0}
		<ol class="list" role="list">
			{#each ranked as player, i}
				{@const { shown, more } = shownPlaces(player.places)}
				<li>
					<a
						class="row ranked"
						class:has-show={player.showcase?.length}
						class:gold={player.position === 1}
						class:silver={player.position === 2}
						class:bronze={player.position === 3}
						href="/players/{player.id}"
						data-testid="player-row"
						data-slot="{i < ENTER_ROWS ? 'list-enter ' : ''}row{player.position === 1 ? ' winner' : ''}"
						style={i < ENTER_ROWS ? `--i: ${i}` : undefined}
					>
						<span class="position"><MedalRank rank={player.position} /></span>
						<span class="avatar-cell"><Avatar photo={player.photo ?? null} name={player} size="2rem" lazy /></span>
						<span class="name">{fullName(player)}</span>
						{#if player.showcase?.length}
							<span class="show"><Showcase badges={player.showcase} tips large /></span>
						{/if}
						<span class="places" aria-hidden="true" data-testid="places">
							{#each shown as place}
								<span
									class="num place"
									class:gold={place.rank === 1}
									class:silver={place.rank === 2}
									class:bronze={place.rank === 3}>{place.rank}</span
								>{' '}
							{/each}
							{#if more > 0}
								<span class="num more">{t('players.more', { n: more })}</span>
							{/if}
						</span>
						<span class="visually-hidden">{spoken(player)}</span>
						<span class="average" data-testid="average" aria-hidden="true">
							<span class="num value" data-slot={i < ENTER_ROWS ? 'figure' : undefined}>{formatAverage(player.average_rank, locale)}</span>
							<span class="label long">{t('players.averageRank')}</span>
							<span class="label short">{t('players.averageRankShort')}</span>
						</span>
					</a>
				</li>
			{/each}
		</ol>
	{/if}

	{#if waiting.length > 0}
		<h2>{t('players.notRanked')}</h2>
		<ul class="list" role="list">
			{#each waiting as player}
				{@const showcase = showcaseLabel(player.showcase, locale)}
				<li>
					<a class="row waiting" href="/players/{player.id}" data-testid="unranked-row" data-slot="row">
						<Avatar photo={player.photo ?? null} name={player} size="2rem" lazy />
						<span class="head">
							<span class="name">{fullName(player)}</span>
							<Showcase badges={player.showcase ?? []} />
						</span>
						<span class="detail"
							>{t('players.editions', { n: player.played })}{#if showcase}<span class="visually-hidden"
									>, {showcase}</span
								>{/if}</span
						>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	h1 {
		margin: 1.4rem 0 0.2rem;
	}

	.subtitle {
		margin: 0 0 1rem;
		color: var(--muted);
	}

	h2 {
		margin: 1.6rem 0 0.6rem;
	}

	/* DESIGN.md's panel: one per list, near-opaque over the grid, its rows split by hairlines. */
	.list {
		display: flex;
		flex-direction: column;
		margin: 0 0 2rem;
		padding: 6px 18px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
		list-style: none;
	}

	.list li + li {
		border-top: 1px solid var(--line);
	}

	.row {
		display: grid;
		grid-template-columns: 44px auto minmax(0, 1fr) auto;
		align-items: center;
		gap: 12px;
		--medal-size: 1.9rem;
		padding: 14px 0;
		color: var(--text);
		text-decoration: none;
	}

	/* The ranked row names its cells: the name, the showcase (when there is one) and the
	   places stack in the middle column on a phone, and from 800px the showcase takes a column
	   of its own across the name and places lines, at a larger size (five of them need the room). */
	.row.ranked {
		grid-template-areas:
			'pos avatar name avg'
			'pos avatar places avg';
		row-gap: 2px;
	}

	.row.ranked.has-show {
		grid-template-areas:
			'pos avatar name avg'
			'pos avatar show avg'
			'pos avatar places avg';
		row-gap: 3px;
	}

	.position {
		grid-area: pos;
	}

	.avatar-cell {
		grid-area: avatar;
		display: flex;
	}

	.row.ranked .name {
		grid-area: name;
	}

	.show {
		grid-area: show;
		min-width: 0;
	}

	.row.ranked .places {
		grid-area: places;
	}

	.row.ranked .average {
		grid-area: avg;
	}

	@media (min-width: 800px) {
		.row.ranked.has-show {
			grid-template-columns: 44px auto minmax(0, 1fr) auto auto;
			grid-template-areas:
				'pos avatar name show avg'
				'pos avatar places show avg';
			row-gap: 2px;
		}

		.show {
			align-self: center;
			margin-inline-end: 1.5rem;
		}
	}

	.row.waiting {
		grid-template-columns: auto minmax(0, 1fr) auto;
	}

	/* On a phone the position hugs the avatar, set against its column's right edge: the 36px
	   MedalRank's fit is sized for, so a rank up to three digits stays inside the row (which
	   has no side padding of its own inside the panel). */
	@media (max-width: 599.98px) {
		.list {
			padding: 4px 12px;
		}

		.row {
			grid-template-columns: 36px auto minmax(0, 1fr) auto;
			column-gap: 10px;
		}

		.position {
			justify-self: end;
		}
	}

	/* Lifted above the rows below, whose badges are positioned: a showcase tooltip hangs
	   over them. The theme's row slot fades the hover in and nudges a pressed row. */
	.row:hover {
		position: relative;
		z-index: 1;
		background: var(--row-hover);
		text-decoration: none;
	}

	.row:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	/* Names in Jost, in their own case (DESIGN.md's typography). */
	.name {
		min-width: 0;
		font-weight: 500;
		font-size: 1.15rem;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	@media (max-width: 599.98px) {
		.name {
			font-size: 1rem;
		}
	}

	/* The name, then the showcase on its own line below 600px. From 600px the showcase stays
	   inline after the name, a long name wrapping beside it, and its pip row hangs below the
	   line (`--showcase-hang`), so the rings centre on the name and the row keeps its height. */
	.head {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 3px;
		min-width: 0;
	}

	@media (min-width: 600px) {
		.head {
			flex-direction: row;
			align-items: center;
			gap: 10px;
			--showcase-hang: 1;
		}
	}

	.detail {
		font-size: 0.75rem;
		color: var(--muted);
	}

	.row.waiting .detail {
		white-space: nowrap;
	}

	.places {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 2px 8px;
		margin-top: 2px;
	}

	.place {
		font-size: 1.15rem;
		line-height: 1.1;
		letter-spacing: 0.04em;
		color: var(--muted);
	}

	.place.gold {
		color: var(--gold);
	}

	.place.silver {
		color: var(--silver);
	}

	.place.bronze {
		color: var(--bronze);
	}

	.more {
		font-size: 0.95rem;
		line-height: 1.3;
		color: var(--muted);
	}

	.average {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 2px;
	}

	.average .value {
		font-size: 1.6rem;
		line-height: 1;
		letter-spacing: 0.06em;
		color: var(--ink);
	}

	/* The leader's figure is gold and glows, as a result list's winner value. */
	.row.gold .average .value {
		color: var(--gold);
		text-shadow: var(--glow-value);
	}

	.average .label {
		text-align: right;
		white-space: nowrap;
	}

	.average .short {
		display: none;
	}

	@media (max-width: 479.98px) {
		.average .long {
			display: none;
		}

		.average .short {
			display: block;
		}
	}
</style>
