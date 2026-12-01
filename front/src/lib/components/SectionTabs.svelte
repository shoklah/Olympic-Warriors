<script>
	// A page's section tabs (the profile's, the discipline page's): plain links keeping the
	// scroll and the focus. `--tabs-gap` sets the space under the row, 1rem by default.
	export let label;
	/** @type {{ href: string, label: string, current: boolean }[]} */
	export let tabs;
</script>

<nav class="tabs panel" aria-label={label}>
	{#each tabs as tab}
		<a
			class="tab"
			data-slot="tab"
			href={tab.href}
			data-sveltekit-noscroll
			data-sveltekit-keepfocus
			aria-current={tab.current ? 'page' : undefined}>{tab.label}</a
		>
	{/each}
</nav>

<style>
	/* The tabs sit on a panel: on a phone their row crosses the sun's lit bands. */
	.tabs {
		display: flex;
		gap: 2rem;
		margin: 0 0 var(--tabs-gap, 1rem);
		padding: 0 18px;
	}

	/* DESIGN.md's tabs: Orbitron labels; the current one gold, underlined and glowing. */
	.tab {
		padding: 0.9em 0.1em 0.75em;
		border-bottom: 2px solid transparent;
		color: var(--muted);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		text-decoration: none;
	}

	.tab:hover {
		color: var(--primary);
		text-decoration: none;
	}

	.tab[aria-current='page'] {
		color: var(--gold);
		border-bottom-color: var(--gold);
		text-shadow: var(--glow-current);
	}

	.tab:focus-visible {
		border-radius: 2px;
	}

	@media (max-width: 599.98px) {
		.tabs {
			gap: 1.4rem;
			padding: 0 12px;
		}
	}
</style>
