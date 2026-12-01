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
		<a class="builder-link quiet-link" href="/{year}/builder">{t('builder.link')}</a>
	{/if}
	{#if data.editable && teams.length > 0}
		<a class="builder-link quiet-link" href="/{year}/announce">{t('announce.link')}</a>
	{/if}

	<div class="rail" data-rail>
		<DisciplineRail {year} {disciplines} />
	</div>

	{#if teams.length === 0}
		<p class="empty">{t('ranking.empty')}</p>
	{/if}

	<!-- The only list of teams: the podium and the rosters in one card each. -->
	<div class="list">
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
					<span class="num pts" data-slot="figure">{team.total_points} {t('team.pts')}</span>
				{/if}
			</a>
		{/each}
	</div>
</div>

<style>
	h1 {
		margin: 0 0 0.8rem;
	}

	.builder-link {
		display: inline-block;
		margin: 0 0 0.8rem;
		padding: 0.5rem 1.25rem;
		border: 1px solid var(--accent);
		border-radius: 999px;
		color: var(--accent);
		font-weight: 600;
	}

	.rail {
		margin-bottom: 14px;
	}

	.list {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin-bottom: 2rem;
	}

	.team-card {
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr) auto;
		align-items: center;
		gap: 12px;
		--medal-size: 1.9rem;
		padding: 10px 12px;
		background: var(--bg-raised);
		border: 1px solid var(--line);
		border-left: 4px solid var(--line-strong);
		border-radius: var(--radius);
		color: var(--text);
		text-decoration: none;
		transition:
			transform 0.2s ease,
			background 0.2s ease;
	}

	.team-card:hover {
		background: var(--line);
		transform: translateY(-2px);
		text-decoration: none;
	}

	.team-card:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	.team-card.gold {
		border-left-color: var(--gold);
	}

	.team-card.silver {
		border-left-color: var(--silver);
	}

	.team-card.bronze {
		border-left-color: var(--bronze);
	}

	.text {
		min-width: 0;
	}

	.name {
		display: block;
		font-weight: 600;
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
		margin: 0 0 2rem;
		color: var(--muted);
	}

	.pts {
		font-size: 1.6rem;
		line-height: 1;
		letter-spacing: 0.06em;
	}
</style>
