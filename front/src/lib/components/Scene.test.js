import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Scene from './Scene.svelte';

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex], [contenteditable]';

describe('Scene', () => {
	it('is hidden from assistive technology and holds nothing focusable', () => {
		const { container } = render(Scene, { variant: 'standard' });
		const scene = container.querySelector('[data-variant]');

		expect(scene).toHaveAttribute('aria-hidden', 'true');
		expect(scene).toHaveAttribute('data-variant', 'standard');
		expect(scene.querySelectorAll(FOCUSABLE)).toHaveLength(0);
	});

	it('masks the sun with one rect per band gap, each carrying its drift', () => {
		const { container } = render(Scene, { variant: 'large' });
		const bands = container.querySelectorAll('mask [data-band]');

		expect(bands).toHaveLength(9);
		for (const name of ['--y0', '--h0', '--y1', '--h1']) {
			expect(bands[0].style.getPropertyValue(name), name).not.toBe('');
		}
	});
});
