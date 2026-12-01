import { fullName } from '$lib/players';

/** Sizes of the poster, in canvas pixels (the scene's from the approved mock, round 20). */
export const POSTER = { width: 1600, margin: 80, gap: 40, header: 760, horizon: 600, pad: 32, title: 92, rowPhotos: 80, rowPlain: 48, avatar: 60 };
const CARD = { size: 1080, margin: 72, horizon: 470, panelTop: 516, areaTop: 540, gap: 32 };
/** The logo's and the title's own proportions (height over width, `$lib/img/logo.svg`, `title.svg`). */
const LOGO_RATIO = 154 / 162;
const TITLE_RATIO = 245 / 352;
const FAMILIES = { display: 'Orbitron, sans-serif', body: 'Jost, sans-serif' };

/** The CSS font of a text item (the painter and the measurer use the same string). */
export const fontString = ({ family, weight, size }) => `${weight} ${size}px ${FAMILIES[family]}`;

const collator = new Intl.Collator('fr', { sensitivity: 'base' });

/** A roster by last name then first name, as the team pages list it. */
export const orderedPlayers = (players) =>
	[...players].sort(
		(a, b) => collator.compare(a.last_name, b.last_name) || collator.compare(a.first_name, b.first_name) || a.id - b.id
	);

/** Poster columns for a team count: 2 up to 6 teams, 3 up to 12, 4 beyond. */
export const columnsFor = (count) => (count <= 6 ? 2 : count <= 12 ? 3 : 4);

/**
 * A text that fits `maxWidth`: its size shrinks by 2 down to `min`, then it is cut with an
 * ellipsis. `measure(text, font)` is the caller's (a canvas in the page, a fake in tests).
 */
export function fitText(measure, text, { family, weight, size, min, maxWidth }) {
	const width = (s, t) => measure(t, fontString({ family, weight, size: s }));
	let current = size;
	while (current > min && width(current, text) > maxWidth) current = Math.max(min, current - 2);
	if (width(current, text) <= maxWidth) return { text, size: current };
	// Cut by code points so an emoji is never split. When even one character plus the ellipsis is
	// too wide the ellipsis alone is returned, and nothing at all if that is too wide too.
	const chars = Array.from(text);
	while (chars.length > 1 && width(current, `${chars.join('')}…`) > maxWidth) chars.pop();
	const cut = `${chars.join('').trimEnd()}…`;
	if (width(current, cut) <= maxWidth) return { text: cut, size: current };
	return { text: width(current, '…') <= maxWidth ? '…' : '', size: current };
}

/**
 * A team name on one line when `fitText` keeps it whole, else on two broken between words where
 * the wider line is narrowest, both at the size that fits that line (a line still too wide at
 * `min` is cut like `fitText` cuts). `lead` is the distance between the two baselines.
 */
function fitName(measure, value, options) {
	const one = fitText(measure, value, options);
	const words = value.split(/\s+/);
	const lead = (size) => Math.round(size * 1.15);
	if (one.text === value || words.length < 2) return { lines: [one.text], size: one.size, lead: lead(one.size) };
	const width = (t) => measure(t, fontString(options));
	const widest = (lines) => Math.max(...lines.map(width));
	const lines = words
		.slice(1)
		.map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
		.reduce((best, split) => (widest(split) < widest(best) ? split : best));
	const { size } = fitText(measure, lines.reduce((a, b) => (width(b) > width(a) ? b : a)), options);
	return { lines: lines.map((line) => fitText(measure, line, { ...options, size, min: size }).text), size, lead: lead(size) };
}

const text = (x, y, value, fit, extra) => ({ type: 'text', x, y, text: value, ...fit, ...extra });
const avatar = (x, y, size, p) => ({ type: 'avatar', x, y, size, player: { first_name: p.first_name, last_name: p.last_name, photo: p.photo ?? null } });

/**
 * The Synthwave scene of an image: the sun of diameter `d` sitting on the horizon at `cx`, the
 * eclipse disc of radius `r` centred `lift` above the sun's centre, and the glow round the sun.
 */
const scene = (width, horizon, { cx, d }, { cx: discX, r, lift }, glow) => ({
	type: 'scene',
	width,
	horizon,
	sun: { cx, d },
	disc: { cx: discX, cy: horizon - d / 2 - lift, r },
	glow: { cx, cy: horizon - glow.above, r: glow.r }
});

/**
 * The poster: the scene as its header (the title in the eclipse disc, the logo top left, one
 * line under the horizon) and the teams in panels over the grid, in id order, in the columns the
 * count calls for; a row of panels is as tall as its tallest roster, and the canvas as tall as
 * its rows, so any number of teams fits without shrinking the text.
 */
export function posterLayout(teams, { photos, measure, labels, width = POSTER.width }) {
	const ordered = [...teams].sort((a, b) => a.id - b.id);
	const cols = columnsFor(ordered.length);
	const { margin, gap, pad, header, horizon } = POSTER;
	const colW = (width - 2 * margin - (cols - 1) * gap) / cols;
	const rowH = photos ? POSTER.rowPhotos : POSTER.rowPlain;
	const avatarSize = photos ? POSTER.avatar : 0;

	const chunks = [];
	for (let i = 0; i < ordered.length; i += cols) chunks.push(ordered.slice(i, i + cols));
	// A name too long for its column takes a second line, which lowers its whole row's rules and
	// rosters by that line, so a row stays level.
	const names = chunks.map((chunk) =>
		chunk.map((t) => fitName(measure, t.name.toUpperCase(), { family: 'display', weight: 900, size: 46, min: 26, maxWidth: colW - 2 * pad }))
	);
	const extras = names.map((row) => Math.max(0, ...row.map((n) => (n.lines.length - 1) * n.lead)));
	const heights = chunks.map((chunk, row) => 2 * pad + POSTER.title + extras[row] + Math.max(1, ...chunk.map((t) => t.players.length)) * rowH);
	// The grid runs on for 60px under the last row.
	const height = header + heights.reduce((a, b) => a + b, 0) + Math.max(0, chunks.length - 1) * gap + margin + 60;

	const items = [{ type: 'rect', x: 0, y: 0, w: width, h: height, fill: 'bg' }];
	const sky = scene(width, horizon, { cx: width / 2 + 74, d: 460 }, { cx: width / 2, r: 210, lift: 37 }, { above: 220, r: 580 });
	items.push(sky);

	// The title in the disc, the logo top left, the title and subtitle as one line under the horizon.
	const titleW = sky.disc.r * 1.25;
	const titleH = titleW * TITLE_RATIO;
	items.push({ type: 'title', x: sky.disc.cx - titleW / 2, y: sky.disc.cy - titleH / 2, w: titleW, h: titleH });
	items.push({ type: 'logo', x: margin, y: 56, w: 96, h: 96 * LOGO_RATIO });
	const line = `${labels.title} · ${labels.subtitle}`.toUpperCase();
	items.push(text(width / 2, horizon + 80, line, fitText(measure, line, { family: 'display', weight: 500, size: 30, min: 18, maxWidth: width - 2 * margin }), { family: 'display', weight: 500, color: 'ink', align: 'center', halo: true }));

	let y = header;
	chunks.forEach((chunk, row) => {
		chunk.forEach((t, col) => {
			const x = margin + col * (colW + gap);
			items.push({ type: 'rect', x, y, w: colW, h: heights[row], fill: 'panel', stroke: 'lineStrong', radius: 14 });
			const name = names[row][col];
			name.lines.forEach((line, i) =>
				items.push(text(x + pad, y + pad + 50 + i * name.lead, line, { size: name.size }, { family: 'display', weight: 900, color: 'ink', gradient: 'sunset' }))
			);
			items.push({ type: 'rect', x: x + pad, y: y + pad + 72 + extras[row], w: 72, h: 3, fill: 'gold' });
			const offset = photos ? avatarSize + 20 : 0;
			orderedPlayers(t.players).forEach((p, i) => {
				const top = y + pad + POSTER.title + extras[row] + i * rowH;
				if (photos) items.push(avatar(x + pad, top + (rowH - avatarSize) / 2, avatarSize, p));
				const label = fitText(measure, fullName(p), { family: 'body', weight: 600, size: 30, min: 20, maxWidth: colW - 2 * pad - offset });
				items.push(text(x + pad + offset, top + rowH / 2, label.text, { size: label.size }, { family: 'body', weight: 600, color: 'text', baseline: 'middle' }));
			});
		});
		y += heights[row] + gap;
	});
	return { width, height, items };
}

/**
 * One team's 1080 square card: the scene with the team name very large on the horizon (two lines
 * when it is long), the logo
 * and event line on top, then the players in one panel over the grid, in 1 column up to 3, 2 up
 * to 8 and 3 beyond (a portrait over a name in 3 columns), the portrait size following the room
 * each player has.
 */
export function cardLayout(team, { photos, measure, labels, size = CARD.size }) {
	const { margin, horizon, panelTop, areaTop, gap } = CARD;
	const items = [{ type: 'rect', x: 0, y: 0, w: size, h: size, fill: 'bg' }];
	items.push(scene(size, horizon, { cx: size / 2 + 50, d: 310 }, { cx: size / 2, r: 140, lift: 25 }, { above: 150, r: 400 }));
	items.push({ type: 'logo', x: margin, y: margin - 10, w: 84, h: 84 * LOGO_RATIO });
	const event = labels.event.toUpperCase();
	items.push(text(size - margin, margin + 40, event, fitText(measure, event, { family: 'display', weight: 500, size: 24, min: 16, maxWidth: size - 2 * margin - 120 }), { family: 'display', weight: 500, color: 'ink', align: 'right' }));

	// A long name takes two lines, its last one on the usual baseline, the first above it.
	const name = fitName(measure, team.name.toUpperCase(), { family: 'display', weight: 900, size: 118, min: 52, maxWidth: size - 2 * margin });
	name.lines.forEach((line, i) =>
		items.push(
			text(size / 2, 420 - (name.lines.length - 1 - i) * name.lead, line, { size: name.size }, { family: 'display', weight: 900, color: 'ink', align: 'center', gradient: 'sunset', halo: true })
		)
	);
	items.push({ type: 'rect', x: margin - 16, y: panelTop, w: size - 2 * margin + 32, h: size - margin - panelTop + 16, fill: 'panel', stroke: 'lineStrong', radius: 14 });

	const players = orderedPlayers(team.players);
	const n = players.length;
	if (n > 0) {
		const cols = n <= 3 ? 1 : n <= 8 ? 2 : 3;
		const rows = Math.ceil(n / cols);
		const areaH = size - margin - areaTop;
		const cellW = (size - 2 * margin - (cols - 1) * gap) / cols;
		const cellH = Math.min(areaH / rows, 190);
		const top0 = areaTop + (areaH - rows * cellH) / 2;
		const stacked = cols === 3;
		players.forEach((p, i) => {
			const cx = margin + (i % cols) * (cellW + gap);
			const cy = top0 + Math.floor(i / cols) * cellH;
			const label = fullName(p);
			if (stacked) {
				// A portrait under 24px is not worth drawing: a crowded card falls back to names only.
				// At most 96, under an 8-player card's portraits (97), so more players never get bigger ones.
				const a = photos ? Math.max(0, Math.min(cellH - 56, 96)) : 0;
				const withPortrait = a >= 24;
				if (withPortrait) items.push(avatar(cx + (cellW - a) / 2, cy + 4, a, p));
				const fit = fitText(measure, label, { family: 'body', weight: 700, size: 32, min: 20, maxWidth: cellW });
				items.push(text(cx + cellW / 2, cy + (withPortrait ? a + 36 : cellH / 2), fit.text, { size: fit.size }, { family: 'body', weight: 700, color: 'ink', align: 'center', baseline: withPortrait ? 'alphabetic' : 'middle' }));
			} else {
				const a = photos ? Math.min(cellH - 20, 150, cellW * 0.4) : 0;
				const offset = photos ? a + 28 : 0;
				if (photos) items.push(avatar(cx, cy + (cellH - a) / 2, a, p));
				const preferred = Math.min(photos ? 54 : 64, Math.round(cellH * 0.3));
				const fit = fitText(measure, label, { family: 'body', weight: 700, size: preferred, min: 24, maxWidth: cellW - offset });
				// Beside a portrait the name starts at the portrait's edge; alone it is centred in its cell.
				items.push(
					photos
						? text(cx + offset, cy + cellH / 2, fit.text, { size: fit.size }, { family: 'body', weight: 700, color: 'ink', baseline: 'middle' })
						: text(cx + cellW / 2, cy + cellH / 2, fit.text, { size: fit.size }, { family: 'body', weight: 700, color: 'ink', align: 'center', baseline: 'middle' })
				);
			}
		});
	}
	return { width: size, height: size, items };
}
