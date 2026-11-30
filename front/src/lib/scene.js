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
