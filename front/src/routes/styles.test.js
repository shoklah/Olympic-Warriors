import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Vitest runs from the front root; import.meta.url is a Vite URL here, not file://.
const css = readFileSync('src/routes/styles.css', 'utf8');
const theme = readFileSync('src/routes/themes/synthwave.css', 'utf8');

/** The custom properties declared in the one rule of `source` whose selector is exactly `selector`. */
const tokens = (source, selector) => {
	const at = source.indexOf(`${selector} {`);
	expect(at, `no rule for ${selector}`).toBeGreaterThan(-1);
	const body = source.slice(source.indexOf('{', at) + 1, source.indexOf('}', at));
	return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};

const synthwave = tokens(theme, ':root');

/** Every `.svelte` file under src as [path, source], read once. */
const svelteSources = readdirSync('src', { recursive: true })
	.map((path) => path.replaceAll('\\', '/'))
	.filter((path) => path.endsWith('.svelte'))
	.map((path) => [path, readFileSync(`src/${path}`, 'utf8')]);

/** The paths of the `.svelte` files whose source `test` accepts. */
const svelteWhere = (test) => svelteSources.filter(([, source]) => test(source)).map(([path]) => path);

/** WCAG 2 contrast ratio of two `#rrggbb` colours. */
const contrast = (a, b) => {
	const luminance = (hex) => {
		const [r, g, b] = [1, 3, 5]
			.map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
			.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

describe('the Synthwave theme', () => {
	it('comes first in styles.css', () => {
		expect(css.trimStart().startsWith("@import './themes/synthwave.css';")).toBe(true);
	});

	it('declares the colour roles of DESIGN.md', () => {
		expect(synthwave).toMatchObject({
			'--primary': '#ffb347',
			'--on-primary': '#07040a',
			'--bg': '#07040a',
			'--bg-raised': '#110a12',
			'--bg-sunken': '#05030a',
			'--panel': 'rgba(7, 4, 10, 0.86)',
			'--scrim': 'rgba(0, 0, 0, 0.6)',
			'--line': 'rgba(255, 150, 60, 0.22)',
			'--line-strong': 'rgba(255, 150, 60, 0.5)',
			'--ink': '#fff7dc',
			'--text': '#f9f3c1',
			'--muted': '#cfac7e',
			'--faint': '#a3845f',
			'--ghost': '#5d4a36',
			'--accent': '#f9f3c1',
			'--hot': '#ff7b1c',
			'--gold': '#ffd166',
			'--silver': '#ece8d8',
			'--bronze': '#ff9447',
			'--win': '#8ee08a',
			'--loss': '#ff6b8b',
			'--todo': '#5cc8ff'
		});
	});

	const surfaces = ['--bg', '--bg-raised', '--bg-sunken'];

	// Body-size text: headings, body, links, secondary lines, medals and outcomes.
	it.each(['--ink', '--text', '--accent', '--muted', '--gold', '--silver', '--bronze', '--win', '--loss', '--todo'])(
		'%s reads at 4.5:1 on every surface',
		(token) => {
			for (const surface of surfaces) {
				expect(contrast(synthwave[token], synthwave[surface]), `${token} on ${surface}`).toBeGreaterThanOrEqual(4.5);
			}
		}
	);

	it('--faint, large text only, reads at 3:1 on every surface', () => {
		for (const surface of surfaces) {
			expect(contrast(synthwave['--faint'], synthwave[surface]), surface).toBeGreaterThanOrEqual(3);
		}
	});

	it('--on-primary reads at 4.5:1 on a --primary fill (the filled buttons)', () => {
		expect(contrast(synthwave['--on-primary'], synthwave['--primary'])).toBeGreaterThanOrEqual(4.5);
	});

	// DESIGN.md's theme contract: a theme defines the type of h1, h2, labels and figures.
	it.each(['h1', 'h2', '.label', '.num'])('leaves the type of %s to the theme stylesheet', (selector) => {
		expect(() => rule(selector), `styles.css still styles ${selector}`).toThrow();
		expect(rule(selector, theme)).toMatch(/font-/);
	});

	// Orbitron 900 at 2.8rem is wider than the 343px phone column for « Classement ».
	it('sets h1 at 2.5rem below 600px', () => {
		const phone = theme.slice(theme.indexOf('@media (max-width: 599.98px)'));
		expect(rule('h1', phone)).toMatch(/font-size:\s*2\.5rem;/);
	});

	// Monoton's own space is 0.15em, under its wide letters « PAR ÉPREUVE » reads as one word.
	it('spaces the words of h2 apart', () => {
		const [, spacing] = rule('h2', theme).match(/word-spacing:\s*([\d.]+)em;/) ?? [];
		expect(Number(spacing)).toBeGreaterThanOrEqual(0.25);
	});

	// The fixed sun's crescent can sit behind a heading at any width (a long h1 at 1440 too).
	it('rims h1 and h2 in --bg at every width, against the sun', () => {
		expect(rule('h1', theme)).toMatch(/filter:\s*drop-shadow\(0 0 2px var\(--bg\)\)/);
		expect(rule('h2', theme)).toMatch(/text-shadow:\s*0 0 2px var\(--bg\)/);
	});

	// Orbitron has no tabular figures: a column of numbers is set in the body face.
	it('sets figures (.num) in Jost 600 with tabular figures', () => {
		const num = rule('.num', theme);
		expect(num).toMatch(/font-family:\s*var\(--font-body\);/);
		expect(num).toMatch(/font-weight:\s*600;/);
		expect(num).toMatch(/font-variant-numeric:\s*tabular-nums;/);
	});

	// DESIGN.md's theme contract: a theme defines the panel's glow, which states glow and the tab bar's fill.
	it('declares the glow and surface tokens of DESIGN.md', () => {
		expect(synthwave).toMatchObject({
			'--glow-panel': '0 0 0 1px rgba(255, 123, 28, 0.25), 0 0 40px rgba(255, 123, 28, 0.18)',
			'--glow-current': '0 0 10px rgba(255, 180, 60, 0.7)',
			'--glow-tabbar': '0 -6px 20px rgba(255, 123, 28, 0.15)',
			'--tabbar-fill': 'rgba(7, 4, 10, 0.92)',
			'--tile-fill': 'rgba(7, 4, 10, 0.8)',
			'--glow-tile': '0 0 18px rgba(255, 170, 60, 0.9)',
			'--glow-tile-hover': '0 0 12px rgba(255, 150, 60, 0.5)',
			'--glow-ring': '0 0 14px rgba(255, 150, 60, 0.7), inset 0 0 10px rgba(255, 150, 60, 0.5)',
			'--glow-score': '0 0 10px rgba(255, 180, 60, 0.8)'
		});
	});

	// Components and pages read those tokens rather than writing the values out. Scene.svelte
	// alone keeps the approved prototype's scene colours (CLAUDE.md, Code conventions).
	it.each(
		readdirSync('src', { recursive: true })
			.map((path) => path.replaceAll('\\', '/'))
			.filter((path) => path.endsWith('.svelte') && path !== 'lib/components/Scene.svelte')
	)(
		'%s writes no colour of its own',
		(path) => {
			expect(readFileSync(`src/${path}`, 'utf8')).not.toMatch(/rgba?\(|#[0-9a-f]{3,8}\b/i);
		}
	);

	// Focus rings are cream (--accent) everywhere; amber marks a focused field's own edge only.
	it('rings keyboard focus in --accent, never in amber', () => {
		const amberRings = readdirSync('src', { recursive: true })
			.map((path) => path.replaceAll('\\', '/'))
			.filter((path) => path.endsWith('.svelte'))
			.filter((path) => /outline:[^;]*var\(--primary\)/.test(readFileSync(`src/${path}`, 'utf8')));
		expect(amberRings).toEqual([]);
	});

	// DESIGN.md's motion setting: with motion off the winner's glow is steady, so the gold rank
	// glows at rest and the gated pulse only animates on top of it.
	it('glows the gold rank at rest, outside the motion gate', () => {
		expect(synthwave['--glow-rank']).toBe('0 0 14px rgba(255, 210, 100, 0.9)');
		const medal = readFileSync('src/lib/components/MedalRank.svelte', 'utf8');
		expect(rule('.gold', medal)).toMatch(/text-shadow:\s*var\(--glow-rank\);/);
	});

	it('has one polarity: no block overrides the root tokens', () => {
		expect(css + theme).not.toMatch(/:root\[/);
	});
});

describe('white SVG icons', () => {
	const count = (source, pattern) => source.match(pattern)?.length ?? 0;
	const files = readdirSync('src', { recursive: true })
		// Forward slashes on every platform, so the test names read the same on Windows.
		.map((path) => path.replaceAll('\\', '/'))
		.filter((path) => path.endsWith('.svelte'))
		.map((path) => [path, readFileSync(`src/${path}`, 'utf8')])
		.filter(([, source]) => /badgeGlyph\(/.test(source));

	it('are found', () => {
		expect(files.length).toBeGreaterThan(0);
	});

	// Badge glyphs are white (the discipline icons carry their own colours): each takes the theme's filter.
	// One filter rule per icon image at least, so a second image in a file cannot ride on
	// the first one's rule; two images sharing one selector need the rule written twice.
	it.each(files)('%s filters each of them through the theme', (_path, source) => {
		const images = count(source, /<img\b[^>]*\bbadgeGlyph\(/g);
		expect(images).toBeGreaterThan(0);
		expect(count(source, /filter: var\(--icon-filter/g)).toBeGreaterThanOrEqual(images);
	});
});

/** The declarations of the first rule of `source` whose selector list is exactly `selector`. */
const rule = (selector, source = css) => {
	const at = source.search(new RegExp(`(^|\\n)\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{`));
	expect(at, `no rule for ${selector}`).toBeGreaterThan(-1);
	return source.slice(source.indexOf('{', at) + 1, source.indexOf('}', at));
};

/** Every selector of `source`, at-rules' inner rules included, one per comma-separated part. */
const ruleSelectors = (source) =>
	[...source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{/g)]
		.map((m) => m[1].trim())
		.filter((head) => !head.startsWith('@'))
		.flatMap((head) => head.split(/,(?![^(]*\))/).map((part) => part.trim().replace(/\s+/g, ' ')));

/** [ids, classes, types] of a selector; `:where(...)` counts nothing, `:not`/`:is` count their arguments. */
const specificity = (selector) => {
	let rest = selector;
	for (let at = rest.indexOf(':where('); at !== -1; at = rest.indexOf(':where(')) {
		let depth = 0;
		let end = at + ':where'.length;
		for (; end < rest.length; end++) {
			if (rest[end] === '(') depth++;
			else if (rest[end] === ')' && --depth === 0) break;
		}
		rest = rest.slice(0, at) + rest.slice(end + 1);
	}
	rest = rest.replace(/::[\w-]+/g, '');
	const count = (pattern) => rest.match(pattern)?.length ?? 0;
	return [count(/#[\w-]+/g), count(/\.[\w-]+|\[[^\]]*\]|:(?!not\(|is\()[\w-]+/g), count(/(^|[\s>+~(,])[a-z][\w-]*/gi)];
};

// Hugo, 2026-09-24: no underline at rest on links among text; the underline shows on hover
// and keyboard focus only. A known WCAG 1.4.1 gap on touch screens, documented in the
// accent cues spec.
describe('links among text (.quiet-link)', () => {
	it('carry no underline at rest', () => {
		expect(rule('.quiet-link')).toMatch(/text-decoration:\s*none;/);
	});

	it('show an accent underline on hover and keyboard focus', () => {
		const shown = rule('.quiet-link:hover,\n.quiet-link:focus-visible');
		expect(shown).toMatch(/text-decoration:\s*underline;/);
		expect(shown).toMatch(/text-decoration-color:\s*var\(--accent\);/);
	});
});

// A selector declared twice at the top level of one style block: the later copy silently wins.
describe('component style blocks', () => {
	/** The selectors of the rules outside any at-rule in `css`, in order. */
	const topLevelSelectors = (source) => {
		const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
		const selectors = [];
		let depth = 0;
		let start = 0;
		let atRule = 0; // depth + 1 while inside an at-rule block
		for (let i = 0; i < css.length; i++) {
			if (css[i] === '{') {
				const head = css.slice(start, i).trim();
				if (depth === 0 && head.startsWith('@')) atRule = 1;
				else if (depth === 0) selectors.push(head.replace(/\s+/g, ' '));
				depth++;
				start = i + 1;
			} else if (css[i] === '}') {
				depth--;
				if (depth === 0) atRule = 0;
				start = i + 1;
			} else if (css[i] === ';' && depth === atRule) {
				start = i + 1;
			}
		}
		return selectors;
	};

	const files = readdirSync('src', { recursive: true })
		.map((path) => path.replaceAll('\\', '/'))
		.filter((path) => path.endsWith('.svelte'))
		.map((path) => [path, readFileSync(`src/${path}`, 'utf8').match(/<style>([\s\S]*?)<\/style>/)?.[1]])
		.filter(([, css]) => css);

	// A button locked by `aria-disabled` while a request runs (focus stays on it), like the announce
	// page's downloads, never lights up under the pointer, nor does a `:disabled` one.
	it('the theme button never lights up when disabled', () => {
		const hovers = ruleSelectors(theme).filter((s) => s.startsWith('.button') && s.includes(':hover'));
		expect(hovers).toHaveLength(2);
		expect(hovers.filter((s) => !s.includes(":not(:disabled, [aria-disabled='true'])"))).toEqual([]);
		const [outlined] = hovers.filter((s) => !s.includes('.button:where(.primary)'));
		expect(outlined).toContain(':not(.primary)');
		const filled = rule(hovers.find((s) => s.includes('.button:where(.primary)')), theme);
		expect(filled).toMatch(/opacity:/);
		expect(filled).not.toMatch(/(^|[\s;])color:/);
	});

	// A link drawn as a button never takes the global link underline on hover.
	it('underlines no link drawn as a button', () => {
		expect(rule('a:where(:not(.button)):hover')).toMatch(/text-decoration:\s*underline;/);
		expect(() => rule('a:hover')).toThrow();
	});

	// The shared rules wrap their states in :where(), so any component's scoped rule (0,2,0 at
	// least) beats them whatever the order the stylesheets load in.
	it('shared rules stay at 0,1,0', () => {
		const shared = [theme, css]
			.flatMap(ruleSelectors)
			.filter((s) => /^\.(button|panel|meter|sheet|field|ranked-value)\b/.test(s) || s.includes('.ranked-value'));
		expect(shared.some((s) => s.startsWith('.button'))).toBe(true);
		for (const selector of shared) expect(specificity(selector), selector).toEqual([0, 1, 0]);
	});

	// A zero stays muted in the winner's row too: the zero rule, at the gold rule's 0,1,0, comes
	// after it, so the shared zero rule needs no scoped copy.
	it('the gold value yields to a zero', () => {
		const gold = theme.indexOf(':where(.ranked-row.gold) .ranked-value {');
		const zero = theme.indexOf('.ranked-value:where(.zero) {');
		expect(gold).toBeGreaterThan(-1);
		expect(zero).toBeGreaterThan(gold);
		expect(rule('.ranked-value:where(.zero)', theme)).toMatch(/text-shadow:\s*none;/);
	});

	// A refused field keeps its loss edge when focused: the refusal comes after the focus.
	it('the field refusal wins over its focus', () => {
		expect(rule('.field', theme)).toMatch(/border-bottom:\s*2px solid var\(--line-strong\)/);
		const focus = theme.indexOf('.field:where(:focus-visible) {');
		const refused = theme.indexOf(".field:where([aria-invalid='true']) {");
		expect(focus).toBeGreaterThan(-1);
		expect(refused).toBeGreaterThan(focus);
	});

	// The theme draws the focus ring and a text field's focus once; a component keeps only
	// what differs. A selector whose focused element is not its subject (`:focus-visible + label`,
	// `:focus-visible::after`) is not a copy: the theme's rule never reaches that element.
	it('no component repeats the theme focus ring', () => {
		const declarations = (body) =>
			body
				.replace(/\/\*[\s\S]*?\*\//g, '')
				.split(';')
				.map((d) => d.trim().replace(/\s+/g, ' '))
				.filter(Boolean)
				.sort()
				.join('; ');
		const shared = [rule(':focus-visible', theme), rule('.field:where(:focus-visible)', theme)].map(declarations);
		const copies = files.flatMap(([path, css]) =>
			[...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]*:focus-visible[^{};]*)\{([^{}]*)\}/g)]
				.filter(([, selector]) => selector.split(/,(?![^(]*\))/).some((part) => part.trim().endsWith(':focus-visible')))
				.filter(([, , body]) => shared.includes(declarations(body)))
				.map(([, selector]) => `${path}: ${selector.trim().replace(/\s+/g, ' ')}`)
		);
		expect(copies).toEqual([]);
	});

	// The panel's glow and the panel-over-text fill are written once, in the theme: a component
	// takes `.panel` (or `var(--panel-over-text)`) and keeps only what differs.
	it('the panel recipe lives in the theme', () => {
		expect(rule('.panel', theme)).toMatch(/box-shadow:\s*var\(--glow-panel\);/);
		expect(synthwave['--panel-over-text']).toBe('linear-gradient(var(--panel), var(--panel)), var(--bg)');
		expect(svelteWhere((source) => /var\(--glow-panel\)|linear-gradient\(var\(--panel\), var\(--panel\)\)/.test(source))).toEqual([]);
	});

	// A list of result rows takes the theme's ranked-row rules: the hover, the value's colour,
	// the winner's gold glow and the muted zero are written once, in the theme.
	it('the ranked-row recipe lives in the theme', () => {
		expect(rule('.ranked-row:where(:hover)', theme)).toMatch(/background:\s*var\(--row-hover\);/);
		expect(rule(':where(.ranked-row.gold) .ranked-value', theme)).toMatch(/text-shadow:\s*var\(--glow-value\);/);
		const ranked = [
			'routes/[year=year]/ranking/+page.svelte',
			'routes/[year=year]/disciplines/[id]/+page.svelte',
			'routes/players/+page.svelte',
			'lib/components/AllTimeTable.svelte'
		];
		const sources = new Map(svelteSources);
		expect([...sources.keys()]).toEqual(expect.arrayContaining(ranked));
		expect(svelteWhere((source) => source.includes('var(--glow-value)'))).toEqual([]);
		expect(ranked.filter((path) => sources.get(path).includes('var(--row-hover)'))).toEqual([]);
		expect(ranked.filter((path) => /\.zero\s*\{/.test(sources.get(path)))).toEqual([]);
	});

	// A title shrinking to its longest word (`--chars`) takes `.fit-title`: the formula is written
	// once, in styles.css.
	it('the fitted title lives in styles.css', () => {
		expect(rule('.fit-title')).toMatch(/font-size:\s*min\(1em, 100cqi \/ var\(--chars\) \/ 0\.85\);/);
		expect(svelteWhere((source) => source.includes('var(--chars)'))).toEqual([]);
	});

	// `.field` is the theme's text-field class only; a label-and-input wrapper is `.entry`.
	it('puts the theme field class on inputs only', () => {
		const others = svelteSources.flatMap(([path, source]) =>
			[...source.matchAll(/class="[^"]*\bfield\b[^"]*"/g)]
				.map((m) => source.slice(0, m.index).match(/<([\w-]+)[^<]*$/)[1])
				.filter((tag) => tag !== 'input')
				.map((tag) => `${path}: <${tag}>`)
		);
		expect(others).toEqual([]);
	});

	it.each(files)('%s declares each top-level selector once', (_path, css) => {
		const selectors = topLevelSelectors(css);
		expect(selectors.filter((s, i) => selectors.indexOf(s) !== i)).toEqual([]);
	});
});
