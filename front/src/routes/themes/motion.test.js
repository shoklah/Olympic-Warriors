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
