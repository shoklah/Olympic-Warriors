# Synthwave consolidation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move each style recipe the Synthwave restyle copied into many components to one shared rule, and cut five paint costs, with no visible change.

**Architecture:**
- The look (fills, edges, radii, glows, label type, the focus ring) goes in `front/src/routes/themes/synthwave.css`.
- Structure every theme shares (padding, sizes, sheet placement, the fit formula) goes in `front/src/routes/styles.css`.
- Components keep only the declarations that differ from the shared rule.
- Guard tests in `routes/styles.test.js` fail when a recipe is copied back into a component.
- "No visible change" is proved by pixel-diffing screenshots of every changed screen against the base commit.

**Tech Stack:** SvelteKit 2 / Svelte 4 (plain JS), Vitest + @testing-library/svelte, Playwright through the ui kit's screens check, Python 3 + Pillow for the diff.

**Spec:** `docs/superpowers/specs/2026-12-01-synthwave-consolidation-design.md`. Read it with `DESIGN.md` and `front/src/routes/themes/synthwave.css`.

## Global Constraints

- No visible change. Every screen in `CLAUDE.md`'s ui `screens:` line diffs to zero changed pixels against base `0fd114b` at 375, 768 and 1440, viewport and full page. There are three allowed exceptions, all approved by the owner:
  - the announce page's canvases (Task 2), within the tolerance given there;
  - the focus ring on elements that had none (Task 6), which no screenshot shows;
  - `/players` rows past the 12th no longer animating in (Task 3), which no screenshot shows because animations are disabled.
- A shared rule's hover, focus and disabled selectors are wrapped in `:where(...)` so the whole rule stays at specificity `0,1,0`. A component's scoped rule (`0,2,0` or more) must always win, so a component that deviates keeps its look by keeping only its deviating declarations.
- When a component's copy is removed, it keeps every declaration that differs from the shared rule in value, plus any the shared rule lacks. Each implementer reports one line per copy: `identical` or `kept: <declarations>`.
- Svelte 4: a global class used only in markup needs no `:global()`. A scoped rule that targets it does: `.x :global(.panel)`.
- Never write to the dev database `mydb-dev`. Never touch the direction test site (port 5174, API 3004, DB 5440). Start no server: the session running the plan serves and captures.
- Every new or changed shared component updates its `/catalog` section in the same task (`## Code conventions` in `CLAUDE.md`).
- Each task adds its one-line `## Code conventions` entry in the root `CLAUDE.md`, saying where its rule lives.

## Review Focus

1. **Hover, focus and disabled states** are not in the screenshots. A removed copy whose hover or disabled colour differed from the shared rule would change silently. The reviewer reads each `kept:` line against the removed copy. Task 7's test pins the disabled-hover guard.
2. **Specificity.** A shared rule written as `.button:hover:not(:disabled)` (`0,3,0`) would beat a component's `.pill.svelte-x:hover` (`0,3,0`, later in source order). Task 7's test fails on any `synthwave.css` selector for `.button`, `.panel` or `.meter` above `0,1,0`.
3. **Phone widths.** Panel padding (4px 12px below 600px) and the bottom sheets at 375 are covered by the 375 captures, the dialogs through `/catalog?open=<Dialog>`.
4. **Pages outside the `screens:` list** that use a migrated recipe (`/register` states, the builder's apply step, `+error` with a 500) are covered only through their components. The diff runs over the whole list at the end (Task 10).
5. **The canvas cache** must key on everything `drawScene` reads (`width`, `horizon`, `sun`, `disc`, `glow`, `bottom`). Two layouts that differ in any of them draw two scenes; Task 2 pins this.

## Before Task 1 (the session running the plan, not an implementer)

- [ ] **Capture the base.** From a worktree of `0fd114b` with `front/node_modules` linked, serve on a free port with `npm run kit:serve -- --port <p>`. Then run:
  `node ~/.claude/kits/ui/checks/check-screens.mjs --base-url http://localhost:<p> --screens <the whole screens: line> --widths 375,768,1440 --capture-only --out ~/.claude/workflow-archive/2026-12-01-synthwave-consolidate-base`
  Stop the server.
- [ ] **Write the diff script** `~/.claude/workflow-archive/2026-12-01-synthwave-consolidate-base/screen-diff.py`, outside the repo:
  - Arguments: `base_dir new_dir [--tolerance N] [--only <glob>]`.
  - For every PNG in `new_dir` with a twin in `base_dir`, compare sizes, then count pixels whose channel difference exceeds `N` (default 0).
  - Print `file changed_pixels bbox` for each file that differs.
  - Exit 0 when none differs, 1 otherwise, 2 when a size differs or a twin is missing.
- **After each task:**
  1. Serve the task's worktree.
  2. Capture the task's **Screens** into `~/.claude/workflow-archive/<this run's ledger name>-kit/task-<N>` with `--capture-only`.
  3. Run `screen-diff.py <base> <task dir>`.
  4. Any difference goes back to the implementer as a failed check, except Task 2's announce captures, which run with `--tolerance` as Task 2 says.
  5. Then run the kit's normal screens check on the same screens.

---

### Task 1: Shared scene colours

**Kit:** ui
**Screens:** /, /2026, /2026/ranking, /2027/announce?as=organiser

**Files:**
- Modify: `front/src/lib/scene.js`
- Modify: `front/src/lib/components/Scene.svelte`
- Modify: `front/src/lib/announce/draw.js`
- Modify: `front/src/routes/themes/synthwave.css` (comment only)
- Test: `front/src/lib/scene.test.js`, `front/src/routes/styles.test.js`

**Interfaces:**
- Produces, in `$lib/scene.js`; each stop list is `[offset, colour][]` in the exact values used today:
  - `SITE_SUN_STOPS`: Scene's `[[0,'#fff3c4'],[0.3,'#ffd166'],[0.62,'#ff9a3c'],[1,'#ff6a1c']]`;
  - `IMAGE_SUN_STOPS`: draw.js's `[[0,'#fff3c4'],[0.35,<PALETTE.gold value>],[0.7,'#ff9a3c'],[1,'#ff6a1c']]`;
  - `SKY = { top: '#050208', dusk: '#12060e', horizon: '#3c1508' }`;
  - `SITE_GRID = 'rgba(255, 140, 40, 0.75)'` and `IMAGE_GRID = 'rgba(255, 123, 28, 0.75)'`;
  - `H1_SUNSET_STOPS = [[0,'#fffbe8'],[0.4,'#fffbe8'],[0.52,'#ffd166'],[0.7,'#ff8a2a'],[1,'#ffcf8a']]`, the h1's `linear-gradient(#fffbe8 0 40%, #ffd166 52%, #ff8a2a 70%, #ffcf8a)`;
  - `IMAGE_SUNSET_STOPS = [[0,'#fffbe8'],[0.45,<gold>],[1,'#ff8a2a']]`.
- Each pair keeps both values on purpose: each was approved on its own, the site's and the images'. A one-line comment above each pair says so.

- [ ] **Step 1: Write failing tests**
  - `scene.test.js`, `test('the site and the images keep their own approved sun stops')`: assert the four exported stop lists and `SKY`, `SITE_GRID`, `IMAGE_GRID` equal the values above.
  - `styles.test.js`, `test('the h1 sunset is H1_SUNSET_STOPS')`: read `themes/synthwave.css`, extract the `h1` `background: linear-gradient(...)`, and assert it equals the string built from `H1_SUNSET_STOPS`.
- [ ] **Step 2:** Run `npm test -- scene styles` from `front/`. Expect FAIL: the exports are missing.
- [ ] **Step 3: Implement.**
  - Export the constants.
  - `Scene.svelte` renders its `<stop>`s with `{#each SITE_SUN_STOPS as [offset, colour]}`. It sets `--sky-top`, `--sky-dusk`, `--sky-horizon` and `--grid-line` as inline style variables on `.scene`, read by `.sky` and `.grid` in place of the literals.
  - `draw.js` reads `IMAGE_SUN_STOPS`, `SKY`, `IMAGE_GRID` and `IMAGE_SUNSET_STOPS`.
  - Add a comment over the h1 gradient in `synthwave.css` naming `H1_SUNSET_STOPS`.
- [ ] **Step 4:** Run `npm test`. Expect PASS, `draw.test.js` included and unchanged.
- [ ] **Step 5: Commit** `[REFACTOR] scene colours in one module, site and image stops named`. The commit adds a `## Code conventions` line: « The scene's colours live in `$lib/scene.js` (site and image stops named apart) ».

### Task 2: Announce canvas cost

**Kit:** ui
**Screens:** /2027/announce?as=organiser
**Diff:** `screen-diff.py --tolerance 24` on this screen only. Report the changed-pixel count to the ledger; the owner accepted grid crossings changing slightly.

**Files:**
- Modify: `front/src/lib/announce/draw.js`
- Test: `front/src/lib/announce/draw.test.js`

**Interfaces:**
- Produces `drawLayout(ctx, layout)`, unchanged signature. A module-level cache `Map` keyed on `JSON.stringify({ width, horizon, sun, disc, glow, bottom })` holds an offscreen canvas (`document.createElement('canvas')`, or `OffscreenCanvas` when present). `export function clearSceneCache()` exists for tests.

- [ ] **Step 1: Write failing tests** in `draw.test.js`, using the file's existing recording context:
  - `test('the grid is stroked as one path')`: one `drawScene` records exactly one `stroke()` between the grid's `clip()` and its `restore()`.
  - `test('two cards with the same scene draw it once')`: after `clearSceneCache()`, draw two layouts with an equal `scene` item. Assert the scene's `arc` calls happen once and `drawImage` is called twice.
  - `test('scenes differing in bottom are drawn apart')`: covers Review Focus 5.
- [ ] **Step 2:** Run `npm test -- draw`. Expect FAIL.
- [ ] **Step 3: Implement.**
  - The grid loops add `moveTo`/`lineTo` to one `beginPath()` and stroke once.
  - `drawLayout`'s `scene` branch draws the scene into the cached canvas on a miss, then `drawImage`s it at `0,0`.
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[PERF] announce: grid in one stroke, scene drawn once per size`.

### Task 3: Paint costs of the sun and /players

**Kit:** ui; tags: motion
**Screens:** /, /2026, /2026/ranking, /players

**Files:**
- Modify: `front/src/lib/components/Scene.svelte`, the `.sun` rule
- Modify: `front/src/routes/players/+page.svelte`, the row's `data-slot` and `--i`
- Modify: `DESIGN.md`, the Performance floor paragraph
- Test: `front/src/routes/players/page.test.js`, `front/src/routes/themes/motion.test.js`

**Interfaces:**
- Produces `ENTER_ROWS = 12`, exported from `$lib/motion.js` and used by `/players`.

- [ ] **Step 1: Write failing tests.**
  - `players/page.test.js`, `test('only the first 12 rows enter')`: with a fixture of 14 people, rows 1 to 12 carry `data-slot` containing `list-enter` and their figure `figure`; rows 13 and 14 carry neither.
  - `motion.test.js`, `test('the sun paints on its own layer')`: read `Scene.svelte`'s `.sun` rule and assert it holds `will-change: transform` and `contain: paint`.
- [ ] **Step 2:** Run `npm test -- players motion`. Expect FAIL.
- [ ] **Step 3: Implement.**
  - Rows with `i >= ENTER_ROWS` get no `list-enter`/`figure` slot. Any other slot, such as `row` or `winner`, stays.
  - Add both declarations to `.sun`.
  - DESIGN.md's floor paragraph: « The hub's sun (480px, its own layer) is the floor's one exception, accepted by the owner on 2026-12-01; the real-phone check is still pending ».
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[PERF] sun on its own layer, /players animates its first 12 rows`.

### Task 4: Neon icons draw their geometry once

**Kit:** ui
**Screens:** /2026, /2026/disciplines, /2026/disciplines/10, /2026/ranking, /players/34

**Files:**
- Modify: every `front/src/lib/img/icons/*.svg`
- Create: `front/scripts/neon-use.mjs`, the one-off rewrite, kept so a new icon can go through it
- Test: `front/src/lib/icons.test.js`

**Interfaces:** none. The URLs, `iconFor` and the file names are unchanged.

- [ ] **Step 1: Write the failing test** in `icons.test.js`, `test('each neon icon writes its geometry once')`: for every file in `img/icons`, read it raw (`?raw` glob) and assert no `d="..."` value occurs more than once.
- [ ] **Step 2:** Run `npm test -- icons`. Expect FAIL.
- [ ] **Step 3: Implement** `node scripts/neon-use.mjs`.
  - Each icon repeats one shape group in its layers. The script moves that group into `<defs>` as `<g id="s">`.
  - Each layer becomes `<use href="#s"/>`, keeping that layer's own attributes (stroke, width, opacity, filter, transform).
  - Each layer's attributes stay on its wrapping `<g>`. That works because `<use>` inherits presentation attributes from its wrapper and the shapes set none themselves; if an icon's shapes set any, the script leaves that icon unchanged and reports it.
  - Run it once over the folder.
  - Then `npm run build` and check that no `img/icons` SVG is inlined into a JS chunk (`grep -l 'feGaussianBlur' .svelte-kit/output/client/_app/immutable/**/*.js` finds none). If any is, import the icons with `?url&no-inline` in `icons.js`.
- [ ] **Step 4:** Run `npm test`, then `du -sh src/lib/img/icons`. Report before and after (100K before).
- [ ] **Step 5: Commit** `[PERF] neon icons: geometry once, drawn through <use>`. Add a convention line: « A new neon icon goes through `scripts/neon-use.mjs` ».

### Task 5: Small reuses

**Kit:** ui
**Screens:** /2026/disciplines/10, /2026/teams/1, /players/34?tab=badges, /2027/builder?as=organiser, /account?as=player, /catalog?open=PlayerSheet

**Files:**
- Modify:
  - `front/src/lib/icons.js` and `front/src/lib/badges.js` (F134)
  - `front/src/lib/session.js`, `routes/lang/+page.server.js` and `routes/account/+page.server.js` (F135)
  - `front/src/lib/components/GameRow.svelte`, `.score.pending` (F132)
  - `front/src/lib/components/builder/PlayerSheet.svelte`, `h3` (F132)
  - `front/src/lib/components/Header.svelte`, the bar's height (F122)
  - `front/src/lib/components/MedalRank.svelte` (F125, investigate)
- Test: `front/src/lib/icons.test.js`, `front/src/lib/session.test.js`

**Interfaces:**
- `icons.js` exports `plainIconFor(name: string): string`: the `icons-plain` URL, falling back to `icons-plain/default.svg`. `badges.js` imports it and drops its own glob.
- `session.js` exports `prefCookieOptions(): object`, with exactly the options the `lang` and `motion` setters pass today (read them: path, sameSite, maxAge, httpOnly, secure as written). Read both setters; if they differ in any key, stop and report.

- [ ] **Step 1: Write failing tests.**
  - `icons.test.js`: `plainIconFor('Relay')` ends with `icons-plain/relay.svg`, and `plainIconFor('Nope')` is the plain default.
  - `session.test.js`: `prefCookieOptions()` deep-equals the options read from the two setters.
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement.**
  - Use the two exports at their call sites.
  - Give the pending score and the sheet's `h3` the `label` class, keeping only the declarations that differ from `.label`.
  - `Header` reads `height: var(--head)` where it writes 68px/64px today. If the bar's height differs from `--head` at any width, stop and report.
  - MedalRank: if `--fit` scaling on the team page's ordinal standing can be limited without a pixel change on `/2026/teams/1`, do it. Otherwise leave it and report why.
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[REFACTOR] small reuses: plain icons, pref cookie, label type, header height`.

### Task 6: One focus ring and one field-focus rule

**Kit:** ui
**Screens:** /login, /forgot, /account?as=player, /register?as=player, /2027/builder?as=organiser, /2027/announce?as=organiser, /catalog

**Files:**
- Modify: `front/src/routes/themes/synthwave.css`; the 34 `.svelte` files holding a `:focus-visible` rule (list: `grep -rlc focus-visible front/src --include=*.svelte`)
- Test: `front/src/routes/styles.test.js`

**Interfaces:**
- The theme rules:
  - `:focus-visible { outline: 2px solid var(--accent); outline-offset: <the common offset> }`;
  - `:where(input, select, textarea):focus-visible { <the common field rule> }`.
- Take both common forms from the copies: the most frequent body, written down in the report.

- [ ] **Step 1: Write the failing test** `test('no component repeats the theme focus ring')`. Walk every `.svelte` under `src/`, parse each `<style>` with postcss (already a dependency of Vite), and fail on any rule whose selector contains `:focus-visible` and whose declarations equal the theme's ring or field rule exactly.
- [ ] **Step 2:** Run it. Expect FAIL, listing the copies.
- [ ] **Step 3: Implement.**
  - Add the two theme rules.
  - Delete each identical copy. A copy that differs keeps only its differing declarations, including `outline: none` where a component draws its own focus.
  - Report the focusable elements that had no rule before. Owner decision 1 accepts them.
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[REFACTOR] one focus ring and one field-focus rule in the theme`, with a convention line.

### Task 7: `.button` and `.button.primary`

**Kit:** ui
**Screens:** /, /2026, /login, /forgot, /claim/x/y, /reset/x/y, /account?as=player, /account?as=organiser, /register?as=player, /2027/builder?as=organiser, /2027/announce?as=organiser, /2026/nope, /players/34?as=player, /catalog, /catalog?open=BadgeSheet, /catalog?open=ScoreSheet, /catalog?open=PhotoEditor, /catalog?open=PlayerSheet, /catalog?open=menu

**Files:**
- Modify: `front/src/routes/themes/synthwave.css`, `front/src/routes/styles.css`; the components with an outlined pill or filled amber button (the 22 files with `background: var(--primary)` and the pill copies; `DisciplineRail`'s current tile and `ToolSwitch`'s track are not buttons and stay)
- Modify: `front/src/routes/catalog/+page.svelte`, a « Theme rules » section
- Test: `front/src/routes/styles.test.js`, `front/src/routes/catalog/page.test.js`

**Interfaces:**
- Produces global classes:
  - `.button`: the outlined pill. Its structure goes in `styles.css`: `min-height: 44px; padding: 0 1.25rem; display: inline-flex; align-items: center; justify-content: center`. Its look goes in `synthwave.css`: pill radius, `1px solid var(--line-strong)`, `var(--panel)`, Orbitron 500 0.8rem 0.12em uppercase, `var(--text)`.
  - `.button.primary`: `var(--primary)` fill and edge, `var(--on-primary)` text, `var(--glow-button)`.
  - The hover rule, `.button:where(:hover:not(:disabled, [aria-disabled='true']))`.
  - The disabled rule, `.button:where(:disabled, [aria-disabled='true'])`: `opacity: 0.4; cursor: not-allowed`.
- Take the exact values from the announce page's `.pill`/`.submit` (spec table). A component's copy that differs keeps its difference.

- [ ] **Step 1: Write failing tests** in `styles.test.js`:
  - Replace the announce hover-guard test with `test('the theme button never glows when disabled')`: the theme's `.button` hover selector contains `:not(:disabled, [aria-disabled='true'])`.
  - `test('shared rules stay at 0,1,0')`: every `synthwave.css` selector starting with `.button`, `.panel` or `.meter` computes specificity `0,1,0` (count classes and pseudo-classes outside `:where()`). Covers Review Focus 2.
  - `test('no component re-declares the button glow')`: `var(--glow-button)` appears in no `.svelte` other than `EditionHub.svelte`, whose hub buttons are their own design, if the copy there differs. If it doesn't differ, no exception.
  - `catalog/page.test.js`: a heading `Theme rules` exists, with a `.button`, a `.button.primary` and a disabled `.button`.
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement.**
  - Add the classes.
  - Put `class="button"` / `class="button primary"` on each copy's element and delete its identical declarations.
  - Add the catalog section, showing the three variants side by side.
- [ ] **Step 4:** Run `npm test`. Expect PASS. The announce `page.test.js` (lines 169–223) still passes unchanged.
- [ ] **Step 5: Commit** `[REFACTOR] theme .button and .button.primary`, with a convention line.

### Task 8: `.panel`, the panel-over-text fill, `.sheet` and the login card

**Kit:** ui
**Screens:** the whole `screens:` line

**Files:**
- Modify: `synthwave.css`, `styles.css`
- Modify: the 25 files with `var(--glow-panel)` (spec table); the 9 places of `linear-gradient(var(--panel), var(--panel)), var(--bg)`; the bottom-sheet blocks of `BadgeSheet`, `ScoreSheet`, `PhotoEditor` and `builder/PlayerSheet`; the cards of `login/login.svelte`, `forgot/+page.svelte` and `PasswordLinkForm.svelte`
- Modify: the catalog's « Theme rules » section (`.panel`, a `.sheet` example through the existing dialog buttons)
- Test: `styles.test.js`, `catalog/page.test.js`

**Interfaces:**
- `.panel`. Look in `synthwave.css`: `background: var(--panel); border: 1px solid var(--line-strong); border-radius: var(--radius); box-shadow: var(--glow-panel)`. Structure in `styles.css`: `padding: 6px 18px`, and `4px 12px` below 600px.
- `--panel-over-text: linear-gradient(var(--panel), var(--panel)), var(--bg)` in `:root`. The 9 places become `background: var(--panel-over-text)`.
- `.sheet` in `styles.css`: the common bottom-sheet block, taken from the four dialogs (each keeps its own differences).

- [ ] **Step 1: Write failing tests** in `styles.test.js`:
  - `test('the panel recipe lives in the theme')`: `var(--glow-panel)` and `linear-gradient(var(--panel), var(--panel))` appear in no `.svelte`.
  - Extend the 0,1,0 test with `.sheet` in `styles.css`.
  - `catalog/page.test.js`: the « Theme rules » section shows a `.panel`.
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement.** Migrate each copy with the `kept:` rule. A place whose padding is not DESIGN.md's keeps its own.
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[REFACTOR] theme .panel, --panel-over-text and .sheet`, with convention lines.

### Task 9: `.meter` and the ranked-row rule

**Kit:** ui
**Screens:** /2026/ranking, /2026/disciplines/10, /2026/disciplines/10?tab=all-time, /2026/disciplines/11, /players, /players/34, /players/34?tab=badges, /2027/builder?as=organiser, /2027/disciplines/20?as=organiser, /register?as=player, /catalog?open=BadgeSheet, /catalog?open=PlayerSheet

**Files:**
- Modify: `synthwave.css`, `styles.css`
- Modify, for the meter: the five progress-bar copies in `BadgeCollection`, `StepProgress`, `StaffBar`, `builder/BuilderTeams`, `builder/PlayerSheet`, `BadgeSheet` and `players/[id]/+page.svelte` (read each; a skill bar that is a chart keeps its series colours)
- Modify, for the ranked rows: `ranking/+page.svelte`, `disciplines/[id]/+page.svelte`, `AllTimeTable.svelte`, `players/+page.svelte`
- Modify: catalog « Theme rules » (`.meter` at 0, half and full)
- Test: `styles.test.js`, `catalog/page.test.js`

**Interfaces:**
- `.meter`: the track, `var(--bg-sunken)` with a `1px solid var(--line)` edge and the common height and radius. Its fill is `.meter > .fill`, width set by the component.
- The ranked-row rule, global classes used inside the rows:
  - `.value.winner`: gold with `--glow-value`;
  - `.value.zero`: `--muted`, no glow.
  - Their row grid stays in each component; its columns differ.

- [ ] **Step 1: Write failing tests.**
  - `styles.test.js`: `var(--glow-value)` appears in no `.svelte`.
  - `catalog/page.test.js`: the `.meter` examples.
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement** with the `kept:` rule.
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[REFACTOR] theme .meter and the ranked value rule`, with convention lines.

### Task 10: `SectionTabs` and `.fit-title`

**Kit:** ui
**Screens:** the whole `screens:` line (the final diff)

**Files:**
- Create: `front/src/lib/components/SectionTabs.svelte`
- Modify: `routes/players/[id]/+page.svelte` and `routes/[year=year]/disciplines/[id]/+page.svelte`, using the new component
- Modify: `styles.css`, with `.fit-title`
- Modify: `login/login.svelte`, `forgot/+page.svelte`, `PasswordLinkForm.svelte` and `disciplines/[id]/+page.svelte`, using `.fit-title`
- Modify: the catalog, with a `SectionTabs` section
- Test: `front/src/lib/components/SectionTabs.test.js`, `catalog/page.test.js`, `styles.test.js`

**Interfaces:**
- `SectionTabs`:
  - Props: `label: string` (the `nav`'s `aria-label`) and `tabs: {href: string, label: string, current: boolean}[]`.
  - Renders the existing markup: a `nav`, links with `aria-current="page"` on the current one, `data-sveltekit-noscroll`, `data-sveltekit-keepfocus` and `data-slot="tab"`.
- `.fit-title { font-size: min(1em, 100cqi / var(--chars) / 0.85); overflow-wrap: anywhere }`, with the exact formula and override the four copies use today. Pages keep `style="--chars: {longestWord(title)}"`.

- [ ] **Step 1: Write failing tests.**
  - `SectionTabs.test.js`: with two tabs, the nav is named by `label`, the second link has `aria-current="page"`, and both carry the two sveltekit attributes.
  - `styles.test.js`: `100cqi / var(--chars)` appears in no `.svelte`.
  - `catalog/page.test.js`: a `SectionTabs.svelte` heading.
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement.** The profile's and the discipline page's existing tab tests pass unchanged.
- [ ] **Step 4:** Run `npm test`, then `npm run build`. Expect both PASS.
- [ ] **Step 5: Commit** `[REFACTOR] SectionTabs and .fit-title`, with convention lines.

**After Task 10:** the session runs the diff and the kit's screens check over the whole `screens:` line. Anything changed fails, except the announce canvases within Task 2's tolerance.
