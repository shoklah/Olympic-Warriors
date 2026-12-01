<script>
	import { rankedTeams } from '$lib/edition';
	import { fullName } from '$lib/players';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import DisciplineRail from '$lib/components/DisciplineRail.svelte';
	import MedalRank from '$lib/components/MedalRank.svelte';
	import { useT } from '$lib/i18n';

	export let data;

	const t = useT();

	$: year = data.summary.edition.year;
	$: teams = rankedTeams(data.summary);
	$: disciplines = data.summary.disciplines;
</script>

<div class="page">
	<Breadcrumb items={[{ label: String(year), href: `/${year}` }, { label: t('nav.ranking') }]} />
	<h1>{t('ranking.title')}</h1>

	{#if data.editable && teams.length === 0}
		<a class="builder-link" href="/{year}/builder" data-slot="push">{t('builder.link')}</a>
	{/if}
	{#if data.editable && teams.length > 0}
		<a class="builder-link" href="/{year}/announce" data-slot="push">{t('announce.link')}</a>
	{/if}

	<div class="rail" data-rail>
		<DisciplineRail {year} {disciplines} />
	</div>

	{#if teams.length === 0}
		<p class="empty" data-slot="push">{t('ranking.empty')}</p>
	{:else}
		<!-- The only list of teams: the podium and the rosters in one card each. -->
		<div class="list" data-slot="push">
			{#each teams as team, i}
				<a
					class="team-card"
					class:gold={team.ranking === 1}
					class:silver={team.ranking === 2}
					class:bronze={team.ranking === 3}
					data-testid="team-card"
					data-slot="list-enter row{team.ranking === 1 ? ' winner' : ''}"
					style="--i: {i}"
					href="/{year}/teams/{team.id}"
				>
					<MedalRank rank={team.ranking} />
					<span class="text">
						<span class="name">{team.name}</span>
						<!-- One span per player so each name stays a single text node, with real
						     separator spans so copied text keeps the dots. -->
						<!-- A separator leads its name and sits in the list's negative left margin,
						     which the roster clips: one that would start a line is never seen, and none
						     ends a line. -->
						<span class="roster">
							<span class="members">
								{#each team.players as player, i}<span class="member"
										>{#if i > 0}<span class="sep" aria-hidden="true">{' · '}</span>{/if}<span
											>{fullName(player)}</span
										></span
									>{/each}
							</span>
						</span>
					</span>
					{#if team.total_points !== null}
						<span class="num pts" class:zero={team.total_points === 0} data-slot="figure">{team.total_points} {t('team.pts')}</span>
					{/if}
				</a>
			{/each}
		</div>
	{/if}
</div>

<style>
	h1 {
		margin: 0 0 0.8rem;
	}

	/* An organiser's way on, a pill in the controls' label type like the header's login. */
	.builder-link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin: 0 0 0.8rem;
		padding: 0 1.25rem;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		color: var(--muted);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		text-decoration: none;
	}

	.builder-link:hover {
		color: var(--primary);
		border-color: var(--primary);
		text-decoration: none;
	}

	.builder-link:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.rail {
		margin-bottom: 14px;
	}

	/* DESIGN.md's panel: near-opaque over the grid, so the rows read like flat text. */
	.list,
	.empty {
		margin: 0 0 2rem;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}

	.list {
		--row-bleed: 18px;
		padding: 6px var(--row-bleed);
		display: flex;
		flex-direction: column;
	}

	/* Rows inside the panel are split by hairlines, never boxed; the medal is the rank's colour. */
	.team-card {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr) auto;
		align-items: center;
		gap: 14px;
		padding: 14px 0;
		border-bottom: 1px solid var(--line);
		color: var(--text);
		text-decoration: none;
	}

	.team-card:last-child {
		border-bottom: 0;
	}

	.team-card:hover {
		background: var(--row-hover);
		text-decoration: none;
	}

	.team-card:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	.text {
		min-width: 0;
	}

	.name {
		display: block;
		font-weight: 500;
		font-size: 1.15rem;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	.roster {
		display: block;
		margin-top: 2px;
		font-size: 0.75rem;
		color: var(--muted);
		overflow-wrap: anywhere;
		overflow: hidden;
	}

	.members {
		display: flex;
		flex-wrap: wrap;
		margin-left: -1.2em;
	}

	.member:first-child {
		padding-left: 1.2em;
	}

	.sep {
		display: inline-block;
		width: 1.2em;
		text-align: center;
		color: var(--ghost);
	}

	.empty {
		padding: 14px 18px;
		color: var(--muted);
	}

	.pts {
		font-size: 1.2rem;
		line-height: 1;
		text-align: right;
		white-space: nowrap;
		color: var(--ink);
	}

	/* The winner's value is gold and glows; a zero is muted and never does. */
	.team-card.gold .pts {
		color: var(--gold);
		text-shadow: var(--glow-value);
	}

	.team-card .pts.zero {
		color: var(--muted);
		text-shadow: none;
	}

	@media (max-width: 599.98px) {
		.list {
			--row-bleed: 12px;
			padding-block: 4px;
		}

		.empty {
			padding: 14px 12px;
		}

		.team-card {
			grid-template-columns: 34px minmax(0, 1fr) auto;
			gap: 10px;
		}

		.name {
			font-size: 1rem;
		}

		.pts {
			font-size: 0.95rem;
		}
	}
</style>
