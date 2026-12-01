import { initials } from '$lib/avatar.js';
import { IMAGE_GRID, IMAGE_SUN_STOPS, IMAGE_SUNSET_STOPS, SKY, sunBands } from '$lib/scene.js';
import { fontString } from './layout.js';
import { PALETTE } from './palette.js';

/** A rounded rectangle path (the context's own roundRect is not everywhere yet). */
function roundedRect(ctx, x, y, w, h, r) {
	const radius = Math.min(r, w / 2, h / 2);
	ctx.beginPath();
	ctx.moveTo(x + radius, y);
	ctx.arcTo(x + w, y, x + w, y + h, radius);
	ctx.arcTo(x + w, y + h, x, y + h, radius);
	ctx.arcTo(x, y + h, x, y, radius);
	ctx.arcTo(x, y, x + w, y, radius);
	ctx.closePath();
}

/** A linear gradient from (x0, y0) to (x1, y1) through `stops`, `[offset, colour]` pairs. */
function linear(ctx, [x0, y0, x1, y1], stops) {
	const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
	for (const [offset, colour] of stops) gradient.addColorStop(offset, colour);
	return gradient;
}

/**
 * The scene as the approved mock draws it (round 20): the sky down to the horizon, the glow
 * round the sun, the banded sun (`sunBands()`, as on the site), the eclipse disc and its corona,
 * then the glowing grid on the ground down to `bottom` and the fade at the horizon.
 */
function drawScene(ctx, { width, horizon, sun, disc, glow }, bottom) {
	ctx.fillStyle = linear(ctx, [0, 0, 0, horizon], [[0, SKY.top], [0.45, SKY.dusk], [1, SKY.horizon]]);
	ctx.fillRect(0, 0, width, horizon);

	const halo = ctx.createRadialGradient(glow.cx, glow.cy, 0, glow.cx, glow.cy, glow.r);
	halo.addColorStop(0, 'rgba(255, 130, 40, 0.42)');
	halo.addColorStop(1, 'rgba(255, 130, 40, 0)');
	ctx.fillStyle = halo;
	ctx.fillRect(glow.cx - glow.r, glow.cy - glow.r, 2 * glow.r, 2 * glow.r);

	// The sun: its gradient between the band gaps, clipped to its round.
	const top = horizon - sun.d;
	ctx.save();
	ctx.beginPath();
	ctx.arc(sun.cx, top + sun.d / 2, sun.d / 2, 0, Math.PI * 2);
	ctx.clip();
	ctx.fillStyle = linear(ctx, [0, top, 0, horizon], IMAGE_SUN_STOPS);
	let from = 0;
	for (const { y, h } of sunBands()) {
		ctx.fillRect(sun.cx - sun.d / 2, top + from * sun.d, sun.d, (y - from) * sun.d);
		from = y + h;
	}
	ctx.restore();

	ctx.save();
	ctx.shadowColor = 'rgba(255, 120, 40, 0.55)';
	ctx.shadowBlur = disc.r * 0.5;
	ctx.fillStyle = '#0b0710';
	ctx.beginPath();
	ctx.arc(disc.cx, disc.cy, disc.r, 0, Math.PI * 2);
	ctx.fill();
	ctx.shadowBlur = disc.r * 0.12;
	ctx.shadowColor = 'rgba(255, 200, 110, 0.8)';
	ctx.strokeStyle = 'rgba(255, 243, 196, 0.7)';
	ctx.lineWidth = Math.max(2, disc.r * 0.012);
	ctx.stroke();
	ctx.restore();

	// The ground: lines running to the vanishing point and rows closing in towards the horizon.
	const depth = bottom - horizon;
	const cx = width / 2;
	ctx.fillStyle = PALETTE.bg;
	ctx.fillRect(0, horizon, width, depth);
	ctx.save();
	ctx.beginPath();
	ctx.rect(0, horizon, width, depth);
	ctx.clip();
	ctx.strokeStyle = IMAGE_GRID;
	ctx.lineWidth = 2;
	ctx.shadowColor = PALETTE.hot;
	ctx.shadowBlur = 6;
	ctx.beginPath();
	for (let i = -24; i <= 24; i++) {
		ctx.moveTo(cx + i * 14, horizon);
		ctx.lineTo(cx + i * (width / 7), bottom + depth * 0.4);
	}
	for (let k = 1; k < 40; k++) {
		const y = horizon + depth * Math.pow(k / 14, 1.9);
		if (y > bottom) break;
		ctx.moveTo(0, y);
		ctx.lineTo(width, y);
	}
	ctx.stroke();
	ctx.restore();
	ctx.fillStyle = linear(ctx, [0, horizon, 0, horizon + 140], [[0, 'rgba(7, 4, 10, 1)'], [1, 'rgba(7, 4, 10, 0)']]);
	ctx.fillRect(0, horizon, width, 140);
}

/** The scenes already drawn, by everything `drawScene` reads: the cards of one image share one. */
const sceneCache = new Map();

/** Empty the scene cache (the tests start each from none). */
export function clearSceneCache() {
	sceneCache.clear();
}

/** The scene drawn once into its own canvas of the image's size, then reused. */
function cachedScene({ width, horizon, sun, disc, glow }, bottom) {
	const key = JSON.stringify({ width, horizon, sun, disc, glow, bottom });
	let canvas = sceneCache.get(key);
	if (!canvas) {
		canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = bottom;
		drawScene(canvas.getContext('2d'), { width, horizon, sun, disc, glow }, bottom);
		sceneCache.set(key, canvas);
	}
	return canvas;
}

/** A rect; a panel (`fill: 'panel'`) glows round its edge like the site's (`--glow-panel`). */
function drawRect(ctx, item) {
	if (item.radius) roundedRect(ctx, item.x, item.y, item.w, item.h, item.radius);
	else {
		ctx.beginPath();
		ctx.rect(item.x, item.y, item.w, item.h);
	}
	ctx.save();
	if (item.fill === 'panel') {
		ctx.shadowColor = 'rgba(255, 123, 28, 0.35)';
		ctx.shadowBlur = 24;
	}
	ctx.fillStyle = PALETTE[item.fill];
	ctx.fill();
	ctx.restore();
	if (item.stroke) {
		ctx.strokeStyle = PALETTE[item.stroke];
		ctx.lineWidth = 2;
		ctx.stroke();
	}
}

/**
 * A text in its palette colour, or in the sunset gradient with its glow (`gradient: 'sunset'`,
 * the team names); `halo` sets it off the scene with a dark shadow, under a gradient text a dark
 * rim and shadow, so a sun band never runs into a letter (« CERFS » reading « CERES »).
 */
function drawText(ctx, item) {
	ctx.save();
	ctx.font = fontString(item);
	ctx.textAlign = item.align ?? 'left';
	ctx.textBaseline = item.baseline ?? 'alphabetic';
	if (item.gradient === 'sunset' && item.halo) {
		ctx.save();
		ctx.strokeStyle = PALETTE.bg;
		ctx.lineJoin = 'round';
		ctx.lineWidth = item.size * 0.1;
		ctx.shadowColor = PALETTE.bg;
		ctx.shadowBlur = item.size * 0.25;
		ctx.strokeText(item.text, item.x, item.y);
		ctx.restore();
	}
	if (item.gradient === 'sunset') {
		ctx.fillStyle = linear(ctx, [0, item.y - item.size, 0, item.y], IMAGE_SUNSET_STOPS);
		ctx.shadowColor = 'rgba(255, 130, 40, 0.8)';
		ctx.shadowBlur = item.size * 0.3;
	} else {
		ctx.fillStyle = PALETTE[item.color];
		if (item.halo) {
			ctx.shadowColor = '#000';
			ctx.shadowBlur = 10;
		}
	}
	ctx.fillText(item.text, item.x, item.y);
	ctx.restore();
}

/** A player's round: the photo clipped to a circle, else their initials on a plain round. */
function drawAvatar(ctx, item, images) {
	const { x, y, size, player } = item;
	if (!(size > 0)) return;
	const cx = x + size / 2;
	const cy = y + size / 2;
	const photo = player.photo ? images.get(player.photo) : null;
	if (photo) {
		ctx.save();
		ctx.beginPath();
		ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
		ctx.clip();
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(photo, x, y, size, size);
		ctx.restore();
	} else {
		ctx.beginPath();
		ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
		ctx.fillStyle = PALETTE.sunken;
		ctx.fill();
		ctx.font = fontString({ family: 'body', weight: 700, size: Math.round(size * 0.38) });
		ctx.fillStyle = PALETTE.muted;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(initials(player.first_name, player.last_name), cx, cy);
	}
	ctx.beginPath();
	ctx.arc(cx, cy, size / 2 - 1, 0, Math.PI * 2);
	ctx.strokeStyle = PALETTE.primary;
	ctx.lineWidth = 2;
	ctx.stroke();
}

/**
 * Paint a layout (`layout.js`) onto a 2D context. `images` maps `'logo'`, `'title'` and the
 * photo URLs to loaded images; a missing one is simply skipped (initials for a player).
 */
export function drawLayout(ctx, layout, { images }) {
	for (const item of layout.items) {
		if (item.type === 'scene') ctx.drawImage(cachedScene(item, layout.height), 0, 0);
		else if (item.type === 'rect') drawRect(ctx, item);
		else if (item.type === 'text') drawText(ctx, item);
		else if (item.type === 'avatar') drawAvatar(ctx, item, images);
		else {
			const image = images.get(item.type);
			if (image) ctx.drawImage(image, item.x, item.y, item.w, item.h);
		}
	}
}
