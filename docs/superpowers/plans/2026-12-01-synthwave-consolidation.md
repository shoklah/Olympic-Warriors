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
  - the announce page's canvases (Task 2), judged as that task says, then re-baselined;
  - the focus ring on elements that had none (Task 6), which no screenshot shows;
  - `/players` rows past the 12th no longer animating in (Task 3), which no screenshot shows because animations are disabled.
- A shared rule's hover, focus and disabled selectors are wrapped in `:where(...)` so the whole rule stays at specificity `0,1,0`. A component's scoped rule (`0,2,0` or more) must always win, so a component that deviates keeps its look by keeping only its deviating declarations.
- When a component's copy is removed, it keeps every declaration that differs from the shared rule in value, plus any the shared rule lacks, **plus every declaration that another of the component's own rules on the same element would otherwise override** (a `0,1,0` shared class loses to all of them; for example `GameRow`'s `.score` sets the font and colour that `.label` would set on `.score.pending`). A shared state rule (hover, winner, zero) never overrides a component's base rule, so a state that depends on one keeps its scoped rule. If what must be kept leaves a copy no shorter, leave that copy and report it. Each implementer reports one line per copy: `identical`, `kept: <declarations>` or `left: <why>`.
- Svelte 4: a global class used only in markup needs no `:global()`. A scoped rule that targets it does: `.x :global(.panel)`.
- Never write to the dev database `mydb-dev`. Never touch the direction test site (port 5174, API 3004, DB 5440). Start no server: the session running the plan serves and captures.
- Every new or changed shared component updates its `/catalog` section in the same task (`## Code conventions` in `CLAUDE.md`).
- `CLAUDE.md`'s `## Code conventions` gets one line, in Task 10: look in `synthwave.css`, structure in `styles.css`, components keep only their deviations (plus the shared classes' names).

## Review Focus

1. **Hover, focus and disabled states** are not in the screenshots. A removed copy whose hover or disabled colour differed from the shared rule would change silently. The reviewer reads each `kept:` line against the removed copy. Task 7's test pins the disabled-hover guard.
2. **Specificity.** A shared rule written as `.button:hover:not(:disabled)` (`0,3,0`) would beat a component's `.pill.svelte-x:hover` (`0,3,0`, later in source order). Task 7's test fails on any `synthwave.css` selector for `.button`, `.panel` or `.meter` above `0,1,0`.
3. **Phone widths.** Panel padding (4px 12px below 600px) and the bottom sheets at 375 are covered by the 375 captures, the dialogs through `/catalog?open=<Dialog>`.
4. **Pages outside the `screens:` list** that use a migrated recipe (`/register` states, the builder's apply step, `+error` with a 500) are covered only through their components. The diff runs over the whole list at the end (Task 10).
5. **The canvas cache** must key on everything `drawScene` reads (`width`, `horizon`, `sun`, `disc`, `glow`, `bottom`). Two layouts that differ in any of them draw two scenes; Task 2 pins this.

## Before Task 1 (the session running the plan, not an implementer)

- [ ] **Write the capture script** `~/.claude/workflow-archive/2026-12-01-synthwave-consolidate-base/capture.mjs`, outside the repo, run from `front/` so Playwright resolves:
  - Arguments: `--base-url URL --screens /a,/b --widths 375,768,1440 --out DIR`.
  - Like the kit's screens check (`<screen>-<width>.png` and `-full.png`, file names as the kit's: other characters as `-`, `animations: 'disabled'`, the same 300ms settle), but each page first runs `await page.clock.install({ time: new Date('2027-06-01T10:00:00+02:00') })` and `await page.clock.pauseAt(...)` the same instant, so the hub's countdown (`EditionHub`, `setInterval` from `new Date()`) shows the same figures in every capture.
- [ ] **Capture the base.** From a worktree of `0fd114b` with `front/node_modules` linked, serve on a free port with `npm run kit:serve -- --port <p>`, run `capture.mjs` over the whole `screens:` line into `~/.claude/workflow-archive/2026-12-01-synthwave-consolidate-base/shots`, then capture once more into `shots-again` and run `screen-diff.py shots shots-again`: it must exit 0 (the method is deterministic) before any task runs. Stop the server.
- [ ] **Write the diff script** `~/.claude/workflow-archive/2026-12-01-synthwave-consolidate-base/screen-diff.py`, outside the repo:
  - Arguments: `base_dir new_dir [--tolerance N]`.
  - For every PNG in `new_dir` with a twin in `base_dir`, compare sizes, then count pixels whose channel difference exceeds `N` (default 0).
  - Print `file changed_pixels bbox` for each file that differs.
  - Exit 0 when none differs, 1 otherwise, 2 when a size differs or a twin is missing.
- **After each task:**
  1. Serve the task's worktree.
  2. Capture the task's **Screens** with `capture.mjs` into `~/.claude/workflow-archive/<this run's ledger name>-kit/task-<N>`.
  3. Run `screen-diff.py <base>/shots <task dir>`.
  4. Any difference goes back to the implementer as a failed check. Task 2 is judged as its own section says, and once it passes, its `/2027/announce?as=organiser` captures replace the base's for every later task (the canvases differ for good, by the owner's decision 4).
  5. Then run the kit's normal screens check on the same screens.

---

### Task 1: Shared scene colours

**Kit:** ui
**Screens:** /, /2026, /2026/ranking, /2027/announce?as=organiser

**Files:**
- Modify: `front/src/lib/scene.js`
- Modify: `front/src/lib/components/Scene.svelte`
- Modify: `front/src/lib/announce/draw.js`
- Test: `front/src/lib/scene.test.js`

**Interfaces:**
- Produces, in `$lib/scene.js`; each stop list is `[offset, colour][]` in the exact values used today:
  - `SITE_SUN_STOPS`: Scene's `[[0,'#fff3c4'],[0.3,'#ffd166'],[0.62,'#ff9a3c'],[1,'#ff6a1c']]`;
  - `IMAGE_SUN_STOPS`: draw.js's `[[0,'#fff3c4'],[0.35,<PALETTE.gold value>],[0.7,'#ff9a3c'],[1,'#ff6a1c']]`;
  - `SKY = { top: '#050208', dusk: '#12060e', horizon: '#3c1508' }`;
  - `SITE_GRID = 'rgba(255, 140, 40, 0.75)'` and `IMAGE_GRID = 'rgba(255, 123, 28, 0.75)'`;
  - `IMAGE_SUNSET_STOPS = [[0,'#fffbe8'],[0.45,<gold>],[1,'#ff8a2a']]`.
- Each pair keeps both values on purpose: each was approved on its own, the site's and the images'. A one-line comment above each pair says so.

- [ ] **Step 1: Write failing tests**
  - `scene.test.js`, `test('Scene draws the site sun stops')`: render `Scene.svelte` and assert its `<stop>` offsets and colours equal `SITE_SUN_STOPS`. It fails before only for the missing export: the pixel diff is what proves the move.
- [ ] **Step 2:** Run `npm test -- scene` from `front/`. Expect FAIL: the exports are missing.
- [ ] **Step 3: Implement.**
  - Export the constants.
  - `Scene.svelte` renders its `<stop>`s with `{#each SITE_SUN_STOPS as [offset, colour]}`. It sets `--sky-top`, `--sky-dusk`, `--sky-horizon` and `--grid-line` as inline style variables on `.scene`, read by `.sky` and `.grid` in place of the literals.
  - `draw.js` reads `IMAGE_SUN_STOPS`, `SKY`, `IMAGE_GRID` and `IMAGE_SUNSET_STOPS`.
  - `CLAUDE.md`: the Synthwave paragraph's claim that `Scene.svelte` holds the scene's colours now names `$lib/scene.js`.
- [ ] **Step 4:** Run `npm test`. Expect PASS, `draw.test.js` included and unchanged.
- [ ] **Step 5: Commit** `[REFACTOR] scene colours in one module, site and image stops named`.

### Task 2: Announce canvas cost

**Kit:** ui
**Screens:** /2027/announce?as=organiser
**Diff:** run `screen-diff.py` at tolerance 0 and judge by where the pixels changed, not by a channel tolerance (one stroke instead of two moves a crossing's red by up to ~46): Task 2 passes when every changed pixel's bbox lies inside the page's `<canvas>` previews (the session reads their boxes with Playwright) and nothing outside them changed. Record the changed-pixel count in the ledger, then re-baseline this screen.

**Files:**
- Modify: `front/src/lib/announce/draw.js`
- Test: `front/src/lib/announce/draw.test.js`

**Interfaces:**
- `drawLayout(ctx, layout, { images })` keeps its signature. A module-level cache `Map` keyed on `JSON.stringify({ width, horizon, sun, disc, glow, bottom })` holds a canvas made with `document.createElement('canvas')`. `export function clearSceneCache()` empties it (tests only: jsdom has no canvas, so every scene test stubs `createElement` and starts from an empty cache).

- [ ] **Step 1: Write failing tests** in `draw.test.js`, using the file's existing recording context. Add a `beforeEach` that calls `clearSceneCache()` and stubs `document.createElement('canvas')` to return `{ width: 0, height: 0, getContext: () => scene.ctx }` (`scene = fakeContext()`). Move the existing 'draws the scene: sky, sun clipped…' assertions onto `scene`'s recorded calls, plus one `drawImage` on the main context.
  - `test('the grid is stroked as one path')`: the scene context records exactly one `stroke()` between the grid's `clip()` and its `restore()`.
  - `test('two cards with the same scene draw it once')`: draw two layouts with an equal `scene` item and assert one `createElement` call and two `drawImage` calls on the main context.
  - `test('scenes differing in bottom are drawn apart')`: two layouts differing in height only, two `createElement` calls. Covers Review Focus 5.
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
- Test: `front/src/routes/players/page.test.js`

**Interfaces:** a local `const ENTER_ROWS = 12` in `routes/players/+page.svelte`.

- [ ] **Step 1: Write failing tests.**
  - `players/page.test.js`, `test('only the first 12 rows enter')`: with a fixture of 14 people, rows 1 to 12 carry `data-slot` containing `list-enter` and their figure `figure`; rows 13 and 14 carry neither.
- [ ] **Step 2:** Run `npm test -- players`. Expect FAIL.
- [ ] **Step 3: Implement.**
  - Rows with `i >= ENTER_ROWS` get no `list-enter`/`figure` slot. Any other slot, such as `row` or `winner`, stays.
  - Add both declarations to `.sun`. If the pixel diff then shows the sun moved (a layer snaps a fractional `left`, such as 147.5px at 375), keep `contain: paint` alone; if that still differs, leave `.sun` unchanged and report it.
  - DESIGN.md's floor paragraph: « The hub's sun (480px, its own layer) is the floor's one exception, accepted by the owner on 2026-12-01; the real-phone check is still pending ».
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[PERF] sun on its own layer, /players animates its first 12 rows`.

### Task 4: Neon icons draw their geometry once

**Kit:** ui
**Screens:** /2026, /2026/disciplines, /2026/disciplines/10, /2026/ranking, /players/34

**Files:**
- Modify: `front/scripts/icons/generate.mjs`, `neon()`
- Regenerate: every `front/src/lib/img/icons/*.svg` (and `icons-plain/`, unchanged bytes expected)
- Test: `front/src/lib/icons.test.js`

**Interfaces:** none. The URLs, `iconFor` and the file names are unchanged.

- [ ] **Step 1: Write the failing test** in `icons.test.js`, `test('each neon icon writes its geometry once')`: for every file in `img/icons`, read it raw (`?raw` glob) and assert no `d="..."` value occurs more than once.
- [ ] **Step 2:** Run `npm test -- icons`. Expect FAIL.
- [ ] **Step 3: Implement** in `generate.mjs`'s `neon(s)`: put the drawing once in the existing `<defs>` as `<g id="s">${s}</g>` and pass `'<use href="#s"/>'` to `ghost`/`tube`/`line` in place of `s` (every attribute already sits on the wrapping `<g>`). `plain()` is unchanged. Run `node scripts/icons/generate.mjs`.
  - The icons stay inlined as data URIs (each is under Vite's 4096-byte `assetsInlineLimit`): halving them halves what the bundle carries, and emitting them as files would add a request per icon.
- [ ] **Step 4:** Run `npm test`, then `cat src/lib/img/icons/*.svg | wc -c`. Report before (56,280 bytes) and after.
- [ ] **Step 5: Commit** `[PERF] neon icons: geometry once, drawn through <use>`.

### Task 5: Small reuses

**Kit:** ui
**Screens:** /2026/disciplines/10, /2026/teams/1, /players/34?tab=badges, /2027/builder?as=organiser, /account?as=player, /catalog?open=PlayerSheet

**Files:**
- Modify:
  - `front/src/lib/icons.js` and `front/src/lib/badges.js` (F134)
  - `front/src/lib/session.js`, `routes/lang/+page.server.js` and `routes/account/+page.server.js` (F135)
  - `front/src/lib/components/GameRow.svelte`, `.score.pending` (F132)
  - `front/src/lib/components/builder/PlayerSheet.svelte`, `h3` (F132)
  - `front/src/lib/components/MedalRank.svelte` (F125, investigate)
- Test: the existing `badges.test.js`, `routes/lang/page.server.test.js`, `routes/account/page.server.test.js`

**Interfaces:**
- `icons.js` exports `byStem(files: Record<string,string>, folder: string): Record<string,string>`, the glob-to-map both modules write today (the path's stem under `folder` to its URL); `icons.js` and `badges.js` each keep their own glob and call it. `plainIconFor` stays in `badges.js`, so the plain icons never load with `iconFor`.
- `session.js` exports `prefCookieOptions(): object`, with exactly the options the `lang` and `motion` setters pass today (read them: path, sameSite, maxAge, httpOnly, secure as written). Read both setters; if they differ in any key, stop and report.

**Failing-test check:** exempt: refactor; `badges.test.js:98-109`, `routes/lang/page.server.test.js:20` and `routes/account/page.server.test.js:154` already pin the behaviour and must pass unchanged.

- [ ] **Step 1:** Run `npm test -- badges lang account` and note they pass before the change.
- [ ] **Step 3: Implement.**
  - Use the two exports at their call sites.
  - Give the pending score and the sheet's `h3` the `label` class under the `kept:` rule; `GameRow`'s `.score` sets font and colour on the same element, so the pending score is likely `left:` (report it).
  - MedalRank: if `--fit` scaling on the team page's ordinal standing can be limited without a pixel change on `/2026/teams/1`, do it. Otherwise leave it and report why.
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[REFACTOR] small reuses: plain icons, pref cookie, label type`.

### Task 6: One focus ring and one field-focus rule

**Kit:** ui
**Screens:** the whole `screens:` line

**Files:**
- Modify: `front/src/routes/themes/synthwave.css`; the 34 `.svelte` files holding a `:focus-visible` rule (list: `grep -rlc focus-visible front/src --include=*.svelte`)
- Test: `front/src/routes/styles.test.js`

**Interfaces:**
- The theme rules:
  - `:focus-visible { outline: 2px solid var(--accent); outline-offset: <the common offset> }`, first;
  - `.field:where(:focus-visible) { <the common field rule> }` after it (both `0,1,0`, so the later one wins on a `.field`). It is a class, not an element selector: only the text fields that share the rule today (login, forgot, account, PasswordLinkForm) get `class="field"`, so no slider, checkbox, stepper or result-line input loses its ring.
- Take both common forms from the copies: the most frequent body, written down in the report.
- **Before changing any code**, the implementer lists, from the base, the focusable elements of the `screens:` pages that have no `:focus-visible` rule today (they will get the ring, owner decision 1), and reports that list first; it goes on the owner's finish list.

- [ ] **Step 1: Write the failing test** `test('no component repeats the theme focus ring')`. Walk every `.svelte` under `src/`, read each `<style>` through the walk `styles.test.js` already has (`files`, `topLevelSelectors`, `rule()`), and fail on any rule whose selector contains `:focus-visible` and whose declarations equal the theme's ring or field rule exactly.
- [ ] **Step 2:** Run it. Expect FAIL, listing the copies.
- [ ] **Step 3: Implement.**
  - Add the two theme rules.
  - Delete each identical copy. A copy that differs keeps only its differing declarations, including `outline: none` where a component draws its own focus.
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[REFACTOR] one focus ring and one field-focus rule in the theme`.

### Task 7: `.button` and `.button.primary`

**Kit:** ui
**Screens:** /, /2026, /login, /forgot, /claim/x/y, /reset/x/y, /account?as=player, /account?as=organiser, /register?as=player, /2027/builder?as=organiser, /2027/announce?as=organiser, /2026/nope, /players/34?as=player, /catalog, /catalog?open=BadgeSheet, /catalog?open=ScoreSheet, /catalog?open=PhotoEditor, /catalog?open=PlayerSheet, /catalog?open=menu

**Files:**
- Modify: `front/src/routes/themes/synthwave.css`, `front/src/routes/styles.css`; the components with an outlined pill or filled amber button (the 22 files with `background: var(--primary)` and the pill copies; `DisciplineRail`'s current tile and `ToolSwitch`'s track are not buttons and stay)
- Modify: `front/src/routes/catalog/+page.svelte`, a « Theme rules » section
- Test: `front/src/routes/styles.test.js`, `front/src/routes/catalog/page.test.js`

**Interfaces:**
- Produces global classes:
  - `.button`: the outlined pill. Its structure goes in `styles.css`: `min-height: 44px; padding: 0 1.25rem; display: inline-flex; align-items: center`. Its look goes in `synthwave.css`: pill radius, `1px solid var(--line-strong)`, `var(--panel)`, Orbitron 500 0.8rem 0.12em uppercase, `var(--text)`.
  - `.button:where(.primary)`: `var(--primary)` fill and edge, `var(--on-primary)` text, no glow (`--glow-button` stays the hub's alone, `EditionHub`).
  - The outlined hover, `.button:where(:not(.primary)):where(:hover:not(:disabled, [aria-disabled='true']))`: `color` and `border-color` `var(--primary)`, as the reference `.pill`.
  - The primary hover, `.button:where(.primary):where(:hover:not(:disabled, [aria-disabled='true']))`: `opacity: 0.8` only, as the reference `.submit`. The two hovers are disjoint, so their order does not matter.
  - In `styles.css`, the global `a:hover` underline becomes `a:where(:not(.button)):hover` (still `0,1,1`), so an `<a class="button">` never underlines on hover once its scoped `text-decoration: none` goes.
  - The disabled rule, `.button:where(:disabled, [aria-disabled='true'])`: `opacity: 0.4; cursor: not-allowed`.
- Take the exact values from the announce page's `.pill`/`.submit` (spec table). A component's copy that differs keeps its difference.

- [ ] **Step 1: Write failing tests** in `styles.test.js`:
  - Replace the announce hover-guard test with `test('the theme button never lights up when disabled')`: both theme `.button` hover selectors contain `:not(:disabled, [aria-disabled='true'])`, the outlined one excludes `.primary`, and the primary one declares `opacity` and no `color`.
  - `test('shared rules stay at 0,1,0')`: every `synthwave.css` and `styles.css` selector starting with `.button`, `.panel`, `.meter`, `.sheet`, `.field` or `.ranked-value` computes specificity `0,1,0`, except the one `.ranked-row:where(.gold) .ranked-value` rule (`0,2,0`, Task 9) (count classes and pseudo-classes outside `:where()`). Covers Review Focus 2.
  - `catalog/page.test.js`: a heading `Theme rules` exists, with a `.button`, a `.button.primary` and a disabled `.button`.
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement.**
  - Add the classes.
  - Put `class="button"` / `class="button primary"` on each copy's element and delete its identical declarations.
  - Add the catalog section, showing the three variants side by side.
- [ ] **Step 4:** Run `npm test`. Expect PASS. The announce `page.test.js` (lines 169–223) still passes unchanged.
- [ ] **Step 5: Commit** `[REFACTOR] theme .button and .button.primary`.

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
  - `catalog/page.test.js`: the « Theme rules » section shows a `.panel`, and names `.sheet` with links to the four `?open=<Dialog>` captures (a bottom sheet cannot sit inside the section).
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement.** Migrate each copy with the `kept:` rule. A place whose padding is not DESIGN.md's keeps its own. Update the `CLAUDE.md` lines this contradicts: the Synthwave convention telling a panel to write `linear-gradient(var(--panel), var(--panel)), var(--bg)` (now `var(--panel-over-text)`), the result-list panel recipe, and `--glow-panel` among the tokens components use (now the theme's `.panel`).
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[REFACTOR] theme .panel, --panel-over-text and .sheet`.

### Task 9: `.meter` and the ranked-row rule

**Kit:** ui
**Screens:** /2026/ranking, /2026/disciplines/10, /2026/disciplines/10?tab=all-time, /2026/disciplines/11, /players, /players/34, /players/34?tab=badges, /2027/builder?as=organiser, /2027/disciplines/20?as=organiser, /register?as=player, /catalog?open=BadgeSheet, /catalog?open=PlayerSheet

**Files:**
- Modify: `synthwave.css`, `styles.css`
- Modify, for the meter: the progress-bar copies, a `--bg-sunken` track with a `--line` edge and a fill (look in `BadgeCollection`, `StepProgress`, `builder/BuilderTeams`, `builder/PlayerSheet`, `BadgeSheet` and `players/[id]/+page.svelte`; `StaffBar`'s `.bar` is a toolbar, not a meter; migrate only files that hold the recipe, and a skill bar that is a chart keeps its series colours)
- Modify, for the ranked rows: `ranking/+page.svelte`, `disciplines/[id]/+page.svelte`, `players/+page.svelte` and `AllTimeTable.svelte` (the row hover recipe is in all four; the value colours in the first three)
- Modify: catalog « Theme rules » (`.meter` at 0, half and full)
- Test: `styles.test.js`, `catalog/page.test.js`

**Interfaces:**
- `.meter`: the track, `var(--bg-sunken)` with a `1px solid var(--line)` edge and the common height and radius. Its fill is the class `.meter-fill` (`0,1,0`), width set by the component.
- The ranked-row rules, in `synthwave.css`, on two classes added to the existing markup:
  - `.ranked-row` on each row link: `.ranked-row:where(:hover) { background: var(--row-hover); text-decoration: none }`.
  - `.ranked-value` on each row's value (`.pts` on the ranking, `.value` elsewhere): `.ranked-value { color: var(--ink) }`, and `.ranked-row:where(.gold) .ranked-value { color: var(--gold); text-shadow: var(--glow-value) }`, keyed on the rows' existing `.gold` class.
  - The zero rule keyed on each page's existing zero marker (read it; `--muted`, no glow), at `0,1,0` with `:where()`.
  - Each page deletes its own base value colour, winner and zero rules, so nothing scoped beats the shared ones; its row grid stays (the columns differ).

- [ ] **Step 1: Write the failing tests.**
  - `catalog/page.test.js`: the `.meter` examples.
  - `styles.test.js`: `var(--row-hover)` and `var(--glow-value)` appear in no `.svelte` (the four pages now carry the shared rules).
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement** with the `kept:` rule.
- [ ] **Step 4:** Run `npm test`. Expect PASS.
- [ ] **Step 5: Commit** `[REFACTOR] theme .meter and the ranked value rule`.

### Task 10: `SectionTabs` and `.fit-title`

**Kit:** ui
**Screens:** the whole `screens:` line (the final diff)

**Files:**
- Create: `front/src/lib/components/SectionTabs.svelte`
- Modify: `routes/players/[id]/+page.svelte` and `routes/[year=year]/disciplines/[id]/+page.svelte`, using the new component
- Modify: `styles.css`, with `.fit-title`
- Modify: `login/login.svelte`, `forgot/+page.svelte`, `PasswordLinkForm.svelte` and `disciplines/[id]/+page.svelte`, using `.fit-title`
- Modify: the catalog, with a `SectionTabs` section
- Test: `front/src/lib/components/SectionTabs.test.js`, `catalog/page.test.js`

**Interfaces:**
- `SectionTabs`:
  - Props: `label: string` (the `nav`'s `aria-label`) and `tabs: {href: string, label: string, current: boolean}[]`.
  - Renders the existing markup: a `nav`, links with `aria-current="page"` on the current one, `data-sveltekit-noscroll`, `data-sveltekit-keepfocus` and `data-slot="tab"`.
  - Its bottom margin reads `var(--tabs-gap, 1rem)`; the profile passes `--tabs-gap="1.4rem"` (Svelte 4's component custom-property syntax), matching the two copies' `0 0 1.4rem` and `0 0 1rem`.
- `.fit-title { font-size: min(1em, 100cqi / var(--chars) / 0.85) }`, the exact formula the four copies use today and nothing else (their `display: block` / `min-width: 0` stay where they are; the theme `h1`'s `break-word` still applies). Pages keep `style="--chars: {longestWord(title)}"`.

- [ ] **Step 1: Write failing tests.**
  - `SectionTabs.test.js`: with two tabs, the nav is named by `label`, the second link has `aria-current="page"`, and both carry the two sveltekit attributes.
  - `catalog/page.test.js`: a `SectionTabs.svelte` heading.
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3: Implement.** The profile's and the discipline page's existing tab tests pass unchanged.
- [ ] **Step 4:** Run `npm test`, then `npm run build`. Expect both PASS.
- [ ] **Step 5: Commit** `[REFACTOR] SectionTabs and .fit-title`, with the one `## Code conventions` line of Global Constraints.

**After Task 10:** the session runs the diff and the kit's screens check over the whole `screens:` line. Anything changed fails, except the announce canvases within Task 2's tolerance.
