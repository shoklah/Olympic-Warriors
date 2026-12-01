import { render } from '@testing-library/svelte';
import { describe, expect, it, test } from 'vitest';
import Scene from './components/Scene.svelte';
import { SITE_SUN_STOPS, sunBands } from './scene.js';

describe('sunBands', () => {
	const bands = sunBands();

	it('gives one gap per band from the middle down, 9 at 16 bands a sun', () => {
		expect(bands).toHaveLength(9);
		const last = bands.at(-1);
		expect(last.y + last.h).toBeGreaterThanOrEqual(1);
	});

	it('starts with hairline gaps that widen downwards', () => {
		expect(bands[0].h).toBeCloseTo(0.06 / 16);
		expect(bands[1].h).toBeCloseTo(0.14 / 16);
	});

	it('puts each gap at the bottom of its band', () => {
		expect(bands[0].y + bands[0].h).toBeCloseTo(0.46 + 1 / 16);
	});

	it('drifts each gap to where the next one starts', () => {
		for (let k = 0; k < bands.length - 1; k++) {
			expect(bands[k].h1, `h1 of ${k}`).toBeCloseTo(bands[k + 1].h);
			expect(bands[k].y1, `y1 of ${k}`).toBeCloseTo(bands[k + 1].y);
		}
	});

	it('caps a gap at three quarters of its band', () => {
		for (const { h, h1 } of bands) {
			expect(h).toBeLessThanOrEqual(0.75 / 16 + 1e-12);
			expect(h1).toBeLessThanOrEqual(0.75 / 16 + 1e-12);
		}
	});
});

test('Scene draws the site sun stops', () => {
	const { container } = render(Scene);
	const stops = [...container.querySelectorAll('stop')].map((stop) => [
		Number(stop.getAttribute('offset')),
		stop.getAttribute('stop-color')
	]);
	expect(stops).toEqual(SITE_SUN_STOPS);
});
