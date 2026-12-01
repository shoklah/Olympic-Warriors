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
		{@const name = disciplineName(locale, discipline.name)}
		<!-- The tile shows the icon alone: under a pointer its title names it. -->
		<a
			class="tile"
			data-slot="tile"
			class:unrevealed={!discipline.reveal_score}
			class:current={discipline.id === currentId}
			href={disciplinePath(year, discipline.id, allTime)}
			aria-current={discipline.id === currentId ? 'page' : undefined}
			aria-label={name}
			title={name}
		>
			<img src={iconFor(discipline.name)} alt="" />
		</a>
	{/each}
</nav>

<style>
	/* The padding leaves room for the tiles' glow, which the scrolling box would clip; the
	   negative margin keeps the rail where it was (sideways within the phone's 16px gutter). */
	nav {
		display: flex;
		gap: 10px;
		overflow-x: auto;
		overflow-y: hidden;
		scroll-snap-type: x proximity;
		scroll-padding-inline: 12px;
		padding: 18px 12px;
		margin: -18px -12px;
		-ms-overflow-style: none;
		scrollbar-width: none;
	}

	nav::-webkit-scrollbar {
		display: none;
	}

	/* DESIGN.md's tile: a dark tile on an amber hairline; the current one filled amber. */
	.tile {
		flex: none;
		height: 44px;
		width: 44px;
		border-radius: var(--radius-lg);
		background: var(--tile-fill);
		border: 1px solid var(--line-strong);
		display: flex;
		align-items: center;
		justify-content: center;
		scroll-snap-align: start;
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
		border-color: var(--primary);
		box-shadow: var(--glow-tile-hover);
	}

	.tile.current {
		background: var(--primary);
		border-color: var(--gold);
		box-shadow: var(--glow-tile);
	}

	/* The neon icon keeps its colours: on the amber fill it sits on its own dark inset. */
	.tile.current img {
		background: var(--bg-sunken);
		border-radius: 50%;
	}

	.tile:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
