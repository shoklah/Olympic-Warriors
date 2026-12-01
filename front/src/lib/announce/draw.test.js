import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearSceneCache, drawLayout } from './draw.js';
import { PALETTE } from './palette.js';

/** What the fake context's gradient factories return (jsdom has no CanvasGradient). */
class FakeGradient {
	constructor(kind, args) {
		this.kind = kind;
		this.args = args;
		this.stops = [];
	}
	addColorStop(offset, color) {
		this.stops.push([offset, color]);
	}
}

/** A 2D context that records what is drawn. */
function fakeContext() {
	const calls = [];
	const ctx = new Proxy(
		{ font: '', fillStyle: '', strokeStyle: '', lineWidth: 0, textAlign: '', textBaseline: '' },
		{
			get: (target, key) =>
				key in target
					? target[key]
					: (...args) => {
							// a real canvas throws on a negative radius
							if (key === 'arc' && args[2] < 0) throw new DOMException('negative radius', 'IndexSizeError');
							calls.push([key, ...args]);
							// createLinearGradient and createRadialGradient: a gradient that records its stops
							if (key.startsWith('create')) return new FakeGradient(key, args);
						},
			set: (target, key, value) => ((target[key] = value), calls.push(['set', key, value]), true)
		}
	);
	return { ctx, calls, drawn: (name) => calls.filter(([k]) => k === name) };
}

const image = { width: 128, height: 128 };
const layout = (items) => ({ width: 100, height: 100, items });
const avatarItem = (photo) => ({ type: 'avatar', x: 10, y: 20, size: 60, player: { first_name: 'Ana', last_name: 'Lopez', photo } });
const textItem = { type: 'text', x: 5, y: 9, text: 'Aigles', family: 'display', weight: 900, size: 64, color: 'ink', align: 'center' };
const sceneItem = { type: 'scene', width: 1080, horizon: 470, sun: { cx: 590, d: 310 }, disc: { cx: 540, cy: 290, r: 140 }, glow: { cx: 590, cy: 320, r: 400 } };

describe('drawLayout', () => {
	let scene;
	let createCanvas;

	// jsdom has no canvas: the scene is drawn into a stubbed offscreen canvas recording on `scene`.
	beforeEach(() => {
		clearSceneCache();
		scene = fakeContext();
		const create = document.createElement.bind(document);
		createCanvas = vi.fn(() => ({ width: 0, height: 0, getContext: () => scene.ctx }));
		vi.spyOn(document, 'createElement').mockImplementation((tag) => (tag === 'canvas' ? createCanvas() : create(tag)));
		return () => vi.restoreAllMocks();
	});

	it('fills rects with the palette colour, rounded when asked, with a stroke', () => {
		const { ctx, calls, drawn } = fakeContext();

		drawLayout(ctx, layout([{ type: 'rect', x: 1, y: 2, w: 30, h: 40, fill: 'raised', stroke: 'line', radius: 8 }]), { images: new Map() });

		expect(calls.some(([k, key, v]) => k === 'set' && key === 'fillStyle' && v === PALETTE.raised)).toBe(true);
		expect(drawn('fill').length).toBe(1);
		expect(drawn('stroke').length).toBe(1);
	});

	it('writes texts with the font, colour and alignment of the item', () => {
		const { ctx, calls, drawn } = fakeContext();

		drawLayout(ctx, layout([textItem]), { images: new Map() });

		expect(drawn('fillText')).toEqual([['fillText', 'Aigles', 5, 9]]);
		expect(calls).toContainEqual(['set', 'font', '900 64px Orbitron, sans-serif']);
		expect(calls).toContainEqual(['set', 'fillStyle', PALETTE.ink]);
		expect(calls).toContainEqual(['set', 'textAlign', 'center']);
	});

	it('draws the logo when loaded and skips it when not', () => {
		const items = [{ type: 'logo', x: 1, y: 2, w: 10, h: 12 }];
		const withImages = fakeContext();
		const without = fakeContext();

		drawLayout(withImages.ctx, layout(items), { images: new Map([['logo', image]]) });
		drawLayout(without.ctx, layout(items), { images: new Map() });

		expect(withImages.drawn('drawImage')).toHaveLength(1);
		expect(without.drawn('drawImage')).toHaveLength(0);
	});

	it('clips a player photo to a circle', () => {
		const { ctx, calls, drawn } = fakeContext();

		drawLayout(ctx, layout([avatarItem('/media/avatars/1-sm.webp')]), { images: new Map([['/media/avatars/1-sm.webp', image]]) });

		expect(drawn('clip')).toHaveLength(1);
		expect(drawn('drawImage')).toEqual([['drawImage', image, 10, 20, 60, 60]]);
		expect(calls).toContainEqual(['set', 'imageSmoothingQuality', 'high']);
	});

	it('draws the initials on a round when there is no photo, or the photo did not load', () => {
		for (const [photo, images] of [[null, new Map()], ['/media/avatars/missing.webp', new Map()]]) {
			const { ctx, drawn } = fakeContext();

			drawLayout(ctx, layout([avatarItem(photo)]), { images });

			expect(drawn('drawImage')).toHaveLength(0);
			expect(drawn('fillText').map(([, t]) => t)).toEqual(['AL']);
			expect(drawn('arc').length).toBeGreaterThan(0);
		}
	});

	it('skips an avatar of size 0 or less instead of throwing', () => {
		const { ctx, drawn } = fakeContext();
		const items = [0, -5].map((size) => ({ ...avatarItem(null), size }));

		expect(() => drawLayout(ctx, layout(items), { images: new Map() })).not.toThrow();
		expect(drawn('arc')).toHaveLength(0);
	});

	it('fills a gradient text with the sunset gradient, from its top to its baseline', () => {
		const { ctx, calls, drawn } = fakeContext();

		drawLayout(ctx, layout([{ ...textItem, gradient: 'sunset' }]), { images: new Map() });

		const fill = calls.find(([k, key]) => k === 'set' && key === 'fillStyle')[2];
		expect(fill).toBeInstanceOf(FakeGradient);
		expect(fill.args).toEqual([0, 9 - 64, 0, 9]);
		expect(fill.stops).toEqual([[0, '#fffbe8'], [0.45, '#ffd166'], [1, '#ff8a2a']]);
		expect(calls).toContainEqual(['set', 'shadowBlur', 64 * 0.3]);
		expect(drawn('fillText')).toEqual([['fillText', 'Aigles', 5, 9]]);
	});

	it('draws a dark halo under a gradient text with a halo, then the gradient over it', () => {
		const { ctx, calls, drawn } = fakeContext();

		drawLayout(ctx, layout([{ ...textItem, gradient: 'sunset', halo: true }]), { images: new Map() });

		expect(drawn('strokeText')).toEqual([['strokeText', 'Aigles', 5, 9]]);
		const stroke = calls.findIndex(([k]) => k === 'strokeText');
		const fill = calls.findIndex(([k]) => k === 'fillText');
		expect(stroke).toBeLessThan(fill);
		const strokeStyle = calls.findLast(([k, key], i) => i < stroke && k === 'set' && key === 'strokeStyle')[2];
		expect(strokeStyle).toBe(PALETTE.bg);
		const fillStyle = calls.findLast(([k, key], i) => i < fill && k === 'set' && key === 'fillStyle')[2];
		expect(fillStyle).toBeInstanceOf(FakeGradient);
	});

	it('draws the scene: sky, sun clipped to its round, the disc, the grid clipped below the horizon', () => {
		const { ctx, drawn } = fakeContext();

		drawLayout(ctx, { width: 1080, height: 1080, items: [sceneItem] }, { images: new Map() });

		expect(scene.drawn('arc').map(([, x, y, r]) => [x, y, r])).toEqual(expect.arrayContaining([[590, 470 - 155, 155], [540, 290, 140]]));
		expect(scene.drawn('clip')).toHaveLength(2); // the sun's round, the ground
		expect(scene.drawn('fill').length).toBeGreaterThan(0);
		expect(scene.drawn('createRadialGradient')).toHaveLength(1);
		expect(scene.drawn('save')).toHaveLength(scene.drawn('restore').length);
		const [canvas] = createCanvas.mock.results.map((r) => r.value);
		expect([canvas.width, canvas.height]).toEqual([1080, 1080]);
		expect(drawn('drawImage')).toEqual([['drawImage', canvas, 0, 0]]);
	});

	it('the grid is stroked as one path', () => {
		drawLayout(fakeContext().ctx, { width: 1080, height: 1080, items: [sceneItem] }, { images: new Map() });

		const clip = scene.calls.findLastIndex(([k]) => k === 'clip');
		const restore = scene.calls.findIndex(([k], i) => i > clip && k === 'restore');
		expect(scene.calls.slice(clip, restore).filter(([k]) => k === 'stroke')).toHaveLength(1);
	});

	it('two cards with the same scene draw it once', () => {
		const { ctx, drawn } = fakeContext();

		drawLayout(ctx, { width: 1080, height: 1080, items: [sceneItem] }, { images: new Map() });
		drawLayout(ctx, { width: 1080, height: 1080, items: [{ ...sceneItem }] }, { images: new Map() });

		expect(createCanvas).toHaveBeenCalledTimes(1);
		expect(drawn('drawImage')).toHaveLength(2);
	});

	it('scenes differing in bottom are drawn apart', () => {
		drawLayout(fakeContext().ctx, { width: 1080, height: 1080, items: [sceneItem] }, { images: new Map() });
		drawLayout(fakeContext().ctx, { width: 1080, height: 1200, items: [sceneItem] }, { images: new Map() });

		expect(createCanvas).toHaveBeenCalledTimes(2);
	});

	it('does not throw on an empty layout', () => {
		expect(() => drawLayout(fakeContext().ctx, layout([]), { images: new Map() })).not.toThrow();
	});
});
