<script>
	import { iconFor } from '$lib/icons';

	/** Where the card leads. */
	export let href;
	/** The database discipline name, for the icon. */
	export let discipline;
	/** The name shown, already translated. */
	export let name;
	/** The small line under the name. */
	export let subtitle = '';
	/**
	 * The link's accessible name when the shown name is not enough; it must contain the shown
	 * name (WCAG 2.5.3). The link is the name alone, stretched over the whole card by its
	 * ::after, so its name is never read with the subtitle and always holds its visible text.
	 */
	export let label = null;
	/** A discipline whose scores are hidden: only its icon dims, it stays reachable. */
	export let unrevealed = false;
</script>

<div class="card" class:unrevealed data-slot="tile">
	<span class="icon">
		<img src={iconFor(discipline)} alt="" />
	</span>
	<span class="text">
		<a class="name" {href} aria-label={label ?? undefined} {...$$restProps}>{name}</a>
		<span class="label subtitle">{subtitle}</span>
	</span>
</div>

<style>
	/* DESIGN.md's tile: a dark tile on an amber hairline, its glow fading in under the pointer. */
	.card {
		position: relative;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px;
		background: var(--tile-fill);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-lg);
		color: var(--text);
	}

	.card:hover {
		border-color: var(--primary);
		box-shadow: var(--glow-tile-hover);
	}

	/* The link covers the card, so a click anywhere on it follows the link. */
	.name::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--radius-lg);
	}

	.name:focus-visible {
		outline: none;
	}

	.name:focus-visible::after {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.icon {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 44px;
		width: 44px;
		border-radius: 50%;
		background: var(--bg-sunken);
		border: 1px solid var(--line-strong);
	}

	/* The icon's box pads the drawing for its glow: 95% draws it at the old 76%. */
	.icon img {
		height: 95%;
		width: 95%;
	}

	/* Only the tile dims: the name and the subtitle stay readable. */
	.unrevealed .icon {
		opacity: 0.35;
	}

	.text {
		min-width: 0;
	}

	/* A name, so Jost (DESIGN.md), breaking between words only. */
	.name {
		display: block;
		font-weight: 500;
		font-size: 1.15rem;
		line-height: 1.2;
		color: var(--ink);
		text-decoration: none;
		overflow-wrap: break-word;
	}

	.subtitle {
		display: block;
		margin-top: 4px;
	}
</style>
