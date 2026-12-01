// Writes the discipline icons from drawings.mjs: `node scripts/icons/generate.mjs` from front/.
// src/lib/img/icons/<stem>.svg: the neon icon (a cream core over a blurred amber tube, a cyan
// and a hot orange ghost offset on either side), on an 80-unit box so the glow is not clipped.
// src/lib/img/icons-plain/<stem>.svg: the same drawing in white round-capped strokes, for the
// specialist badge, whose medallion takes the badge glyphs' filter.
import { mkdirSync, writeFileSync } from 'node:fs';
import drawings from './drawings.mjs';

const base = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
const BLUR = '<filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>';
const USE = '<use href="#s"/>';
const tube = (s, color, width, opacity) => `<g ${base} stroke="${color}" stroke-width="${width}" opacity="${opacity}" filter="url(#glow)">${s}</g>`;
const line = (s, color, width) => `<g ${base} stroke="${color}" stroke-width="${width}">${s}</g>`;
const ghost = (s, color, dx, dy, opacity) =>
	`<g transform="translate(${dx} ${dy})" opacity="${opacity}">${tube(s, color, 6, 0.7)}${line(s, color, 2.4)}</g>`;

// The drawing sits once in <defs>; each layer draws it through <use>, inheriting its wrapping <g>.
const neon = (s) =>
	`<svg viewBox="-8 -8 80 80" xmlns="http://www.w3.org/2000/svg"><defs>${BLUR}<g id="s">${s}</g></defs>` +
	`<g style="mix-blend-mode:screen">${ghost(USE, '#5cc8ff', -1.9, -1.1, 0.9)}${ghost(USE, '#ff7b1c', 2.1, 1.3, 0.95)}</g>` +
	`${tube(USE, '#ff9a3c', 6, 0.6)}${line(USE, '#fff7dc', 1.8)}</svg>\n`;

const plain = (s) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${line(s, 'white', 4)}</svg>\n`;

const dir = new URL('../../src/lib/img/', import.meta.url);
mkdirSync(new URL('icons-plain/', dir), { recursive: true });
for (const [stem, drawing] of Object.entries(drawings)) {
	writeFileSync(new URL(`icons/${stem}.svg`, dir), neon(drawing));
	writeFileSync(new URL(`icons-plain/${stem}.svg`, dir), plain(drawing));
}
console.log(`${Object.keys(drawings).length} icons written`);
