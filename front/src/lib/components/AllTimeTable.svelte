<script>
	import MedalRank from '$lib/components/MedalRank.svelte';
	import PlaceList from '$lib/components/PlaceList.svelte';
	import { fullName, listYears } from '$lib/players';
	import { useLocale, useT } from '$lib/i18n';

	/** The discipline's all-time table, as /discipline/<id>/all-time/ returns it:
	    {name, years, players: [{id, first_name, last_name, position, places}]}. */
	export let table;

	const locale = useLocale();
	const t = useT();

	$: players = table?.players ?? [];
	$: years = table?.years ?? [];
</script>

<h2 class="visually-hidden">{t('discipline.tab.allTime')}</h2>

{#if players.length === 0}
	<p class="empty" data-slot="push">{t('discipline.allTime.empty')}</p>
{:else}
	<!-- One panel: over the scene the years line would cross the sun's bands on a phone. -->
	<div class="panel" data-slot="push">
		<p class="years">{t('discipline.allTime.years', { n: years.length, years: listYears(years, locale) })}</p>
		<ol class="list" role="list">
			{#each players as player}
				<li>
					<a
						class="row"
						class:gold={player.position === 1}
						class:silver={player.position === 2}
						class:bronze={player.position === 3}
						href="/players/{player.id}"
						data-testid="all-time-row"
						data-slot="row"
					>
						<MedalRank rank={player.position} />
						<span class="name">{fullName(player)}</span>
						<PlaceList places={player.places} />
					</a>
				</li>
			{/each}
		</ol>
	</div>
{/if}

<style>
	/* DESIGN.md's panel, for the list and for its empty state. */
	.panel,
	.empty {
		margin: 0 0 2rem;
		padding: 6px 18px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}

	/* The years head the list, over a hairline like the rows'. */
	.years {
		margin: 0;
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
	}

	.list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.empty {
		padding: 14px 18px;
		color: var(--muted);
	}

	/* Rows inside the panel are split by hairlines, never boxed. */
	li {
		border-bottom: 1px solid var(--line);
	}

	li:last-child {
		border-bottom: 0;
	}

	.row {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr) auto;
		align-items: center;
		gap: 14px;
		padding: 14px 0;
		color: var(--text);
		text-decoration: none;
	}

	.row:hover {
		background: var(--row-hover);
		text-decoration: none;
	}

	.row:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	.name {
		min-width: 0;
		font-weight: 500;
		font-size: 1.15rem;
		color: var(--ink);
		overflow-wrap: break-word;
	}

	@media (max-width: 599.98px) {
		.panel {
			padding: 4px 12px;
		}

		.empty {
			padding: 14px 12px;
		}

		.row {
			grid-template-columns: 34px minmax(0, 1fr) auto;
			gap: 10px;
		}

		.name {
			font-size: 1rem;
		}
	}
</style>
