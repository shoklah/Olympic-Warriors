<script>
	import { createEventDispatcher } from 'svelte';
	import { useT } from '$lib/i18n';
	import { fullName } from '$lib/players';

	export let player;
	export let teamCount;
	export let index = -1;
	export let locked = false;
	export let incomplete = false;
	export let notes = [];
	/** The player's confirmed requests the teams do not honour, already worded. */
	export let unmet = [];

	const t = useT();
	const dispatch = createEventDispatcher();
	$: name = fullName(player);
	$: targets = Array.from({ length: teamCount }, (_, i) => i).filter((i) => i !== index);

	let dragging = false;
	// The move menu is hidden on a wide screen with a mouse and widens the row while it has focus; only
	// the menu does that, since focusing a button (the mouse-down of a click) must not move it.
	let menuFocused = false;
	function dragStart(event) {
		dragging = true;
		event.dataTransfer?.setData('text/plain', String(player.id));
		if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
	}
	function change(event) {
		const value = event.currentTarget.value;
		event.currentTarget.value = '';
		if (value === '') return;
		dispatch('move', { id: player.id, to: value === 'tray' ? null : Number(value) });
	}

	function preview(event) {
		dispatch('preview', { id: player.id, opener: event.currentTarget });
	}
</script>

<li class="card" class:locked class:placed={index !== -1} class:dragging draggable="true" on:dragstart={dragStart} on:dragend={() => (dragging = false)}>
	<span class="top">
		<span class="name">{name}</span>
		<!-- Out of ten, so the figure says what it is. -->
		<span class="rating num" title={t('builder.preview.rating')}>
			<span class="visually-hidden">{t('builder.preview.rating')}</span>
			{t('builder.cardRating', { rating: player.rating })}
		</span>
	</span>
	{#if incomplete}<span class="badge">{t('builder.incomplete')}</span>{/if}
	{#each notes as note}<span class="note">{note}</span>{/each}
	{#each unmet as line}<span class="note unmet">{line}</span>{/each}
	<span class="actions" class:menu-focused={menuFocused}>
		{#if targets.length > 0 || index !== -1}
		<select aria-label={t('builder.move', { name })} on:change={change} on:focus={() => (menuFocused = true)} on:blur={() => (menuFocused = false)}>
			<option value="">{t('builder.moveTo')}</option>
			{#each targets as i}<option value={i}>{t('builder.team', { n: i + 1 })}</option>{/each}
			{#if index !== -1}<option value="tray">{t('builder.moveToTray')}</option>{/if}
		</select>
		{/if}
		<button type="button" class="icon-button" aria-label={t('builder.preview', { name })} on:click={preview}>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle cx="12" cy="7.5" r="0.6" /></svg>
		</button>
		{#if index !== -1}
			<button
				type="button"
				class="icon-button"
				aria-pressed={locked}
				aria-label={t(locked ? 'builder.unlock' : 'builder.lock', { name })}
				on:click={() => dispatch('lock', { id: player.id })}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" /></svg>
			</button>
		{/if}
	</span>
</li>

<style>
	.card {
		display: grid;
		gap: 0.375rem;
		padding: 0.625rem 0.75rem;
		list-style: none;
		background: var(--bg-raised);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		cursor: grab;
	}
	.card:active {
		cursor: grabbing;
	}
	.card.dragging {
		opacity: 0.45;
	}
	.card.locked {
		border-color: var(--accent);
	}
	.top {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.name {
		font-weight: 600;
		color: var(--ink);
	}
	.rating {
		flex: none;
		color: var(--muted);
	}
	.badge,
	.note {
		font-size: 0.8125rem;
		color: var(--muted);
	}
	.badge {
		color: var(--loss);
	}
	.note.unmet {
		color: var(--todo);
		font-weight: 600;
	}
	.actions {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	select {
		flex: 1;
		min-width: 0;
		padding: 0.375rem 0.5rem;
		background: var(--bg-sunken);
		color: var(--ink);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		font: inherit;
	}
	.icon-button {
		display: inline-grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border-radius: 999px;
		border: 1px solid var(--line-strong);
		background: transparent;
		color: var(--muted);
		cursor: pointer;
	}
	.icon-button[aria-pressed='true'] {
		color: var(--accent);
		border-color: var(--accent);
	}
	.icon-button svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/* With a mouse the card is dragged to its team, so the menu steps aside; it stays for touch and
	   small screens, where dragging is hard, and for the keyboard: out of sight, but it comes back
	   as soon as it has focus. */
	@media (hover: hover) and (pointer: fine) and (min-width: 900px) {
		.card {
			position: relative;
		}
		/* The eye (and the lock, on a placed card) sit beside the name, in a column of their
		   own: the row is as tall as they are, so they never hang below a one-line card, and
		   the notes run under them on the card's whole width, never beneath them. They are
		   smaller than on touch, where the row is theirs. */
		.card {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: start;
		}
		.top {
			grid-column: 1;
			grid-row: 1;
			align-self: center;
		}
		.actions {
			grid-column: 2;
			grid-row: 1;
			gap: 0.375rem;
		}
		.badge,
		.note {
			grid-column: 1 / -1;
		}
		.icon-button {
			width: 1.75rem;
			height: 1.75rem;
		}
		.icon-button svg {
			width: 1rem;
			height: 1rem;
		}
		/* The move menu comes back over the name while it has focus, beside the buttons. */
		select:focus {
			position: absolute;
			top: 0.5rem;
			left: 0.75rem;
			right: 3rem;
			width: auto;
			z-index: 1;
		}
		.card.placed select:focus {
			right: 5.125rem;
		}
		select:not(:focus) {
			position: absolute;
			width: 1px;
			height: 1px;
			margin: -1px;
			padding: 0;
			border: 0;
			overflow: hidden;
			clip: rect(0 0 0 0);
		}
	}
</style>
