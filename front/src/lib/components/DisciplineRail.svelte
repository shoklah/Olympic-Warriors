<script>
	import { afterUpdate } from 'svelte';
	import { disciplinePath } from '$lib/edition';
	import { iconFor } from '$lib/icons';
	import { disciplineName, useLocale, useT } from '$lib/i18n';

	export let year;
	export let disciplines;
	/** Id of the discipline whose page is showing, or null on the ranking page. */
	export let currentId = null;
	/** Keep the discipline page's all-time tab when moving to another discipline. */
	export let allTime = false;

	const locale = useLocale();
	const t = useT();

	let rail;

	/**
	 * Brings the current tile into the rail's view: on a phone the rail scrolls sideways,
	 * and a tile past its edge left the page with no marker of where you are. Only the rail
	 * moves, never the page.
	 */
	function showCurrent() {
		const tile = rail?.querySelector('.current');
		if (!tile) return;
		rail.scrollLeft = tile.offsetLeft - rail.offsetLeft - (rail.clientWidth - tile.offsetWidth) / 2;
	}

	// The page stays mounted from one discipline to the next, so follow the id (a plain
	// variable: a reactive statement on the bound node would re-run on every update).
	let shown = null;
	afterUpdate(() => {
		if (currentId === shown) return;
		shown = currentId;
		showCurrent();
	});
</script>

<nav aria-label={t('nav.disciplines')} bind:this={rail}>
	{#each disciplines as discipline}
		<a
			class="tile"
			data-slot="tile"
			class:unrevealed={!discipline.reveal_score}
			class:current={discipline.id === currentId}
			href={disciplinePath(year, discipline.id, allTime)}
			aria-current={discipline.id === currentId ? 'page' : undefined}
			aria-label={disciplineName(locale, discipline.name)}
		>
			<img src={iconFor(discipline.name)} alt="" />
		</a>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		gap: 8px;
		overflow-x: auto;
		overflow-y: hidden;
		scroll-snap-type: x proximity;
		/* Room for the 2px hover lift, which `overflow-y: hidden` would clip. */
		padding-top: 2px;
		margin-top: -2px;
		-ms-overflow-style: none;
		scrollbar-width: none;
	}

	nav::-webkit-scrollbar {
		display: none;
	}

	.tile {
		flex: none;
		height: 44px;
		width: 44px;
		border-radius: var(--radius);
		background: var(--bg-raised);
		border: 1px solid var(--line);
		display: flex;
		align-items: center;
		justify-content: center;
		scroll-snap-align: start;
		transition:
			transform 0.2s ease,
			background 0.2s ease;
	}

	.tile:not(.unrevealed) {
		border-color: var(--accent);
	}

	/* Same rule as the disciplines grid: dimmed, but still a link to the pairings. */
	.tile.unrevealed {
		opacity: 0.35;
	}

	/* The current marker is never dimmed: washed out, it read as a disabled tile. */
	.tile.unrevealed.current {
		opacity: 1;
	}

	/* The icon's box pads the drawing for its glow: 95% draws it at the old 76%. */
	.tile img {
		height: 95%;
		width: 95%;
	}

	.tile:not(.current):hover {
		background: var(--line-strong);
		transform: translateY(-2px);
	}

	.tile.current {
		background: var(--accent);
		border-color: var(--accent);
	}

	/* The neon icon keeps its colours: on the accent fill it sits on its own dark inset. */
	.tile.current img {
		background: var(--bg-sunken);
		border-radius: 50%;
	}

	.tile:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}
</style>
