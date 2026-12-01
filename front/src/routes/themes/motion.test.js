import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// DESIGN.md's motion setting: every animation of the theme sits behind one gate, so motion
// off (or the device's reduced motion) leaves the page in its final, static state.
const GATE = '@media (prefers-reduced-motion: no-preference)';
const PREFIX = ":root:not([data-motion='off'])";
const ANIMATION = /(^|[;{\s])animation(-name)?\s*:\s*([^;}]*)/g;

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Index of the `}` closing the block whose `{` is at `open`. */
function closing(css, open) {
	let depth = 0;
	for (let i = open; i < css.length; i++) {
		if (css[i] === '{') depth++;
		if (css[i] === '}' && --depth === 0) return i;
	}
	throw new Error('unbalanced braces');
}

/** The `prelude { body }` rules at the top level of `css`. */
function rules(css) {
	const found = [];
	let at = 0;
	while (css.indexOf('{', at) !== -1) {
		const open = css.indexOf('{', at);
		const end = closing(css, open);
		found.push({ prelude: css.slice(at, open).trim(), body: css.slice(open + 1, end) });
		at = end + 1;
	}
	return found;
}

/** Every selector of the gated block's rules, an `@supports` looked into, a `@keyframes` skipped. */
function gatedSelectors(body) {
	return rules(body).flatMap(({ prelude, body: inner }) => {
		if (prelude.startsWith('@keyframes')) return [];
		if (prelude.startsWith('@supports')) return gatedSelectors(inner);
		return prelude.split(',').map((s) => s.trim());
	});
}

const animations = (css) => [...css.matchAll(ANIMATION)].map((m) => m[3].trim());

function files(dir, keep) {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return files(path, keep);
		return keep(entry.name) ? [path] : [];
	});
}

const theme = stripComments(readFileSync('src/routes/themes/synthwave.css', 'utf8'));
const gateAt = theme.indexOf(GATE);
const gateOpen = theme.indexOf('{', gateAt);
const gateEnd = gateAt === -1 ? -1 : closing(theme, gateOpen);
const before = gateAt === -1 ? theme : theme.slice(0, gateAt);
const gated = gateAt === -1 ? '' : theme.slice(gateOpen + 1, gateEnd);

describe('the motion gate of synthwave.css', () => {
	it('has one gated block, at the end of the file', () => {
		expect(gateAt).not.toBe(-1);
		expect(theme.indexOf(GATE, gateAt + 1)).toBe(-1);
		expect(theme.slice(gateEnd + 1).trim()).toBe('');
	});

	it('keeps every keyframe and animation inside the gate', () => {
		expect(before).not.toMatch('@keyframes');
		expect(animations(before)).toEqual([]);
		expect(gated).toMatch('@keyframes');
		expect(animations(gated).length).toBeGreaterThan(0);
	});

	it('scopes every gated rule to motion on', () => {
		const selectors = gatedSelectors(gated);

		expect(selectors.length).toBeGreaterThan(0);
		for (const selector of selectors) expect(selector.startsWith(PREFIX), selector).toBe(true);
	});

	it('hides nothing outside the gate: the static state is the final one', () => {
		expect(before).not.toMatch(/opacity\s*:\s*0\s*[;}]/);
	});
});

describe('every other stylesheet', () => {
	const css = files('src', (name) => name.endsWith('.css')).filter((path) => !path.endsWith('synthwave.css'));
	const svelte = files('src', (name) => name.endsWith('.svelte'));
	const styles = [
		...css.map((path) => [path, readFileSync(path, 'utf8')]),
		...svelte.map((path) => [
			path,
			[...readFileSync(path, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n')
		])
	].map(([path, text]) => [path, stripComments(text)]);

	it('animates nothing: the theme owns the motion', () => {
		for (const [path, text] of styles) {
			expect(text, path).not.toMatch('@keyframes');
			for (const value of animations(text)) expect(value, path).toBe('none');
		}
	});
});

/** The gated style rules (an `@supports` looked into, a `@keyframes` skipped) running `name`. */
function animating(body, name) {
	return rules(body).flatMap(({ prelude, body: inner }) => {
		if (prelude.startsWith('@keyframes')) return [];
		if (prelude.startsWith('@supports')) return animating(inner, name);
		return new RegExp(`animation\\s*:\\s*${name}\\b`).test(inner)
			? [{ selectors: prelude.split(',').map((s) => s.trim()), body: inner }]
			: [];
	});
}

describe('the slots of the gated block', () => {
	it('ignites a figure in 0.7s (DESIGN.md)', () => {
		const [figure] = animating(gated, 'sw-ignite').filter((r) => r.selectors.some((s) => s.includes("'figure'")));

		expect(figure.body).toMatch(/animation\s*:\s*sw-ignite 0\.7s/);
	});

	it('leaves the headings of a working page still ([data-no-ambient])', () => {
		document.body.innerHTML = '<h2 id="free"></h2><div data-no-ambient><section><h2 id="work"></h2></section></div>';
		const selectors = animating(gated, 'sw-flicker').flatMap((r) => r.selectors);
		const stutters = (id) => selectors.some((s) => document.getElementById(id).matches(s));

		expect(stutters('free')).toBe(true);
		expect(stutters('work')).toBe(false);
		document.body.innerHTML = '';
	});

	it('marks the builder, the announce page and the player sheet as working pages', () => {
		for (const path of [
			'src/routes/[year=year]/builder/+page.svelte',
			'src/routes/[year=year]/announce/+page.svelte',
			'src/lib/components/builder/PlayerSheet.svelte'
		]) {
			expect(readFileSync(path, 'utf8'), path).toMatch('data-no-ambient');
		}
	});

	// Without it the theme's sweep falls back to the row's width and stops at the panel's padding.
	it('has the shared panel declare its side padding as --row-bleed, and every winner row sit on one', () => {
		const styles = readFileSync('src/routes/styles.css', 'utf8');
		expect(styles).toMatch('padding: 6px var(--row-bleed)');
		expect(styles.match(/--row-bleed: \d+px/g)).toHaveLength(2);
		for (const path of [
			'src/routes/[year=year]/ranking/+page.svelte',
			'src/routes/[year=year]/disciplines/[id]/+page.svelte',
			'src/routes/players/+page.svelte'
		]) {
			const source = readFileSync(path, 'utf8');
			expect(source, path).toMatch(' winner');
			expect(source, path).toMatch(/class="[^"]*\bpanel\b/);
			expect(source, path).not.toMatch('--row-bleed');
		}
	});
});
