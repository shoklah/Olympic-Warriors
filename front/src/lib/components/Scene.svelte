<script>
	import { SITE_GRID, SITE_SUN_STOPS, SKY, sunBands } from '$lib/scene';

	/** 'standard' on every page, 'large' as the hub's hero. */
	export let variant = 'standard';

	const bands = sunBands();
</script>

<!-- The Synthwave scene (DESIGN.md): every layer fixed to the screen behind the content,
     which scrolls over it. Decoration only: hidden, inert, nothing to focus. -->
<div
	class="scene"
	data-variant={variant}
	aria-hidden="true"
	style:--sky-top={SKY.top}
	style:--sky-dusk={SKY.dusk}
	style:--sky-horizon={SKY.horizon}
	style:--grid-line={SITE_GRID}
>
	<div class="sky" />
	<div class="grid" data-slot="grid" />
	<div class="fade" />
	<svg class="sun" viewBox="0 0 100 100">
		<defs>
			<linearGradient id="scene-sun-fill" x1="0" y1="0" x2="0" y2="1">
				{#each SITE_SUN_STOPS as [offset, colour]}
					<stop {offset} stop-color={colour} />
				{/each}
			</linearGradient>
			<!-- Black rects cut the band gaps; --y0/--h0 drift to --y1/--h1 under motion. -->
			<mask id="scene-sun-bands">
				<rect width="100" height="100" fill="#fff" />
				{#each bands as { y, h, y1, h1 }}
					<rect
						data-band
						x="0"
						y={y * 100}
						width="100"
						height={h * 100}
						fill="#000"
						style="--y0: {y * 100}; --h0: {h * 100}; --y1: {y1 * 100}; --h1: {h1 * 100}"
					/>
				{/each}
			</mask>
		</defs>
		<circle cx="50" cy="50" r="50" fill="url(#scene-sun-fill)" mask="url(#scene-sun-bands)" />
	</svg>
	<div class="disc" />
</div>

<style>
	/* Values ported from the approved prototype (Synthwave rounds 5, 12 and 13 to 20).
	   --sun-x/--sun-y and --disc-x/--disc-y place each disc's top left corner. */
	.scene {
		--horizon: 470px;
		--sun: 360px;
		--sun-x: calc(50% + 120px);
		--sun-y: 108px;
		--disc: 352px;
		--disc-x: calc(50% + 66px);
		--disc-y: 72px;
		--glow: 420px;
		--glow-x: calc(50% + 300px);
		--glow-y: 300px;
		--glow-alpha: 0.38;
		--dusk: 220px;
		--corona: 0 0 0 2px rgba(255, 243, 196, 0.55), 0 0 30px 6px rgba(255, 200, 110, 0.35),
			0 0 90px 20px rgba(255, 120, 40, 0.25);
		pointer-events: none;
	}

	/* The hub's hero: a bigger sun sitting on a lower horizon, offset right by 0.16 of its size;
	   the disc centred on the page, its centre 0.08 of the sun above the sun's centre.
	   Its sizes are the theme's --hub-* tokens, which EditionHub also reads to place the title. */
	.scene[data-variant='large'] {
		--sun: var(--hub-sun);
		--horizon: var(--hub-horizon);
		--sun-x: calc(50% + var(--sun) * 0.16 - var(--sun) / 2);
		--sun-y: calc(var(--horizon) - var(--sun));
		--disc: var(--hub-disc);
		--disc-x: calc(50% - var(--disc) / 2);
		--disc-y: calc(var(--hub-disc-mid) - var(--disc) / 2);
		--glow: calc(var(--sun) * 1.1);
		--glow-x: calc(50% + var(--sun) * 0.16);
		--glow-y: calc(var(--sun-y) + var(--sun) * 0.45);
		--glow-alpha: 0.42;
		--dusk: 25vh;
		--corona: 0 0 0 2px rgba(255, 243, 196, 0.6), 0 0 40px 8px rgba(255, 200, 110, 0.4),
			0 0 140px 30px rgba(255, 120, 40, 0.3);
	}

	@media (max-width: 599.98px) {
		.scene {
			--horizon: 330px;
			--sun: 220px;
			--sun-x: calc(50% - 40px);
			--sun-y: 94px;
			--disc: 214px;
			--disc-x: calc(50% - 72px);
			--glow: 260px;
			--glow-x: calc(50% + 70px);
			--glow-y: 200px;
			--dusk: 160px;
		}
	}

	.sky,
	.grid,
	.fade,
	.sun,
	.disc {
		position: fixed;
		z-index: -1;
	}

	/* Under everything (iOS ignores background-attachment: fixed): the glow round the sun over
	   the night fading through maroon to the burnt horizon, flat bg below it. */
	.sky {
		inset: 0;
		z-index: -2;
		background: radial-gradient(var(--glow) circle at var(--glow-x) var(--glow-y), rgba(255, 130, 40, var(--glow-alpha)), transparent 70%) no-repeat,
			linear-gradient(var(--sky-top) 0, var(--sky-dusk) var(--dusk), var(--sky-horizon) var(--horizon), var(--bg) var(--horizon)) no-repeat, var(--bg);
	}

	.grid {
		left: -50%;
		width: 200%;
		top: var(--horizon);
		height: 900px;
		transform-origin: 50% 0;
		transform: perspective(300px) rotateX(60deg);
		background: linear-gradient(90deg, var(--grid-line) 2px, transparent 2px) 50% 0 / 70px 70px,
			linear-gradient(var(--grid-line) 2px, transparent 2px) 0 0 / 70px 70px;
		mask-image: linear-gradient(transparent, #000 15%);
	}

	/* The still fade at the horizon, over the grid. */
	.fade {
		left: 0;
		right: 0;
		top: var(--horizon);
		height: 140px;
		background: linear-gradient(var(--bg) 0 22%, transparent);
	}

	/* Paint-contained (`contain: paint`): the hub's 480px sun repaints its bands every frame; the
	   cost was not measured, and its own layer (`will-change`) moved its pixels, so it has none. */
	.sun {
		left: var(--sun-x);
		top: var(--sun-y);
		width: var(--sun);
		height: var(--sun);
		contain: paint;
	}

	/* The eclipse disc and its corona. */
	.disc {
		left: var(--disc-x);
		top: var(--disc-y);
		width: var(--disc);
		height: var(--disc);
		border-radius: 50%;
		background: radial-gradient(circle at 42% 38%, #1d1018, var(--bg) 72%);
		box-shadow: var(--corona);
	}
</style>
