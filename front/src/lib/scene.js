import { PALETTE } from './announce/palette.js';

/*
 * The scene's colours, for the site (`Scene.svelte`) and the announcement images
 * (`announce/draw.js`). Gradient stops are `[offset, colour]` pairs.
 */

// Two sun gradients on purpose: the site's and the images' were each approved on their own.
export const SITE_SUN_STOPS = [[0, '#fff3c4'], [0.3, '#ffd166'], [0.62, '#ff9a3c'], [1, '#ff6a1c']];
export const IMAGE_SUN_STOPS = [[0, '#fff3c4'], [0.35, PALETTE.gold], [0.7, '#ff9a3c'], [1, '#ff6a1c']];

/** The sky from the top through the dusk to the burnt horizon. */
export const SKY = { top: '#050208', dusk: '#12060e', horizon: '#3c1508' };

// Two grid colours on purpose: the site's and the images' were each approved on their own.
export const SITE_GRID = 'rgba(255, 140, 40, 0.75)';
export const IMAGE_GRID = 'rgba(255, 123, 28, 0.75)';

/** The images' sunset text gradient (the team names). */
export const IMAGE_SUNSET_STOPS = [[0, '#fffbe8'], [0.45, PALETTE.gold], [1, '#ff8a2a']];

/**
 * The sun's band gaps, in sun units (0 at its top, 1 at its bottom): from `start` down,
 * `count` bands per sun, the k-th gap a growing share of its band, `min(0.06 + 0.08 k, 0.75)`,
 * at the bottom of the band. `y1`/`h1` are the same gap one band later, where the next gap
 * starts: the end of the drift. The last gap ends at or past the sun's bottom.
 */
export function sunBands({ start = 0.46, count = 16 } = {}) {
	const p = 1 / count;
	const gap = (k) => {
		const h = p * Math.min(0.06 + 0.08 * k, 0.75);
		return { y: start + (k + 1) * p - h, h };
	};
	const bands = [];
	for (let k = 0; ; k++) {
		const { y, h } = gap(k);
		const next = gap(k + 1);
		bands.push({ y, h, y1: next.y, h1: next.h });
		if (y + h >= 1) return bands;
	}
}
