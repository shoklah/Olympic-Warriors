import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SectionTabs from './SectionTabs.svelte';
import { renderWith } from '$lib/test-utils';

const tabs = [
	{ href: '?', label: 'Profile', current: false },
	{ href: '?tab=badges', label: 'Badges', current: true }
];

describe('SectionTabs', () => {
	it('names its navigation by label and marks the current tab', () => {
		renderWith(SectionTabs, { label: 'Profile sections', tabs });

		const nav = screen.getByRole('navigation', { name: 'Profile sections' });
		const [first, second] = nav.querySelectorAll('a');
		expect(first).toHaveAttribute('href', '?');
		expect(first).not.toHaveAttribute('aria-current');
		expect(second).toHaveAttribute('aria-current', 'page');
	});

	it('keeps scroll and focus on every tab', () => {
		renderWith(SectionTabs, { label: 'Profile sections', tabs });

		for (const link of screen.getAllByRole('link')) {
			expect(link).toHaveAttribute('data-sveltekit-noscroll');
			expect(link).toHaveAttribute('data-sveltekit-keepfocus');
			expect(link).toHaveAttribute('data-slot', 'tab');
		}
	});
});
