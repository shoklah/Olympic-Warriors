<script>
	import { createEventDispatcher } from 'svelte';

	/** The steps, in order: `[{ n, label }]`. */
	export let steps;
	/** The step on screen (its `n`). */
	export let step;
	/** The nav's and the bar's accessible name. */
	export let label;
	/** « Step N of total »: a ready string, or a function of the step and the total. */
	export let ofText;
	/** Whether a step's button may be used. */
	export let canGo = () => true;
	/** Hides the whole block (the registration's no-JS render). */
	export let hidden = false;

	const dispatch = createEventDispatcher();

	$: total = steps.length;
	$: text = typeof ofText === 'function' ? ofText(step, total) : ofText;
</script>

<nav class="progress" {hidden} aria-label={label}>
	<p class="progress-text num">{text}</p>
	<div
		class="bar"
		role="progressbar"
		aria-label={label}
		aria-valuemin="1"
		aria-valuemax={total}
		aria-valuenow={step}
		aria-valuetext={text}
	>
		<div class="fill" style="width: {(step / total) * 100}%"></div>
	</div>
	<ol>
		{#each steps as s}
			<li>
				<button
					type="button"
					class="step-name"
					aria-current={s.n === step ? 'step' : undefined}
					disabled={!canGo(s.n)}
					on:click={() => dispatch('go', s.n)}
				>
					<span class="num" aria-hidden="true">{s.n}</span>
					{s.label}
				</button>
			</li>
		{/each}
	</ol>
</nav>

<style>
	.progress[hidden] {
		display: none;
	}
	/* A panel: over a phone's sun bands bare step labels are unreadable. */
	.progress {
		margin: 0 0 1.25rem;
		padding: 12px 18px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}
	.progress-text {
		margin: 0 0 0.5rem;
		color: var(--muted);
	}
	.bar {
		height: 0.375rem;
		border-radius: 999px;
		background: var(--bg-sunken);
		border: 1px solid var(--line);
		overflow: hidden;
	}
	.fill {
		height: 100%;
		background: var(--primary);
	}
	.progress ol {
		display: flex;
		gap: 0.5rem;
		list-style: none;
		margin: 0.75rem 0 0;
		padding: 0;
	}
	.progress li {
		flex: 1;
		display: flex;
	}
	.step-name {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.125rem;
		text-align: center;
		padding: 0.5rem;
		background: transparent;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		color: var(--muted);
		/* Below 600px a step's label stays in the body face: a long word in Orbitron
		   (« Supplémentaires ») outgrows a third of the phone column. */
		font: inherit;
		font-size: 0.9rem;
		cursor: pointer;
	}
	.step-name .num {
		font-family: var(--font-display);
		font-weight: 900;
	}
	.step-name:hover:not(:disabled) {
		color: var(--primary);
		border-color: var(--primary);
	}
	.step-name:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	/* From 600px a third of the column holds the label type. */
	@media (min-width: 600px) {
		.step-name {
			font-family: var(--font-display);
			font-weight: 500;
			font-size: 0.75rem;
			text-transform: uppercase;
			letter-spacing: 0.12em;
		}
	}
	/* From 900px the number runs into the label as one line of text, on its baseline; a label
	   that still wraps (« Demandes supplémentaires » in the label type) wraps with its number,
	   centred, rather than leaving it alone at the edge. Below, the number sits above the label. */
	@media (min-width: 900px) {
		.step-name {
			display: block;
			align-content: center;
		}
		.step-name .num {
			margin-right: 0.5em;
		}
	}
	.step-name[aria-current='step'] {
		color: var(--primary);
		border-color: var(--primary);
	}
	@media (max-width: 599.98px) {
		.progress {
			padding: 10px 12px;
		}
	}
	.step-name:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
</style>
