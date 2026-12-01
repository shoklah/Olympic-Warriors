<script>
	import { createEventDispatcher } from 'svelte';
	import { useT } from '$lib/i18n';

	export let teamCount;
	export let placedCount;
	export let unplacedCount;
	export let registrationOpen;
	export let unmet = [];
	export let nameOf;
	export let busy = false;
	export let error = '';
	export let done = null;
	export let saveBlocked = false;
	export let year = null;

	const t = useT();
	const dispatch = createEventDispatcher();
	let confirmedOpen = false;
	$: blocked = busy || saveBlocked || done !== null || teamCount === 0 || unplacedCount > 0 || (registrationOpen && !confirmedOpen);
</script>

<!-- One panel over the scene, its parts split by space and hairlines (DESIGN.md: every form). -->
<div class="panel">
{#if done}
	<p class="saved" role="status">{t('builder.apply.done')}</p>
	{#if year}<a class="pill-link quiet-link" href="/{year}/announce">{t('announce.link')}</a>{/if}
	{#if done.unscheduled.length > 0}
		<p>{t('builder.apply.unscheduled')}</p>
		<ul>{#each done.unscheduled as discipline}<li>{discipline.name}</li>{/each}</ul>
	{/if}
{:else}
	<!-- Two figures, two items. -->
	<p class="figures num">
		<span>{t('builder.apply.teams', { n: teamCount })}</span>
		<span>{t('builder.apply.placed', { n: placedCount })}</span>
	</p>
	{#if unplacedCount > 0}<p class="error">{t('builder.apply.unplaced', { n: unplacedCount })}</p>{/if}
	{#if unmet.length > 0}
		<section class="unmet" aria-labelledby="apply-unmet">
			<h3 id="apply-unmet">{t('builder.unmetCount', { n: unmet.length })}</h3>
			<ul>
				{#each unmet as u}
					<li>{t(`builder.unmet.${u.kind}`, { player: nameOf(u.player), target: nameOf(u.target) })}{u.mutual ? t('builder.unmet.mutual') : ''}</li>
				{/each}
			</ul>
		</section>
	{/if}
	<p class="notice">{t('builder.apply.public')}</p>
	{#if registrationOpen}
		<!-- The warning and the tick that answers it are one block, apart from the plain note above. -->
		<div class="notice warning">
			<p>{t('builder.apply.open')}</p>
			<label class="check"><input type="checkbox" bind:checked={confirmedOpen} /> {t('builder.apply.confirmOpen')}</label>
		</div>
	{/if}
	{#if error}<p class="error" role="alert">{t(error)}</p>{/if}
	<button type="button" class="submit" disabled={blocked} on:click={() => dispatch('apply')}>{t('builder.apply.button')}</button>
{/if}
</div>

<style>
	.panel {
		display: grid;
		justify-items: start;
		gap: 1rem;
		padding: 18px 24px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}
	.panel > * {
		margin: 0;
	}
	/* Outlined, in DESIGN.md's label type: amber on hover. */
	.pill-link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 1.25rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		color: var(--text);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.pill-link:hover {
		color: var(--primary);
		border-color: var(--primary);
		text-decoration: none;
	}
	.pill-link:focus-visible,
	.submit:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.figures {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.5rem;
		color: var(--ink);
	}
	.check {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin: 0.75rem 0 0;
		font-weight: 600;
	}
	.check input {
		accent-color: var(--primary);
	}
	/* A part of the panel under a hairline, not a box inside it. */
	.unmet {
		justify-self: stretch;
		padding-top: 0.75rem;
		border-top: 1px solid var(--line);
	}
	.unmet h3 {
		margin: 0 0 0.5rem;
		font-family: inherit;
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: 0;
		text-transform: none;
		color: var(--todo);
	}
	.unmet ul {
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
		color: var(--muted);
	}
	.unmet li {
		padding: 0.375rem 0;
		border-top: 1px solid var(--line);
	}
	.notice {
		color: var(--text);
	}
	/* The warning and its tick, the errors and the confirmation: parts of the panel marked by a
	   coloured rule on their leading edge, like the requests' kinds, never boxes inside it. */
	.notice.warning,
	.error,
	.saved {
		justify-self: stretch;
		padding: 0.25rem 0 0.25rem 0.75rem;
		border-left: 3px solid var(--todo);
	}
	.notice.warning p {
		margin: 0;
	}
	.error {
		color: var(--loss);
		border-left-color: var(--loss);
	}
	.saved {
		color: var(--win);
		border-left-color: var(--win);
	}
	/* The filled amber control, in DESIGN.md's label type, dimmed on hover. */
	.submit {
		min-height: 44px;
		padding: 0 1.5rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--primary);
		background: var(--primary);
		color: var(--on-primary);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.submit:hover:not(:disabled) {
		opacity: 0.8;
	}
	.submit:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
</style>
