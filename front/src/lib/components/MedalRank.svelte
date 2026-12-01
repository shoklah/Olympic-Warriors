<script>
	import { ordinal as toOrdinal } from '$lib/edition';
	import { useLocale } from '$lib/i18n';

	/**
	 * Rank of a team; null or 0 (the API's unrevealed value) renders as a dash.
	 * @type {number | null}
	 */
	export let rank = null;
	/** Render `2nd` (`2e` in French) instead of `2`. */
	export let ordinal = false;

	const locale = useLocale();
	const MEDALS = { 1: 'gold', 2: 'silver', 3: 'bronze' };

	$: unranked = rank === null || rank === 0;
	$: medal = MEDALS[rank] ?? 'none';
	$: text = unranked ? '—' : ordinal ? toOrdinal(rank, locale) : `${rank}`;
	// Orbitron digits are a third wider than the tabular figures the pages' rank columns were
	// sized for: two or three digits shrink to stay within the 36px a phone column leaves them.
	$: fit = unranked || rank < 10 ? 1 : rank < 100 ? 0.65 : 0.45;
</script>

<span class="rank {medal}" data-slot="rank" style="--fit: {fit}">{text}</span>

<style>
	/* DESIGN.md's rank: Orbitron 900 in the page's fixed-width column. `--medal-size` lets a page
	   scale the glyph without reaching into this component. */
	.rank {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: calc(var(--medal-size, 1.3rem) * var(--fit));
		line-height: 1;
		letter-spacing: 0.04em;
	}

	/* The gold rank glows at rest; the winner slot only makes it breathe. */
	.gold {
		color: var(--gold);
		text-shadow: var(--glow-rank);
	}

	.silver {
		color: var(--silver);
	}

	.bronze {
		color: var(--bronze);
	}

	.none {
		color: var(--faint);
	}
</style>
