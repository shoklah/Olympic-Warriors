<script>
	import { createEventDispatcher } from 'svelte';
	import { useLocale, useT } from '$lib/i18n';
	import { formatAverage, fullName } from '$lib/players';
	import PlayerCard from './PlayerCard.svelte';
	import HistoryButtons from './HistoryButtons.svelte';
	import ToolSwitch from './ToolSwitch.svelte';

	export let players;
	export let teams;
	export let unplaced;
	export let result;
	export let skills;
	export let perTeam;
	export let locked;
	export let incomplete;
	export let notesFor;
	export let tooFew = false;
	export let showRequests = true;
	export let canUndo = false;
	export let canRedo = false;

	const t = useT();
	const locale = useLocale();
	const dispatch = createEventDispatcher();
	$: byId = new Map(players.map((p) => [p.id, p]));
	$: proposed = teams.length > 0;
	$: count = proposed ? teams.length : Math.ceil(players.length / perTeam);
	$: unmet = result?.unmet ?? [];
	let unmetOpen = false;
	/** Each player's unmet requests, worded for their card (a mutual one on both cards). */
	$: unmetBy = unmet.reduce((map, u) => {
		const add = (id, other) => map.set(id, [...(map.get(id) ?? []), t(`builder.card.unmet.${u.kind}`, { target: nameOf(other) })]);
		add(u.player, u.target);
		if (u.mutual) add(u.target, u.player);
		return map;
	}, new Map());
	$: if (unmet.length === 0) unmetOpen = false;
	const skillName = (s) => (locale === 'en' ? s.name_en : s.name_fr);
	/** The name without its bracketed explanation, to fit beside a bar: the player sheet's words, not the code. */
	const shortSkill = (s) => skillName(s).replace(/\s*\(.*\)\s*$/, '');

	// The column a card is being dragged over: 'tray' or the team's index.
	let over = null;
	function dragOver(event, key) {
		event.preventDefault();
		over = key;
	}
	function dragLeave(event) {
		if (!event.currentTarget.contains(event.relatedTarget)) over = null;
	}
	function drop(event, to) {
		event.preventDefault();
		over = null;
		const id = Number(event.dataTransfer?.getData('text/plain'));
		if (byId.has(id)) dispatch('move', { id, to });
	}
	function setPerTeam(event) {
		const value = Number(event.currentTarget.value);
		if (Number.isInteger(value) && value >= 2 && value <= 20) dispatch('perTeam', value);
		else event.currentTarget.value = perTeam; // the field shows what the page holds
	}
	const nameOf = (id) => (byId.has(id) ? fullName(byId.get(id)) : '');
</script>

<div class="toolbar">
	<div class="field">
		<label for="per-team">{t('builder.perTeam')}</label>
		<div class="size">
			<input
				id="per-team"
				type="number"
				min="2"
				max="20"
				step="1"
				value={perTeam}
				disabled={proposed}
				title={proposed ? t('builder.perTeamLocked') : undefined}
				aria-describedby={proposed ? 'per-team-hint' : undefined}
				on:change={setPerTeam}
			/>
			<span class="count num">{t('builder.counts', { n: count })}</span>
		</div>
		{#if proposed}<p class="visually-hidden" id="per-team-hint">{t('builder.perTeamLocked')}</p>{/if}
	</div>
	<span class="sep" aria-hidden="true"></span>
	<div class="actions">
		<HistoryButtons {canUndo} {canRedo} on:undo on:redo />
		{#if !proposed}
			<button type="button" class="submit" disabled={players.length === 0} on:click={() => dispatch('propose')}>{t('builder.propose')}</button>
		{:else}
			<button type="button" class="submit" on:click={() => dispatch('reroll')}>{t('builder.reroll')}</button>
			{#if unplaced.length > 0}
				<button type="button" class="pill" on:click={() => dispatch('placeNew')}>{t('builder.placeNew')}</button>
			{/if}
			<button type="button" class="danger" on:click={() => dispatch('reset')}>{t('builder.reset')}</button>
		{/if}
	</div>
	<span class="sep last" aria-hidden="true"></span>
	<ToolSwitch checked={showRequests} on:change={(e) => dispatch('showRequests', e.detail)}>{t('builder.showRequests')}</ToolSwitch>
</div>
{#if tooFew}<div class="status"><p class="notice error" role="alert">{t('builder.tooFew')}</p></div>{/if}

{#if proposed}
	<section class="status" class:met={unmet.length === 0} aria-labelledby="unmet-title">
		<h3 id="unmet-title" class="visually-hidden">{t('builder.unmet')}</h3>
		{#if unmet.length === 0}
			<p class="notice good"><span class="chip good">
				<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
				{t('builder.unmetNone')}
			</span></p>
		{:else}
			<div class="notice warn">
				<button type="button" class="head" aria-expanded={unmetOpen} aria-controls="unmet-list" on:click={() => (unmetOpen = !unmetOpen)}>
					<span class="chip warn">
						<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>
						{t('builder.unmetCount', { n: unmet.length })}
					</span>
					<span class="toggle">{unmetOpen ? t('builder.unmetHide') : t('builder.unmetShow')}
						<svg class="chev" class:open={unmetOpen} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
					</span>
				</button>
				<ul id="unmet-list" hidden={!unmetOpen}>
					{#each unmet as u}
						<li>
							{t(`builder.unmet.${u.kind}`, { player: nameOf(u.player), target: nameOf(u.target) })}{u.mutual ? t('builder.unmet.mutual') : ''}
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	</section>
{/if}

{#if unplaced.length > 0}
	<div class="trayrow">
		<section
			class="column tray"
			class:over={over === 'tray'}
			aria-label={t('builder.tray')}
			on:dragover={(e) => dragOver(e, 'tray')}
			on:dragleave={dragLeave}
			on:drop={(e) => drop(e, null)}
		>
			<h3>{t('builder.tray')}</h3>
			<ul>
				{#each unplaced as id (id)}
					<PlayerCard player={byId.get(id)} teamCount={teams.length} incomplete={incomplete.has(id)} notes={showRequests ? notesFor(byId.get(id)) : []} on:move on:preview />
				{/each}
			</ul>
		</section>
	</div>
{/if}
<div class="board">
	{#each teams as team, i}
		<section
			class="column"
			class:over={over === i}
			aria-label={t('builder.team', { n: i + 1 })}
			on:dragover={(e) => dragOver(e, i)}
			on:dragleave={dragLeave}
			on:drop={(e) => drop(e, i)}
		>
			<h3>{t('builder.team', { n: i + 1 })}</h3>
			<p class="stats">
				<span>{t('builder.size', { n: team.players.length })}</span>
				{#if result?.teams[i]}<span class="num">{t('builder.average', { rating: formatAverage(result.teams[i].rating, locale) })}</span>{/if}
			</p>
			{#if result?.teams[i]}
				<ul class="bars" aria-hidden="true">
					{#each skills as s}
						<li title="{skillName(s)} {formatAverage(result.teams[i].skills[s.identifier], locale)}">
							<span class="tag">{shortSkill(s)}</span>
							<span class="track"><span class="fill" style="width: {result.teams[i].skills[s.identifier] * 10}%"></span></span>
						</li>
					{/each}
				</ul>
			{/if}
			<ul>
				{#each team.players as id (id)}
					<PlayerCard
						player={byId.get(id)}
						teamCount={teams.length}
						index={i}
						locked={locked.includes(id)}
						incomplete={incomplete.has(id)}
						notes={showRequests ? notesFor(byId.get(id)) : []}
						unmet={showRequests ? (unmetBy.get(id) ?? []) : []}
						on:move
						on:lock
						on:preview
					/>
				{/each}
			</ul>
		</section>
	{/each}
</div>

<style>
	/* The toolbar, the status card and every drop area are panels over the scene (DESIGN.md). */
	.toolbar,
	.status,
	.column {
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}
	.toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1.25rem;
		margin-bottom: 0.75rem;
		padding: 0.75rem 1rem;
	}
	.sep {
		align-self: stretch;
		width: 1px;
		background: var(--line);
	}
	.field {
		display: grid;
		gap: 0.25rem;
	}
	.field label {
		color: var(--muted);
		font-weight: 600;
	}
	.size {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	/* A field on its panel: a --line-strong edge, amber once focused, inside the cream ring. */
	input[type='number'] {
		width: 5rem;
		padding: 0.5rem 0.625rem;
		background: var(--bg-sunken);
		color: var(--ink);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		font: inherit;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	input[type='number']:focus-visible {
		border-color: var(--primary);
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}
	input:disabled {
		opacity: 0.5;
	}
	.count {
		margin: 0;
		color: var(--muted);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.submit:focus-visible,
	.pill:focus-visible,
	.danger:focus-visible,
	.head:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	/* Controls in DESIGN.md's label type: the outlined pill turns amber on hover, the filled
	   amber button dims. */
	.submit,
	.pill,
	.danger {
		min-height: 2.25rem;
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.75rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.submit,
	.pill {
		padding: 0.375rem 1.125rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--line-strong);
		background: transparent;
		color: var(--text);
	}
	.submit {
		border-color: var(--primary);
		background: var(--primary);
		color: var(--on-primary);
	}
	.submit:hover:not(:disabled) {
		opacity: 0.8;
	}
	.pill:hover:not(:disabled) {
		color: var(--primary);
		border-color: var(--primary);
	}
	.submit:disabled,
	.pill:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
	/* The risky one reads as such: no fill, the loss colour (a loss never turns amber). */
	.danger {
		padding: 0 0.5rem;
		border: 0;
		background: none;
		color: var(--loss);
		border-radius: var(--radius);
	}
	.danger:hover {
		text-decoration: underline;
	}
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	.status {
		margin: 0 0 1rem;
		padding: 0.5rem 1rem;
	}
	.head {
		display: flex;
		width: 100%;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.25rem 0;
		background: none;
		border: 0;
		color: var(--muted);
		font: inherit;
		cursor: pointer;
		border-radius: var(--radius);
	}
	.head:hover .toggle {
		color: var(--primary);
	}
	.toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-size: 0.875rem;
	}
	.chev {
		transition: transform 0.15s;
	}
	.chev.open {
		transform: rotate(180deg);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
	}
	.chip.good {
		color: var(--win);
	}
	.chip.warn {
		color: var(--todo);
	}
	.status ul {
		margin: 0.5rem 0 0.25rem;
		padding-left: 1.25rem;
		display: grid;
		gap: 0.25rem;
		font-size: 0.875rem;
	}
	.status ul[hidden] {
		display: none;
	}
	/* A status notice, as in BuilderApply: a coloured rule on its leading edge inside the panel,
	   never a box of its own. */
	.notice {
		margin: 0;
		padding: 0.25rem 0 0.25rem 0.75rem;
		border-left: 3px solid var(--todo);
	}
	.notice.good {
		border-left-color: var(--win);
	}
	.error {
		color: var(--loss);
		border-left-color: var(--loss);
	}
	.trayrow {
		margin-bottom: 1rem;
	}
	.tray ul {
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		align-items: start;
		column-gap: 1rem;
	}
	.board {
		display: grid;
		/* Wide enough for a full name beside the rating and the buttons: four columns at 1440, not five. */
		grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr));
		gap: 1rem;
		align-items: stretch;
	}
	/* One level of panel: the players are hairline rows of their team's panel, not cards in it. */
	.column {
		display: grid;
		/* A stretched card keeps its rows where they are: the spare height ends up at the bottom,
		   so every card's title, stats and bars line up with its neighbours'. */
		align-content: start;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
	}
	/* The drop target under a dragged card: an amber edge, no glow (no row glow while working). */
	.column.over {
		border-color: var(--primary);
	}
	.column h3 {
		margin: 0;
		font-size: 1.125rem;
	}
	.column ul {
		display: grid;
		margin: 0;
		padding: 0;
	}
	/* A drop area waiting for players: dashed, until a card comes over it. */
	.tray {
		border-style: dashed;
	}
	.stats {
		display: flex;
		justify-content: space-between;
		margin: 0;
		color: var(--muted);
		font-size: 0.875rem;
	}
	.column ul.bars {
		gap: 0.25rem;
		margin-bottom: 0.25rem;
	}
	.bars li {
		display: grid;
		grid-template-columns: minmax(0, 9.5rem) minmax(3rem, 1fr);
		gap: 0.5rem;
		align-items: center;
		list-style: none;
	}
	.tag {
		font-size: 0.75rem;
		color: var(--muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	/* DESIGN.md's chart colours: a --bg-sunken track with a --line edge, an amber fill, no glow. */
	.track {
		display: block;
		height: 0.375rem;
		background: var(--bg-sunken);
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		overflow: hidden;
	}
	.fill {
		display: block;
		height: 100%;
		background: var(--primary);
	}
	/* Side by side, every card the same size (the tallest row sets the height); one column on a
	   phone keeps each card as tall as its content. */
	@media (min-width: 600px) {
		.board {
			grid-auto-rows: 1fr;
		}
	}
	/* Between a phone and a wide screen the switch wraps under the other clusters: its hairline
	   would then stand at the end of the first line, dividing nothing. */
	@media (min-width: 600px) and (max-width: 899px) {
		.sep.last {
			display: none;
		}
	}
	/* On a phone the clusters stack, split by horizontal hairlines, and the actions fall on one grid:
	   the history icons, then the main button filling the row, then the rest each on a line of their own. */
	@media (max-width: 599px) {
		.toolbar {
			flex-direction: column;
			align-items: stretch;
		}
		.sep {
			align-self: auto;
			width: auto;
			height: 1px;
		}
		.actions {
			display: grid;
			grid-template-columns: auto auto 1fr;
			gap: 0.5rem;
		}
		.actions > .submit {
			grid-column: 3;
		}
		.actions > .pill,
		.actions > .danger {
			grid-column: 1 / -1;
			text-align: center;
		}
	}
</style>
