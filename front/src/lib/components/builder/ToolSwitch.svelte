<script>
	import { createEventDispatcher } from 'svelte';

	/** A labelled on/off switch (the builder's toolbars, the account's motion setting): a real checkbox, restyled. */
	export let checked = false;
	/** The field name, so the switch posts in a form (`on` when ticked, absent otherwise). */
	export let name = undefined;
	/** The id of the text describing the switch, read out as its description. */
	export let describedby = undefined;

	const dispatch = createEventDispatcher();
</script>

<label>
	<input type="checkbox" {name} {checked} aria-describedby={describedby} on:change={(e) => dispatch('change', e.currentTarget.checked)} />
	<span class="knob" aria-hidden="true"></span>
	<slot />
</label>

<style>
	label {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
		border-radius: var(--radius);
	}
	label:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	/* A --line-strong track, amber (--primary) when on (also the score sheet's « joué » switch). */
	.knob {
		position: relative;
		flex: none;
		width: 2rem;
		height: 1.125rem;
		border-radius: var(--radius-pill);
		background: var(--line-strong);
		transition: background-color 0.15s;
	}
	.knob::after {
		content: '';
		position: absolute;
		top: 0.125rem;
		left: 0.125rem;
		width: 0.875rem;
		height: 0.875rem;
		border-radius: 50%;
		background: var(--ink);
		transition: transform 0.15s;
	}
	/* Under the pointer the track takes an amber edge, like an outlined control. */
	label:hover .knob {
		box-shadow: 0 0 0 1px var(--primary);
	}
	input:checked + .knob {
		background: var(--primary);
	}
	input:checked + .knob::after {
		transform: translateX(0.875rem);
		background: var(--on-primary);
	}
</style>
