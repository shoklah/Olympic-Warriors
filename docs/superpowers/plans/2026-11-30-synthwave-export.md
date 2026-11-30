# Synthwave Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the approved Synthwave look (`DESIGN.md`) the front's only theme, on every page, with the kit's prerequisites (fake API, catalog, Playwright and axe) built first.

**Architecture:** Kit prerequisites first, then a foundation (tokens and fonts in one theme stylesheet, light mode removed, a fixed `Scene` component, the motion setting and the motion slots behind one gate, the page change), an owner phone check, the icon redraw, then the restyle area by area, the announcement images last. Components keep their scoped styles and read tokens; animations live only in the theme's motion stylesheet and fill `data-slot` attributes the components expose.

**Tech Stack:** SvelteKit 2 / Svelte 4 (plain JS), Vitest + Testing Library, Node scripts, Playwright + `@axe-core/playwright` (kit checks only), canvas 2D (announcement images).

**Spec:** `docs/superpowers/specs/2026-11-30-synthwave-export-design.md` (commit `4953eaa`). Design reference: `DESIGN.md`. Approved mockups and prototype: `~/.claude/workflow-archive/2026-11-30-claude-eloquent-hawking-f7eb52-plan-kit/approved/` (`hub-round20/`, `announce-round20/` with `mock.html`, `prototype/directions.css`, `prototype/layout-onNavigate.diff`, `gallery-d1.mjs` and six sample icon SVGs, `icon-styles-d1.png`). The prototype's fonts: `/Users/shoklah/Work/Playground/Olympic-Warriors/.claude/worktrees/ow-direction/front/static/fonts-direction/` (`orbitron-latin-500-normal.woff2`, `orbitron-latin-900-normal.woff2`, `jost-latin-wght-normal.woff2`, `monoton-latin-400-normal.woff2`).

## Global Constraints

- Every token, font, component style, state and motion slot comes from `DESIGN.md`; the numbers it does not carry come from `approved/prototype/directions.css` (its Synthwave rounds, up to round 20) and `approved/announce-round20/mock.html`. Never copy the prototype's `:not(#_)`, `!important` or `[data-direction]` scaffolding.
- No server change: no model, migration, view or payload change.
- Never write to the dev database `mydb-dev`, nor to the direction test site (port 5174, its API on 3004, its database on 5440). No implementer starts a server; the session serves the fake API for the kit checks.
- `npm test` and `npm run build` (from `front/`) pass after every task; a test whose markup changes is updated in the same commit (page tests assert on text shapes, `CLAUDE.md`).
- One theme stylesheet: `front/src/routes/themes/synthwave.css` (tokens, slots' static parts) and `front/src/routes/themes/synthwave-motion.css` (every `@keyframes` and `animation`, behind the gate). No component or page tests which theme is on.
- The motion gate is exactly `@media (prefers-reduced-motion: no-preference)` around rules starting `:root:not([data-motion='off'])`.
- Glow, gradient text and Monoton only where `DESIGN.md`'s Do's allow; gradient text also on the announcement images' team names.
- Every row, form and drag area sits on a near-opaque `panel` (`rgba(7, 4, 10, 0.86)`); `DESIGN.md`'s contrast table holds.
- The builder and the announce page: tokens, fonts, panels and controls, but no ambient motion and no row glow in their working area.
- The scene never scrolls: every scene layer is `position: fixed` (iOS ignores `background-attachment: fixed`).
- Copy stays as it is, except the motion section's strings (Task 5) and what removing the theme switch deletes.
- Commit subjects follow the repo's style (`[FRONT] …`, `[DOC] …`); one branch (`claude/eloquent-hawking-f7eb52`), one pull request at the end.

## Review Focus

1. **A logged-in organiser who never played opens `/account`**: today they are sent home; they must see the motion section alone, with no email, password, photo or deletion forms and no profile call (Task 5 pins it).
2. **Motion off or reduced motion**: every animation stops and the page shows its final state (grid still, rows visible, winner glow steady, bands at the approved gradation); nothing is left at `opacity: 0` (Task 6 pins it with the gate test and a "final state" rule).
3. **A navigation inside a section from a page with no discipline rail** (a team page to another team, a profile tab change): the direction falls back to the tab rule, never throws (Task 6's `pageChange` tests).
4. **A browser without view transitions or without `animation-timeline`**: navigation still works, schedule games are simply there (Task 6).
5. **Long team names and many teams in the images**: the scene must not steal the names' room (Task 15's layout tests at 12 and 16 teams and a 40-character name).

## Code conventions added to `CLAUDE.md`

Task 1 creates `## Kits` and `## Code conventions` in the root `CLAUDE.md`; the tasks named add one line each:

- Task 3: The theme lives in `front/src/routes/themes/synthwave.css`; components read its tokens and never test which theme is on.
- Task 4: Scene layers are `position: fixed` and never scroll; the sun's bands come from `sunBands()` in `$lib/scene.js`, for the site and the images alike.
- Task 6: Every `@keyframes` and `animation` lives in `themes/synthwave-motion.css` behind the motion gate; components expose `data-slot` attributes and `--i`, never their own animations.
- Task 7: Discipline icons carry their own colours (no `--icon-filter`); badge glyphs keep the filter; the `specialist` badge uses the plain variant.

## Kits

Kit `ui` (look `direction`) on tasks 2 to 15; Task 1 is `exempt` (tooling, no screen). Each kit task's Screens are paths of the fake API served by Task 1 (`/` is the upcoming 2027 hub, `/2026` the finished one).

---

### Task 1: The fake API, the kit's lines, Playwright and axe

**Kit:** exempt: tooling only, no screen changes.
**Failing-test check:** applies (the fake API's routes and the `?as=` cookie).

**Files:**
- Create: `front/scripts/fake-api/routes.js` (pure: method, path, token → status and body)
- Create: `front/scripts/fake-api/routes.test.js`
- Create: `front/scripts/fake-api/serve.mjs` (the fake API on `--api-port`, `vite dev` with `API_URL` pointing at it on an internal port, a proxy on `--port`)
- Modify: `front/vite.config.js` (Vitest `include` also takes `scripts/**/*.test.js`)
- Modify: `front/package.json` (devDependencies `@playwright/test`, `@axe-core/playwright`; script `"kit:serve": "node scripts/fake-api/serve.mjs"`)
- Modify: `CLAUDE.md` (root: `## Kits`, `## Code conventions`, and the `kit:serve` command under Commands)

**Interfaces:**
- Produces: `respond({ method, path, token }) -> { status: number, body: any }` in `routes.js`; `TOKENS = { player: 'fake-player', organiser: 'fake-organiser' }`; `tokenFor(url: URL) -> string | null` (from `?as=`); the command `npm run kit:serve -- --port {port}`.
- Data: `/editions/` lists 2027 (upcoming: `start_date` `2027-10-02`, `end_date` `2027-10-03`, host `Domaine des Chênes`, `dates_confirmed: true`, registration open from 2026-11-01 to 2027-09-30) and 2026 (the `summary` fixture's edition). `/edition/year/2026/summary/` is `summary` (`summaryStaff` for the organiser token); `/edition/year/2027/summary/` is the same disciplines with no teams, results, rounds or games. `/profiles/` is `leaderboard`, `/profile/34/` is `profile`, `/discipline/10/all-time/` is `allTime`, `/disciplines/all-time/` is `held`, `/builder/2027/` is `builderPayload` (its edition year rewritten to 2027), `/registration/` is `registrationPayload`, `/claim/x/y/` and `/password-reset/x/y/` answer `{ first_name: 'Léa', username: 'leamartin' }`. `/me/`: `fake-player` → `{ id: 34, first_name: 'Xavier', last_name: 'Baby', username: 'xbaby', email: 'x@example.test', is_staff: false, is_person: true, can_register: true, photo: null, photo_locked: false, showcase: { auto: true, codes: [] } }`; `fake-organiser` → the same shape with `id: 1`, `first_name: 'Hugo'`, `is_staff: true`, `is_person: false`, `can_register: false`; no or another token → 401. Any unknown path → 404 `{ error: 'not_found' }`. Writes (POST, PUT, PATCH, DELETE) answer 200 with a plausible body (the GET of the same path, `{}` when none, `{ token: 'fake-player', user_id: 34 }` for a claim or `/auth/token/`) and change nothing.
- Fixtures are imported from `../../src/lib/fixtures/*.js` (plain ESM).

- [ ] **Step 1: Write the failing tests** in `routes.test.js`:
  - `respond({ method: 'GET', path: '/editions/' })` → status 200, years `[2027, 2026]` in that order.
  - `/edition/year/2026/summary/` without a token deep-equals `summary`; with `TOKENS.organiser` deep-equals `summaryStaff`.
  - `/me/` with no token → 401; with `TOKENS.player` → `is_person: true, id: 34`; with `TOKENS.organiser` → `is_staff: true, is_person: false`.
  - `/profile/34/` → `profile`; `/profile/99/` → 404.
  - `respond({ method: 'PUT', path: '/registration/', token: TOKENS.player })` → 200, and a following GET still returns `registrationPayload` unchanged.
  - `tokenFor(new URL('http://x/2026?as=organiser'))` → `'fake-organiser'`; `?as=player` → `'fake-player'`; `?as=root` and no `as` → `null`.
- [ ] **Step 2: Run** `npx vitest run scripts/fake-api/routes.test.js` → FAIL (module missing).
- [ ] **Step 3: Implement `routes.js`** (a table of path patterns to handlers; trailing slash as the API has it) **and `serve.mjs`** (Node `http`: the API server; `vite`'s `createServer` with `process.env.API_URL` set to the API's URL before it starts; a proxy on `--port` that, when `tokenFor(url)` is non-null, adds `token=<value>` to the forwarded `Cookie` header and answers with `Set-Cookie: token=<value>; Path=/; SameSite=Lax`; WebSocket upgrades forwarded for HMR). Default ports: `--port 4173`, `--api-port` = port + 1, vite on port + 2.
- [ ] **Step 4: Run** the tests → PASS. Then `npm run kit:serve -- --port 4800` in the background, `curl -s localhost:4800/2026/ranking | grep -c Bisons` → at least 1, `curl -s 'localhost:4800/account?as=player' -o /dev/null -w '%{http_code}'` → 200; stop it.
- [ ] **Step 5: Install the checks**: `npm i -D @playwright/test @axe-core/playwright` and `npx playwright install chromium`.
- [ ] **Step 6: Write the kit lines** in the root `CLAUDE.md`, a new `## Kits` before `## Knowledge graph`:

```
- ui
  - serve: npm run kit:serve -- --port {port}
  - base-url: http://localhost:{port}
  - checks-from: front
  - look: direction
  - adopted: no
  - screens: /, /2026, /2026/ranking, /2026/teams/1, /2026/disciplines, /2026/disciplines/10, /2026/disciplines/10?tab=all-time, /2026/disciplines/10?as=organiser, /players, /players/34, /players/34?tab=badges, /players/34?as=player, /login, /forgot, /claim/x/y, /reset/x/y, /account?as=player, /account?as=organiser, /register?as=player, /2027/builder?as=organiser, /2026/announce?as=organiser, /catalog
```

  and an empty `## Code conventions` after it (the later tasks add their lines). Add `npm run kit:serve -- --port 4800` with a one-line explanation under Commands' front paragraph.
- [ ] **Step 7: Commit** `[FRONT] Fake API and kit setup for the UI checks`.

Note: `/2026/announce` needs the latest edition; if the announce route refuses 2026 because 2027 is the latest, use `/2027/announce?as=organiser` and give 2027's summary the 2026 teams in the fake API (record the choice in the screens line).

---

### Task 2: The component catalog

**Kit:** ui
**Screens:** /catalog
**Failing-test check:** applies (`/catalog` answers 404 outside dev).

**Files:**
- Create: `front/src/routes/catalog/+page.server.js`, `+page.svelte`, `page.server.test.js`
- Modify: `front/src/routes/+layout.svelte` (`/catalog` in `NO_TAB_BAR`)

**Interfaces:**
- Produces: `load()` throws `error(404)` unless `dev` from `$app/environment`; else returns the fixtures the page renders.
- The page: one section per shared component of `src/lib/components/` and `src/lib/components/builder/` (`<h2>` with the component's file name), each variant and state side by side, from the fixtures (`summary`, `summaryStaff`, `leaderboard`, `profile`, `allTime`, `held`, `builderPayload`, `registrationPayload`). Dialogs (`BadgeSheet`, `ScoreSheet`, `PhotoEditor`, `PlayerSheet`) are opened by a button in their section. `Scene` gets its section in Task 4.

- [ ] **Step 1: Failing tests**: with `vi.mock('$app/environment', () => ({ dev: false }))`, `load()` rejects with status 404; with `dev: true` it resolves to an object holding `summary`.
- [ ] **Step 2: Run** `npx vitest run src/routes/catalog` → FAIL.
- [ ] **Step 3: Implement** the load and the page (plain layout: a `.page` column, sections stacked; no styles beyond tokens).
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass.
- [ ] **Step 5: Commit** `[FRONT] Component catalog at /catalog (dev only)`.

---

### Task 3: Tokens, fonts and light mode removed

**Kit:** ui
**Screens:** /2026/ranking, /, /players/34, /login, /catalog
**Failing-test check:** applies (contrast checks on the new tokens; the light-mode tests go).

**Files:**
- Create: `front/src/routes/themes/synthwave.css`; `front/static/fonts/orbitron-500.woff2`, `orbitron-900.woff2`, `jost-variable.woff2`, `monoton-400.woff2` (copied from the prototype's fonts folder); keep `front/static/fonts/OFL.txt` and add each family's OFL notice to it.
- Modify: `front/src/routes/styles.css`, `front/src/routes/styles.test.js`, `front/src/app.html`, `front/src/error.html`, `front/src/hooks.server.js`, `front/src/hooks.server.test.js`, `front/src/lib/components/Header.svelte`, `front/src/lib/components/Header.test.js`, `front/src/lib/components/EditionHub.svelte` (drop `data-always-dark` only)
- Delete: `front/src/lib/theme.js`, `front/src/lib/theme.test.js`, `front/src/routes/theme/` (route and its tests), `front/static/fonts/bebas-neue-400.woff2`, `inter-*.woff2`
- Modify: `front/src/lib/i18n/fr.js`, `en.js` (remove the `header.theme*` keys)

**Interfaces:**
- Produces: tokens on `:root` in `synthwave.css`, exactly `DESIGN.md`'s `colors` as `--primary`, `--on-primary`, `--bg`, `--bg-raised`, `--bg-sunken`, `--panel`, `--scrim`, `--line`, `--line-strong`, `--ink`, `--text`, `--muted`, `--faint`, `--ghost`, `--accent`, `--hot`, `--gold`, `--silver`, `--bronze`, `--win`, `--loss`, `--todo`; `--font-display: 'Orbitron', sans-serif`, `--font-body: 'Jost', sans-serif`, `--font-neon: 'Monoton', 'Orbitron', sans-serif`; `--radius: 6px`, `--radius-lg: 10px`, `--radius-pill: 999px`; the timing tokens of `DESIGN.md`'s Motion table (`--ease-out`, `--ease-switch-off`, `--dur-press`, `--dur-enter`, `--stagger`, `--dur-ignite: 800ms`); `--icon-filter`/`--icon-filter-on-accent` kept for badge glyphs. `styles.css` keeps `--page`, `--tabbar` and the shared utilities, and `@import './themes/synthwave.css';` first. `.num` becomes Jost 600 `tabular-nums`. `h1`, `h2` and `.label` take `DESIGN.md`'s typography (`h1` sunset gradient and glow, `h2` Monoton 2.6rem / 1.8rem below 600px). `<html>` loses `data-theme` (`%theme%` gone from `app.html` and the hook).
- Preloads in `app.html`: `orbitron-900.woff2` and `jost-variable.woff2`.

- [ ] **Step 1: Rewrite `styles.test.js` first**: tokens read from `themes/synthwave.css`'s `:root`; the light parity tests and the "redefines every theme token" test go; the contrast checks stay, on `--bg`, `--bg-raised`, `--bg-sunken` for `--ink`, `--text`, `--accent`, `--muted`, `--gold`, `--silver`, `--bronze`, `--win`, `--loss`, `--todo` (4.5:1) and `--faint` (3:1), plus `--on-primary` on `--primary` at 4.5:1 (the filled buttons); a new test: `styles.css` contains no `data-theme` and no `prefers-color-scheme`. In `hooks.server.test.js`, replace the theme cases by: the page carries no `data-theme`. In `Header.test.js`, drop the theme switch cases and add: no form posts to `/theme`.
- [ ] **Step 2: Run** `npx vitest run src/routes/styles.test.js src/hooks.server.test.js src/lib/components/Header.test.js` → FAIL.
- [ ] **Step 3: Implement**: the theme stylesheet, the font faces (`font-display: swap`), the deletions, the header without its theme form, `SWITCHES` and their CSS, `error.html` in the new fonts and colours (inline, since it loads before any stylesheet; system font fallback when the fonts do not load).
- [ ] **Step 4: Run** the tests → PASS; `npm test`, `npm run build` pass; `grep -rn "data-theme\|Bebas\|Inter'" src` finds nothing.
- [ ] **Step 5: Add** the Task 3 convention line to `CLAUDE.md`.
- [ ] **Step 6: Commit** `[FRONT] Synthwave tokens and fonts; light mode removed`.

---

### Task 4: The scene

**Kit:** ui
**Screens:** /2026/ranking, /2026/disciplines/10, /login, /, /catalog
**Failing-test check:** applies (`sunBands`, the variant choice).

**Files:**
- Create: `front/src/lib/scene.js`, `front/src/lib/scene.test.js`, `front/src/lib/components/Scene.svelte`, `front/src/lib/components/Scene.test.js`
- Modify: `front/src/routes/+layout.svelte` (render `<Scene variant={…} />` first in `.app`), `front/src/routes/layout.test.js`, `front/src/routes/catalog/+page.svelte` (a Scene section, both variants in a framed box)

**Interfaces:**
- Produces: `sunBands({ start = 0.46, count = 16 } = {}) -> Array<{ y: number, h: number, y1: number, h1: number }>`, in sun units (0 at the sun's top, 1 at its bottom): one entry per gap from `start` down, band period `p = 1 / count`, the k-th gap's top `y = start + (k + 1) * p - h` with `h = p * Math.min(0.06 + 0.08 * k, 0.75)` (the gap sits at the bottom of its band, as the mockup draws it), `y1`/`h1` the same gap one band later (the drift's end, which is the next gap's start); the last entry ends at or past 1. `HUB_ROUTES = new Set(['/', '/[year=year]'])`; `sceneVariant(routeId) -> 'large' | 'standard'`.
- `Scene.svelte` props: `variant: 'standard' | 'large'`. Renders an `aria-hidden="true"` wrapper with `pointer-events: none` and these fixed layers, each `position: fixed`: the sky (gradient from the prototype, under everything, `z-index: -2`), the sun (inline SVG `viewBox="0 0 100 100"`: a circle `r=50` with the prototype's gradient stops, masked by an SVG `<mask>` whose black rects are `sunBands()`'s gaps scaled ×100, each rect `data-band` with `--y0`, `--h0`, `--y1`, `--h1` set for Task 6's drift), the eclipse disc and corona, the horizon gradient, the grid plane (prototype's lines, perspective and mask), the still horizon fade. Sizes from the spec: standard horizon 470 px, sun 360 px (330 / 220 below 600 px), disc at the prototype's place up and to the left; large: sun 480 px (258), offset right by `0.16 × sun`, disc 432 px (232) centred on the page, its centre `0.08 × sun` above the sun's centre (−38 px / −21 px), horizon at the header plus 62 vh (50 svh below 600 px). The large variant also holds a `<slot name="title" />` centred in the disc (the hub passes the title SVG in Task 9).
- Nothing in the scene is focusable.

- [ ] **Step 1: Failing tests**: `scene.test.js`: `sunBands()` has 9 entries for the defaults (the gaps from 0.46 to 1 at period 1/16); the first `h` is `0.06 / 16` (toBeCloseTo), the second `0.14 / 16`; every `h1` equals the next entry's `h` and every `y1` the next entry's `y`; no `h` exceeds `0.75 / 16`; `sceneVariant('/')` and `sceneVariant('/[year=year]')` → `'large'`, `sceneVariant('/[year=year]/ranking')` and `sceneVariant(null)` → `'standard'`. `Scene.test.js`: the wrapper is `aria-hidden`, holds no focusable element, the mask has 9 `[data-band]` rects, the `large` variant renders its title slot.
- [ ] **Step 2: Run** `npx vitest run src/lib/scene.test.js src/lib/components/Scene.test.js` → FAIL.
- [ ] **Step 3: Implement** `scene.js`, `Scene.svelte` (values ported from `approved/prototype/directions.css`; static, no animation yet), the layout rendering it with `sceneVariant($page.route.id)`.
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass. Check at 375 that scrolling a long page (`/2026/disciplines/10`) moves no scene layer.
- [ ] **Step 5: Add** the Task 4 convention line to `CLAUDE.md`.
- [ ] **Step 6: Commit** `[FRONT] The Synthwave scene, fixed behind every page`.

---

### Task 5: The motion setting

**Kit:** ui
**Screens:** /account?as=player, /account?as=organiser, /2026/ranking?as=organiser
**Failing-test check:** applies.

**Files:**
- Create: `front/src/lib/motion.js`, `front/src/lib/motion.test.js`
- Modify: `front/src/hooks.server.js`, `front/src/hooks.server.test.js`, `front/src/app.html` (`<html lang="%lang%" data-motion="%motion%">`), `front/src/routes/account/+page.server.js`, `+page.svelte`, `page.server.test.js`, `page.test.js`, `front/src/lib/components/Header.svelte`, `Header.test.js`, `front/src/lib/components/builder/ToolSwitch.svelte` (an optional `name` prop and `value="on"`, so it posts in a form), `front/src/lib/i18n/fr.js`, `en.js`

**Interfaces:**
- Produces: `MOTION_COOKIE = 'motion'`; `motionFrom(value) -> 'off' | 'on'` (`'off'` only for `'off'`). The hook writes `data-motion` from the cookie. `/account`'s action `motion`: reads the form field `motion` (`'on'` when the switch is ticked, absent otherwise), sets `motion=off` (path `/`, a year, `sameSite: 'lax'`, `httpOnly: false`) or deletes the cookie, then `redirect(303, '/account')`. The load returns `motion: motionFrom(cookies.get(MOTION_COOKIE))` and serves an account that cannot register (`can_register` false and `is_person` false) with `profile: null`; the page then shows the motion section alone. Every account sees the motion section (above the danger zone, below the password form for a person).
- Header: an organiser gets the account link beside the ORGA pill whether or not they play (today only when `me.is_person`); its name stays `<first name> · Mon compte`.
- Strings (fr / en): `account.motion.title` « Animations » / "Animations"; `account.motion.label` « Animer le site sur cet appareil » / "Animate the site on this device"; `account.motion.hint` « Les animations restent coupées si l'appareil demande moins de mouvement. » / "Animations stay off if the device asks for reduced motion."; `account.motion.save` « Enregistrer » / "Save".

- [ ] **Step 1: Failing tests**:
  - `motion.test.js`: `motionFrom('off')` → `'off'`; `undefined`, `'on'`, `'OFF'` → `'on'`.
  - `hooks.server.test.js`: with cookie `motion=off` the page has `data-motion="off"`; without, `data-motion="on"`.
  - `account/page.server.test.js`: an organiser `/me/` (`is_staff: true, is_person: false, can_register: false`) → load resolves (no redirect), `profile` null, `/profile/` never called; the `motion` action with no `motion` field sets the cookie `off`, with `motion=on` deletes it, both redirect 303 to `/account`; a visitor still goes to `/login?next=/account`.
  - `account/page.test.js` (English and one French case): the organiser view shows the « Animations » heading and the switch, and no email, password, photo or danger-zone form; the switch is checked when `data.motion` is `'on'`.
  - `Header.test.js`: an organiser with `is_person: false` gets a link to `/account` beside the ORGA pill.
- [ ] **Step 2: Run** those files → FAIL.
- [ ] **Step 3: Implement.** The section is a plain POST form (`action="?/motion"`, never `use:enhance`, so the reload carries the new `data-motion`), `ToolSwitch` with `name="motion"`, a submit button.
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass.
- [ ] **Step 5: Commit** `[FRONT] Motion setting on /account for every account`.

---

### Task 6: The motion slots and the page change

**Kit:** ui; tags: motion
**Screens:** /2026/ranking, /2026/disciplines/10, /2026/disciplines/10?tab=all-time, /players, /2026/teams/1
**Failing-test check:** applies (`pageChange`, the gate test).

**Files:**
- Create: `front/src/routes/themes/synthwave-motion.css`, `front/src/lib/navigation.js`, `front/src/lib/navigation.test.js`, `front/src/routes/themes/motion.test.js`
- Modify: `front/src/routes/themes/synthwave.css` (`@import './synthwave-motion.css';` last), `front/src/routes/+layout.svelte` (`onNavigate`), `front/src/lib/components/Scene.svelte` (`data-slot` hooks only), the list components and pages that carry a slot: `routes/[year=year]/ranking/+page.svelte`, `routes/[year=year]/disciplines/[id]/+page.svelte`, `routes/players/+page.svelte`, `GameRow.svelte`, `MedalRank.svelte`; `BadgeSheet.svelte` (its `grow` keyframes move to the motion stylesheet)

**Interfaces:**
- Consumes: `Scene`'s `[data-band]` rects with `--y0/--h0/--y1/--h1` (Task 4).
- Produces: `pageChange(from, to, railPaths) -> { nav: 'section' } | { nav: 'inner', dir: 'fwd' | 'back' }`, where `from`/`to` are SvelteKit navigation targets (`{ route: { id }, url }`) and `railPaths` the pathnames of `.rail a` in order: different or missing route ids → `section`; same id → `inner`, `dir` `back` when both pathnames are in the rail and the target's index is lower, else (not both in the rail, or same index) `back` when leaving `?tab=` for no tab, else `fwd`.
- Slots, as attributes components expose: `data-slot="list-enter"` with `style="--i: {index}"` on ranking, result and leaderboard rows (index from the `each` block); `data-slot="figure"` on a row's value; `data-slot="winner"` on the rank-1 row; `data-slot="scroll-enter"` on schedule games; `data-slot="heading"` on `h1` and `h2` (the global `h1`/`h2` rules may be used instead). The motion stylesheet fills them with `DESIGN.md`'s Motion table: scene (grid roll 70 px every 1.4 s; bands drift one band every 2.8 s, each `[data-band]` rect animating `transform: translateY(var(--y0)) scaleY(var(--h0))` to `translateY(var(--y1)) scaleY(var(--h1))` with `transform-box: fill-box` and `transform-origin: top`), heading, list-enter, figure-ignite, scroll-enter (`animation-timeline: view()` inside `@supports`), winner, press, hover, page-change (the `::view-transition-*` rules for `[data-nav='section']` and `[data-nav='inner'][data-dir=…]`, `view-transition-name` on `h1` and the content blocks that push).
- Layout: `onNavigate` sets `document.documentElement.dataset.nav` (and `.dir` for inner) from `pageChange`, and deletes both when the transition's `finished` settles; no transition when `startViewTransition` is missing.

- [ ] **Step 1: Failing tests**:
  - `navigation.test.js`: `/2026/ranking` → `/2026/disciplines/10` is `section`; disciplines 10 → 11 with rail `['/2026/disciplines/10', '/2026/disciplines/11']` is `inner fwd`, 11 → 10 `inner back`; `/2026/disciplines/10` → `/2026/disciplines/10?tab=all-time` with an empty rail is `inner fwd`, and back is `inner back`; `/2026/teams/1` → `/2026/teams/2` with an empty rail is `inner fwd`; `from` null (first load) is `section`.
  - `motion.test.js` (reads the files): `synthwave-motion.css` is one `@media (prefers-reduced-motion: no-preference)` block whose every rule selector starts with `:root:not([data-motion='off'])` or is a `@keyframes`/`@supports` nested inside it; no other `.css` under `src/` and no `<style>` of a `.svelte` file under `src/` contains `@keyframes` or an `animation` declaration other than `animation: none`; no rule in `synthwave.css` sets `opacity: 0` (final states are the static ones, the motion file sets the starting frames).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the motion stylesheet (keyframes and durations ported from the prototype's Synthwave motion rounds), the slot attributes, `pageChange` and the layout's `onNavigate`.
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass. Under Chrome's 4× CPU slowdown at 375, scrolling `/2026/disciplines/10` shows no frame over 20 ms in a performance trace (the prototype's measure); record the figure in the report.
- [ ] **Step 5: Add** the Task 6 convention line to `CLAUDE.md`.
- [ ] **Step 6: Commit** `[FRONT] Motion slots and page change behind the motion gate`.

---

### Gate: the owner's phone check

After Task 6, before Task 7: the session runs `npm run kit:serve -- --port 4800` with Vite on the LAN (`serve.mjs` takes `--host`, passing `server.host: true` to Vite and listening on `0.0.0.0` for the proxy), gives the owner the LAN URL, and the owner judges the grid, the band drift, the page changes and the overall smoothness on the iPhone SE (2nd gen) and the iPhone 16e. No page is restyled before the owner's yes; fixes go into Tasks 4 to 6 as fix rounds. The direction test site is not used.

---

### Task 7: The discipline icons

**Kit:** ui
**Screens:** /2026/disciplines, /2026/disciplines/10, /, /players/34?tab=badges, /catalog
**Failing-test check:** applies (the `specialist` plain variant; the narrowed filter test).

**Files:**
- Create: `front/scripts/icons/drawings.mjs` (the 25 drawings as path data on the 64-unit grid), `front/scripts/icons/generate.mjs` (from `approved/gallery-d1.mjs`: writes the neon SVGs and the plain variants), `front/src/lib/img/icons-plain/*.svg`
- Modify: all 25 `front/src/lib/img/icons/*.svg` (generated), `front/src/lib/badges.js`, `front/src/lib/badges.test.js`, `front/src/routes/styles.test.js`, every component rendering `iconFor(` with a `filter: var(--icon-filter…)` rule (drop it for discipline icons; grow their CSS size by 80/64 so the drawing keeps today's visual size)

**Interfaces:**
- Produces: neon SVGs with `viewBox="-8 -8 80 80"`: cream core `#fff7dc` 1.8 wide over an amber tube `#ff9a3c` 6 wide blurred at 60 %, a cyan ghost (`#5cc8ff`, offset −3.2, −1.9) and a hot orange ghost (`#ff7b1c`, offset 3.5, 2.2), each a blurred tube plus a 2.4-wide line, `mix-blend-mode: screen`; plain SVGs with `viewBox="0 0 64 64"`, white round-capped strokes, no ghosts or glow. `plainIconFor(name) -> string` in `badges.js` (same stem rule as `iconFor`, `default.svg` fallback); `badgeGlyph({ code: 'specialist', discipline })` uses it.
- On an amber fill (the current discipline tile) the icon sits on its own dark inset (`--bg-sunken` circle), not recoloured.

- [ ] **Step 1: Failing tests**: `badges.test.js`: `badgeGlyph({ code: 'specialist', discipline: 'Relay' })` is the `icons-plain/relay.svg` asset and differs from `iconFor('Relay')`; an unknown discipline gives the plain `default.svg`. `styles.test.js`: the white-icon check now counts `badgeGlyph(` images only, and a new check fails when a file filters an `iconFor(` image (`filter: var(--icon-filter` in a rule whose selector targets it is too fine to parse: assert instead that the hub, discipline card, rail, tab bar and profile files no longer contain `--icon-filter` unless they also render `badgeGlyph(`).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Draw and generate**: one line drawing per discipline (current pictograms as the subject reference, not traced; retouch the relay baton and the volleyball seams), `node scripts/icons/generate.mjs`; implement `plainIconFor` and the CSS changes. `icons.test.js` keeps passing unchanged.
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass; the catalog shows every icon at 28 px readable.
- [ ] **Step 5: Add** the Task 7 convention line to `CLAUDE.md`.
- [ ] **Step 6: Commit** `[FRONT] Discipline icons redrawn in neon`.

---

### Restyle tasks (8 to 14): common rules

Each restyles its area's scoped `<style>` blocks to `DESIGN.md` (components, states, layout, data display) with no change in behaviour or copy: **Failing-test check:** exempt: restyle, no new behaviour. Existing tests keep passing; a test whose markup changes is updated in the same commit. Empty, loading and error states follow `DESIGN.md`'s States section. 375 (tab bar, phone scene), 768 (header tabs hidden, as today up to 999 px), 1440 (full header). Each ends with `npm test`, `npm run build` and one commit `[FRONT] Synthwave: <area>`.

### Task 8: Shell

**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /2026/ranking, /players, /login, /2026/nope, /catalog
**Files:** `Header.svelte`, `TabBar.svelte`, `Breadcrumb.svelte`, `src/routes/+error.svelte`, `src/error.html`, `src/routes/+layout.svelte`; their tests where markup changes.
Tabs per `DESIGN.md`'s `tab-current`; pills and selects as `DESIGN.md`'s controls; the phone menu panel on `--panel`; the error page in the panel style.

### Task 9: Hub

**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /, /2026, /catalog
**Files:** `EditionHub.svelte`, `EditionHub.test.js`; delete `src/lib/img/eclipse.png`.
**Interfaces:** consumes `Scene` `large` (Task 4): the hub stops drawing its own hero image; it passes `title.svg` to the scene's title slot through the layout (or the layout renders the title for the hub routes: the builder picks, the hub test pins that the title image has `alt="Olympic Warriors"` once). Everything per the spec's hub section: icons fixed in the scene (two zig-zag columns from 600 px, one row of small icons split in two halves under the horizon below 600 px), place and dates, countdown in fixed-width boxes, actions, edition chips; « Dates à venir » and the finished state as today. Reference: `approved/hub-round20/`.

### Task 10: Ranking and teams (Wave A)

**Wave:** A
**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /2026/ranking, /2026/teams/1, /2026/teams/3
**Files:** `routes/[year=year]/ranking/+page.svelte`, `routes/[year=year]/teams/[id]/+page.svelte`, `MedalRank.svelte`; their tests where markup changes. `GameRow` is Task 11's.

### Task 11: Disciplines (Wave A)

**Wave:** A
**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /2026/disciplines, /2026/disciplines/10, /2026/disciplines/10?tab=all-time, /2026/disciplines/11, /2026/disciplines/10?as=organiser
**Files:** `routes/[year=year]/disciplines/+page.svelte`, `routes/[year=year]/disciplines/[id]/+page.svelte`, `DisciplineCard.svelte`, `DisciplineRail.svelte`, `GameRow.svelte`, `AllTimeTable.svelte`, `PlaceList.svelte`, `StaffBar.svelte`, `ScoreSheet.svelte`; their tests where markup changes.

### Task 12: Players and profiles (Wave A)

**Wave:** A
**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /players, /players/34, /players/34?tab=badges, /players/34?as=player
**Files:** `routes/players/+page.svelte`, `routes/players/[id]/+page.svelte`, `Avatar.svelte`, `Showcase.svelte`, `Badge.svelte`, `BadgeCollection.svelte`, `BadgeSheet.svelte`, `PhotoEditor.svelte`; their tests where markup changes. Badge rings and metals take the new tokens; glyphs keep their style (spec non-goal).

### Task 13: Account and forms (Wave B)

**Wave:** B
**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /login, /forgot, /claim/x/y, /reset/x/y, /account?as=player, /account?as=organiser, /register?as=player
**Files:** `routes/login/*`, `routes/forgot/+page.svelte`, `routes/claim/[uid]/[token]/+page.svelte`, `routes/reset/[uid]/[token]/+page.svelte`, `routes/account/+page.svelte`, `routes/register/+page.svelte`, `PasswordLinkForm.svelte`, `RegistrationForm.svelte`, `StepProgress.svelte`; their tests where markup changes. Every form on `--panel`.

### Task 14: Organiser tools (Wave B)

**Wave:** B
**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /2027/builder?as=organiser, /2026/announce?as=organiser (or the 2027 path Task 1 recorded)
**Files:** `routes/[year=year]/builder/+page.svelte`, `routes/[year=year]/announce/+page.svelte`, `components/builder/*.svelte`; their tests where markup changes. No ambient motion and no row glow in the working area; skill bars and the compare table per `DESIGN.md`'s Chart colours.

Wave A is Tasks 10, 11, 12 (no shared file: `GameRow` and `PlaceList` are Task 11's alone); Wave B is Tasks 13 and 14 (`ToolSwitch` is Task 14's; Task 13 only uses it).

---

### Task 15: The announcement images

**Kit:** ui
**Screens:** /2026/announce?as=organiser (or the path Task 1 recorded)
**Failing-test check:** applies (palette, layout scene items, fonts).

**Files:**
- Modify: `front/src/lib/announce/palette.js`, `palette.test.js`, `layout.js`, `layout.test.js`, `draw.js`, `draw.test.js`

**Interfaces:**
- Consumes: `sunBands()` (Task 4).
- Produces: `PALETTE` keys `bg`, `raised`, `sunken`, `panel`, `line`, `lineStrong`, `ink`, `text`, `muted`, `primary`, `gold`, `hot`, each pinned to its token in `themes/synthwave.css` (`panel` and the `line` tokens as their rgba strings). `FAMILIES = { display: 'Orbitron, sans-serif', body: 'Jost, sans-serif' }`. New layout item types: `{ type: 'scene', width, horizon, sun: { cx, d }, disc: { cx, cy, r } }` (sky, glow, banded sun with `sunBands()`, disc and corona, grid and horizon fade, as `mock.html` draws them) and `{ type: 'panel', x, y, w, h }`; a text item may carry `gradient: 'sunset'` (stops `#fffbe8`, `#ffd166`, `#ff8a2a`, glow `rgba(255,130,40,.8)` blur `0.3 × size`), used on team names only. Poster: horizon 600 of width 1600, sun `d = 460` at `cx = width / 2 + 74`, disc `r = 210` at `cx = width / 2`, `cy = horizon − 230 − 37`, the title image centred in the disc (`logo`-like item `type: 'title'`), the logo top left, one Orbitron 500 line under the horizon, blocks start at 760. Card (1080): horizon 470, sun `d = 310` at `cx = 590`, disc `r = 140` at `cx = 540`, `cy = 470 − 155 − 25`, logo top left, the event line top right, the team name at y 420 in the gradient, players in one panel from y 516. Reference: `approved/announce-round20/mock.html` and its PNGs.

- [ ] **Step 1: Failing tests**: `palette.test.js` pins the new keys to the tokens; `layout.test.js`: the poster's first items are the background then one `scene` item whose disc centre is 37 above the sun's centre; every team block of a 12-team and a 16-team poster starts below the horizon and inside the width; a card's team name has `gradient: 'sunset'` and a 40-character name is fitted within `size − 2 × margin`; the card's players still choose 1, 2 or 3 columns by count (existing tests kept); `draw.test.js`: a `scene` item draws (the mock context records `arc`, `fill` and `clip` calls) and a gradient text item sets a `CanvasGradient` fill.
- [ ] **Step 2: Run** `npx vitest run src/lib/announce` → FAIL.
- [ ] **Step 3: Implement** the palette, the items, the painter, the fonts (`images.js`'s `fontsReady` waits for Orbitron and Jost).
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass; download the poster and a card from the announce page and compare with `approved/announce-round20/`.
- [ ] **Step 5: Commit** `[FRONT] Announcement images drawn on the Synthwave scene`.

---

### Task 16: `CLAUDE.md` and `DESIGN.md` brought up to date

**Kit:** exempt: documentation only.
**Failing-test check:** exempt: documentation.

**Files:** `CLAUDE.md` (Frontend architecture: replace the "Two themes, Scoreboard dark by default" paragraph with the Synthwave theme (stylesheets, `Scene`, motion gate and setting, `data-slot`, `pageChange`), the font sentence, the `--icon-filter` sentence, the `/theme` and light-mode mentions, the hub's `data-always-dark`, the account page's non-person case, the announce palette and fonts; Commands: `kit:serve`), `DESIGN.md` (its "What the token export does not carry" list marked done, the Performance floor's phone sentence from the gate's result).

- [ ] **Step 1:** Edit both files; `grep -n "Bebas\|Inter\b\|data-theme\|Scoreboard\|always-dark" CLAUDE.md` finds nothing stale.
- [ ] **Step 2: Commit** `[DOC] CLAUDE.md and DESIGN.md: the Synthwave theme`.

---

After the last task, the session runs `simplify`, the checks, the kit audit over the whole `screens:` line (its findings to the final review's fix wave or the owner's backlog), removes `adopted: no`, then the final review.
