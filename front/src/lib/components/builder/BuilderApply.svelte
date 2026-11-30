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

<style>
	.pill-link {
		display: inline-block;
		margin: 0 0 1rem;
		padding: 0.5rem 1.25rem;
		border: 1px solid var(--accent);
		border-radius: 999px;
		color: var(--accent);
		font-weight: 600;
	}
	.figures {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.5rem;
	}
	.check {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin: 0.75rem 0 0;
		font-weight: 600;
	}
	.unmet {
		margin: 0 0 1rem;
		padding: 0.75rem 1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--bg-raised);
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
	.notice.warning {
		border-color: var(--todo);
		border-left-width: 3px;
	}
	.notice.warning p {
		margin: 0;
	}
	.notice {
		margin: 0 0 1rem;
		padding: 0.75rem 1rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--bg-raised);
	}
	.error,
	.saved {
		margin: 0 0 1rem;
		padding: 0.5rem 0.75rem;
		border-radius: var(--radius);
	}
	.error {
		color: var(--loss);
		border: 1px solid var(--loss);
	}
	.saved {
		color: var(--win);
		border: 1px solid var(--win);
	}
	.submit {
		padding: 0.625rem 1.25rem;
		border-radius: 999px;
		border: 1px solid var(--accent);
		background: var(--accent);
		color: var(--bg);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.submit:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
</style>
