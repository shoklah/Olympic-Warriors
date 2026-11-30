# Synthwave Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the approved Synthwave look (`DESIGN.md`) the front's only theme, on every page, with the kit's prerequisites (fake API, catalog, Playwright and axe) built first.

**Architecture:** Kit prerequisites first, then a foundation (tokens and fonts in one theme stylesheet, light mode removed, a fixed `Scene` component, the motion setting and the motion slots behind one gate, the page change), an owner phone check, the icon redraw, then the restyle area by area, the announcement images last. Components keep their scoped styles and read tokens; animations live only in the theme stylesheet's gated block and fill `data-slot` attributes the components expose.

**Tech Stack:** SvelteKit 2 / Svelte 4 (plain JS), Vitest + Testing Library, Node scripts, Playwright + `@axe-core/playwright` (kit checks only), canvas 2D (announcement images).

**Spec:** `docs/superpowers/specs/2026-11-30-synthwave-export-design.md` (commit `4953eaa`). Design reference: `DESIGN.md`. Approved mockups and prototype: `~/.claude/workflow-archive/2026-11-30-claude-eloquent-hawking-f7eb52-plan-kit/approved/` (`hub-round20/`, `announce-round20/` with `mock.html`, `prototype/directions.css`, `prototype/layout-onNavigate.diff`, `gallery-d1.mjs` and six sample icon SVGs, `icon-styles-d1.png`). The prototype's fonts: `/Users/shoklah/Work/Playground/Olympic-Warriors/.claude/worktrees/ow-direction/front/static/fonts-direction/` (`orbitron-latin-500-normal.woff2`, `orbitron-latin-900-normal.woff2`, `jost-latin-wght-normal.woff2`, `monoton-latin-400-normal.woff2`).

## Global Constraints

- Every token, font, component style, state and motion slot comes from `DESIGN.md`; the numbers it does not carry come from `approved/prototype/directions.css` (its Synthwave rounds, up to round 20) and `approved/announce-round20/mock.html`. Never copy the prototype's `:not(#_)`, `!important` or `[data-direction]` scaffolding.
- No server change: no model, migration, view or payload change.
- Never write to the dev database `mydb-dev`, nor to the direction test site (port 5174, its API on 3004, its database on 5440). No implementer starts a server; the session serves the fake API for the kit checks.
- **Session checks:** a step marked so needs a served page or a browser. The session running implementation does it itself while the fake API is up for the task's kit checks, and writes the result in the ledger (`Session check: task <N> <what> <result>`); a failed one goes back to the implementer as a failed check. The implementer skips these steps.
- `npm test` and `API_URL=http://localhost:3003 npm run build` (from `front/`; the worktree has no `front/.env`, and the build fails without `API_URL`) pass after every task, which is what `npm run build` means below; a test whose markup changes is updated in the same commit (page tests assert on text shapes, `CLAUDE.md`). Three tests pin CSS source text and need the same care when their component's styles change: `Avatar.test.js` (the `--size: var(--avatar-size, 1.5rem)` line and every `size` passed), `Badge.test.js` and `Showcase.test.js` (they read `.svelte` sources).
- One theme stylesheet: `front/src/routes/themes/synthwave.css` (tokens, slots, and at its end every `@keyframes` and `animation`, in one block behind the gate). No component or page tests which theme is on.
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

Task 1 creates `## Kits` and `## Code conventions` in the root `CLAUDE.md`; the tasks named add one line each, with the code that makes the rule true (owner, 2026-11-30: task by task, where the spec says the first task):

- Task 3: The theme lives in `front/src/routes/themes/synthwave.css`; components read its tokens and never test which theme is on.
- Task 4: Scene layers are `position: fixed` and never scroll; the sun's bands come from `sunBands()` in `$lib/scene.js`, for the site and the images alike.
- Task 6: Every `@keyframes` and `animation` lives in the gated block at the end of `themes/synthwave.css`; components expose `data-slot` attributes and `--i`, never their own animations.
- Task 7: Discipline icons carry their own colours (no `--icon-filter`); badge glyphs keep the filter; the `specialist` badge uses the plain variant.

## Kits

Kit `ui` (look `direction`) on tasks 2 to 15; Task 1 is `exempt` (tooling, no screen). Each kit task's Screens are paths of the fake API served by Task 1 (`/` is the upcoming 2027 hub, `/2026` the finished one). Tasks 2 to 7 are the foundation: their screens are half restyled by design (new tokens, fonts and scene under the old component styles), so each carries a `**Kit review judges:**` line naming what its kit review judges; the rest of the screen is not a finding until its restyle task.

---

### Task 1: The fake API, the kit's lines, Playwright and axe

**Kit:** exempt: tooling only, no screen changes.
**Failing-test check:** applies (the fake API's routes and the `?as=` cookie).

**Files:**
- Create: `front/scripts/fake-api/routes.js` (pure: method, path, token → status and body)
- Create: `front/scripts/fake-api/routes.test.js`
- Create: `front/scripts/fake-api/data.js` (the 2027 edition: richer than the test fixtures, for the fake API only; owner, 2026-11-30), `front/scripts/fake-api/avatar.svg` (one placeholder portrait)
- Create: `front/scripts/fake-api/serve.mjs` (the fake API on its own `node:http` server on `port + 1`, and `vite dev` on `--port` with one plugin for the `?as=` cookie injection; `API_URL=http://localhost:{port + 1}`)
- Modify: `front/vite.config.js` (Vitest `include` also takes `scripts/**/*.test.js`)
- Modify: `front/package.json`, `front/package-lock.json` (devDependencies `@playwright/test`, `@axe-core/playwright`; script `"kit:serve": "node scripts/fake-api/serve.mjs"`)
- Modify: `CLAUDE.md` (root: `## Kits`, `## Code conventions`, and the `kit:serve` command under Commands)

**Interfaces:**
- Produces: `respond({ method, path, token }) -> { status: number, body: any }` in `routes.js`; `TOKENS = { player: 'fake-player', organiser: 'fake-organiser' }`; `tokenFor(url: URL) -> string | null` (from `?as=`); the command `npm run kit:serve -- --port {port} [--host]`.
- Data: `/editions/` lists 2027 (upcoming: `start_date` `2027-10-02`, `end_date` `2027-10-03`, host `Domaine des Chênes`, `dates_confirmed: true`, registration open from 2026-11-01 to 2027-09-30) and 2026 (the `summary` fixture's edition). `/edition/year/2026/summary/` is `summary` (`summaryStaff` for the organiser token); `/edition/year/2027/summary/` is `summary2027` from `data.js`: its own `edition` object (year 2027, the host and dates above, `dates_confirmed: true`; the hub reads `summary.edition`), six disciplines named after the six sample icons (ids 20 to 25: Relay `RR`, Petanque `NO`, Rugby, Volleyball, Blindtest, Crossfit), four teams (ids 1 to 4) of 6, 8, 9 and 11 players with French names, two of them with accents, one 30 characters long, about half with `photo: '/media/avatars/fake-sm.webp'`, and no results, rounds or games (an upcoming edition). With the organiser token it is `summary2027Staff`: the same, both Relay and Petanque with `reveal_score: false`, Relay with one round of two games (one played with its scores, one not) and a `TeamResult` per team, Petanque without rounds and with stored points for two teams, so the organiser's controls (`editable` is true on the latest year only) have something to act on. Any `GET /media/avatars/*` answers `avatar.svg` (Vite's `/media` proxy follows `API_URL`). `/profiles/` is `leaderboard`, `/profile/34/` is `profile`, `/discipline/10/all-time/` is `allTime`, `/disciplines/all-time/` is `held`, `/builder/2027/` is `builderPayload` (its edition year rewritten to 2027), `/registration/` is `registrationPayload`, `/claim/x/y/` and `/password-reset/x/y/` answer `{ first_name: 'Léa', username: 'leamartin' }`. `/me/`: `fake-player` → `{ id: 34, first_name: 'Xavier', last_name: 'Baby', username: 'xbaby', email: 'x@example.test', is_staff: false, is_person: true, can_register: true, photo: null, photo_locked: false, showcase: { auto: true, codes: [] } }`; `fake-organiser` → the same shape with `id: 1`, `first_name: 'Hugo'`, `is_staff: true`, `is_person: false`, `can_register: false`; no or another token → 401. Any unknown path → 404 `{ error: 'not_found' }`. Writes (POST, PUT, PATCH, DELETE) answer 200 with a plausible body (the GET of the same path, `{}` when none, `{ token: 'fake-player', user_id: 34 }` for a claim or `/auth/token/`) and change nothing.
- Fixtures are imported from `../../src/lib/fixtures/*.js` (plain ESM).

- [ ] **Step 1: Write the failing tests** in `routes.test.js`:
  - `respond({ method: 'GET', path: '/editions/' })` → status 200, years `[2027, 2026]` in that order.
  - `/edition/year/2026/summary/` without a token deep-equals `summary`; with `TOKENS.organiser` deep-equals `summaryStaff`.
  - `/me/` with no token → 401; with `TOKENS.player` → `is_person: true, id: 34`; with `TOKENS.organiser` → `is_staff: true, is_person: false`.
  - `/profile/34/` → `profile`; `/profile/99/` → 404.
  - `respond({ method: 'PUT', path: '/registration/', token: TOKENS.player })` → 200, and a following `GET /registration/` still deep-equals `registrationPayload` (writes change nothing).
  - `/edition/year/2027/summary/`: `edition.year` is 2027; at least 6 disciplines and 4 teams, each team of 6 to 11 players; no games without a token; with `TOKENS.organiser`, discipline 20 has games and discipline 21 has no round and at least one result with points.
  - `/media/avatars/anything.webp` → 200 with an image content type.
  - `tokenFor(new URL('http://x/2026?as=organiser'))` → `'fake-organiser'`; `?as=player` → `'fake-player'`; `?as=root` and no `as` → `null`.
- [ ] **Step 2: Run** `npx vitest run scripts/fake-api/routes.test.js` → FAIL (module missing).
- [ ] **Step 3: Implement `routes.js`** (a table of path patterns to handlers; trailing slash as the API has it; `respond` may return `{ status, body, type }` for the image) **, `data.js` and `serve.mjs`**: a `node:http` server on `127.0.0.1:<port + 1>` answering every request through `respond()` (JSON unless `type`); `process.env.API_URL` set to `http://localhost:<port + 1>` before Vite's `createServer({ server: { port, strictPort: true, host } })`, with one plugin whose `configureServer(server)` adds one `server.middlewares.use` handler: for any request where `tokenFor(url)` is non-null, `token=<value>` appended to `req.headers.cookie` and `Set-Cookie: token=<value>; Path=/; SameSite=Lax` on the response. The fake API cannot live under the dev server's own origin: SvelteKit's server `fetch` routes a same-origin URL to its own router and never reaches a Vite middleware. `--host` sets `server.host: true` (the fake API stays on loopback: only the front's server calls it). Default port 4173; both servers close on SIGINT and SIGTERM.
- [ ] **Step 4: Run** the tests → PASS. **Session check:** `npm run kit:serve -- --port 4800` in the background, `curl -s localhost:4800/2026/ranking | grep -c Bisons` → at least 1, `curl -s 'localhost:4800/account?as=player' -o /dev/null -w '%{http_code}'` → 200, `curl -s 'localhost:4800/2027/disciplines/20?as=organiser' | grep -c 'Clore\|Masqu\|Dévoiler'` → at least 1 (an organiser control renders); stop it.
- [ ] **Step 5: Install the checks**: `npm i -D @playwright/test @axe-core/playwright` and `npx playwright install chromium`.
- [ ] **Step 6: Write the kit lines** in the root `CLAUDE.md`, a new `## Kits` before `## Knowledge graph`:

```
- ui
  - serve: npm run kit:serve -- --port {port}
  - base-url: http://localhost:{port}
  - checks-from: front
  - look: direction
  - adopted: no
  - screens: /, /2026, /2026/ranking, /2026/teams/1, /2026/disciplines, /2026/disciplines/10, /2026/disciplines/10?tab=all-time, /2026/disciplines/11, /2027/disciplines/20?as=organiser, /2027/disciplines/21?as=organiser, /2026/ranking?as=organiser, /2026/teams/3, /2026/nope, /players, /players/34, /players/34?tab=badges, /players/34?as=player, /login, /forgot, /claim/x/y, /reset/x/y, /account?as=player, /account?as=organiser, /register?as=player, /2027/builder?as=organiser, /2027/announce?as=organiser, /catalog, /catalog?open=BadgeSheet, /catalog?open=ScoreSheet, /catalog?open=PhotoEditor, /catalog?open=PlayerSheet, /catalog?open=menu
```

  and an empty `## Code conventions` after it (the later tasks add their lines). Add `npm run kit:serve -- --port 4800` with a one-line explanation under Commands' front paragraph.
- [ ] **Step 7: Commit** `[FRONT] Fake API and kit setup for the UI checks`.


---

### Task 2: The component catalog

**Kit:** ui
**Screens:** /catalog, /catalog?open=BadgeSheet, /catalog?open=menu
**Kit review judges:** that every shared component and state is present and labelled; not the look.
**Failing-test check:** applies (`/catalog` answers 404 outside dev; `?open=`).

**Files:**
- Create: `front/src/routes/catalog/+page.server.js`, `+page.svelte`, `page.server.test.js`, `page.test.js`
- Modify: `front/src/routes/+layout.svelte` (`/catalog` in `NO_TAB_BAR`)

**Interfaces:**
- Produces: `load()` throws `error(404)` unless `dev` from `$app/environment`; else returns the fixtures the page renders.
- The page: one section per shared component of `src/lib/components/` and `src/lib/components/builder/` (`<h2>` with the component's file name), each variant and state side by side, from the fixtures (`summary`, `summaryStaff`, `leaderboard`, `profile`, `allTime`, `held`, `builderPayload`, `registrationPayload`). Dialogs (`BadgeSheet`, `ScoreSheet`, `PhotoEditor`, `PlayerSheet`) are opened by a button in their section, and already open on load when the URL carries `?open=<Component>` (read from `$page.url.searchParams`), so a screenshot can show them; `?open=menu` renders the `Header` section with its phone menu panel open (the catalog clicks the section's `Menu` button on mount; `Header` itself gains no prop). `Scene` gets its section in Task 4.

- [ ] **Step 1: Failing tests**: with `vi.mock('$app/environment', () => ({ dev: false }))`, `load()` rejects with status 404; with `dev: true` it resolves to an object holding `summary`. `page.test.js`: with `?open=BadgeSheet` a dialog is in the document on render, without it none is.
- [ ] **Step 2: Run** `npx vitest run src/routes/catalog` → FAIL.
- [ ] **Step 3: Implement** the load and the page (plain layout: a `.page` column, sections stacked; no styles beyond tokens).
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass.
- [ ] **Step 5: Commit** `[FRONT] Component catalog at /catalog (dev only)`.

---

### Task 3: Tokens, fonts and light mode removed

**Kit:** ui
**Screens:** /2026/ranking, /, /players/34, /login, /catalog
**Kit review judges:** tokens, fonts and heading typography against `DESIGN.md`, text contrast, and that no theme switch is left; component shapes are still the old ones.
**Failing-test check:** applies (contrast checks on the new tokens; the light-mode tests go).

**Files:**
- Create: `front/src/routes/themes/synthwave.css`; `front/static/fonts/orbitron-500.woff2`, `orbitron-900.woff2`, `jost-variable.woff2`, `monoton-400.woff2` (copied from the prototype's fonts folder); keep `front/static/fonts/OFL.txt` and add each family's OFL notice to it.
- Modify: `front/src/routes/styles.css`, `front/src/routes/styles.test.js`, `front/src/app.html`, `front/src/error.html`, `front/src/hooks.server.js`, `front/src/hooks.server.test.js`, `front/src/lib/components/Header.svelte`, `front/src/lib/components/Header.test.js`, `front/src/lib/components/EditionHub.svelte` (drop `data-always-dark` only), `front/src/lib/components/EditionHub.test.js` (its `data-always-dark` case goes), `front/src/lib/announce/palette.js`, `palette.test.js`, `layout.js`, `layout.test.js`, `draw.test.js`, `images.js`, `images.test.js` (the images' colours and font names follow the tokens now, so nothing is left on the deleted fonts; Task 15 redraws the layouts)
- Delete: `front/src/lib/theme.js`, `front/src/lib/theme.test.js`, `front/src/routes/theme/` (route and its tests), `front/static/fonts/bebas-neue-400.woff2`, `inter-*.woff2`
- Modify: `front/src/lib/i18n/fr.js`, `en.js` (remove `header.theme`, `header.toLight`, `header.toDark`)

**Interfaces:**
- Produces: tokens on `:root` in `synthwave.css`, exactly `DESIGN.md`'s `colors` as `--primary`, `--on-primary`, `--bg`, `--bg-raised`, `--bg-sunken`, `--panel`, `--scrim`, `--line`, `--line-strong`, `--ink`, `--text`, `--muted`, `--faint`, `--ghost`, `--accent`, `--hot`, `--gold`, `--silver`, `--bronze`, `--win`, `--loss`, `--todo`; `--font-display: 'Orbitron', sans-serif`, `--font-body: 'Jost', sans-serif`, `--font-neon: 'Monoton', 'Orbitron', sans-serif`; `--radius: 6px`, `--radius-lg: 10px`, `--radius-pill: 999px`; the timing tokens of `DESIGN.md`'s Motion table (`--ease-out`, `--ease-switch-off`, `--dur-press`, `--dur-enter`, `--stagger`, `--dur-ignite: 800ms`); `--icon-filter`/`--icon-filter-on-accent` kept for badge glyphs. `styles.css` keeps `--page`, `--tabbar` and the shared utilities, and `@import './themes/synthwave.css';` first. `.num` becomes Jost 600 `tabular-nums`. `h1`, `h2` and `.label` take `DESIGN.md`'s typography (`h1` sunset gradient and glow, `h2` Monoton 2.6rem / 1.8rem below 600px). `<html>` loses `data-theme` (`%theme%` gone from `app.html` and the hook).
- Preloads in `app.html`: `orbitron-900.woff2` and `jost-variable.woff2`.
- Announce: `PALETTE` keeps its current keys with the new tokens' values, `palette.test.js` reading `themes/synthwave.css`'s `:root` instead of `styles.css`; `FAMILIES = { display: 'Orbitron, sans-serif', body: 'Jost, sans-serif' }` in `layout.js`; `FACES` in `images.js` becomes `['900 40px Orbitron', '500 20px Orbitron', '400 20px Jost', '600 20px Jost']`, and the weights `layout.js` asks of the display face become 900 (Orbitron has no 400 here). The tests asserting the font strings follow.

- [ ] **Step 1: Rewrite `styles.test.js` first**: tokens read from `themes/synthwave.css`'s `:root`; the light parity tests and the "redefines every theme token" test go; the contrast checks stay, on `--bg`, `--bg-raised`, `--bg-sunken` for `--ink`, `--text`, `--accent`, `--muted`, `--gold`, `--silver`, `--bronze`, `--win`, `--loss`, `--todo` (4.5:1) and `--faint` (3:1), plus `--on-primary` on `--primary` at 4.5:1 (the filled buttons). In `hooks.server.test.js` and `Header.test.js`, the theme cases go; `palette.test.js` reads the theme stylesheet; the announce tests expect Orbitron and Jost.
- [ ] **Step 2: Run** `npx vitest run src/routes/styles.test.js src/hooks.server.test.js src/lib/components/Header.test.js src/lib/announce` → FAIL.
- [ ] **Step 3: Implement**: the theme stylesheet, the font faces (`font-display: swap`), the deletions, the header without its theme form, `SWITCHES` and their CSS, `error.html` in the new fonts and colours (inline, since it loads before any stylesheet; system font fallback when the fonts do not load).
- [ ] **Step 4: Run** the tests → PASS; `npm test`, `npm run build` pass; `grep -rnE "data-theme|data-always-dark|prefers-color-scheme|action=\"/theme\"|lib/theme|Bebas|Inter\b" src` finds nothing.
- [ ] **Step 5: Add** the Task 3 convention line to `CLAUDE.md`.
- [ ] **Step 6: Commit** `[FRONT] Synthwave tokens and fonts; light mode removed`.

---

### Task 4: The scene

**Kit:** ui
**Screens:** /2026/ranking, /2026/disciplines/10, /login, /, /2026/nope, /catalog
**Kit review judges:** the scene alone (sizes, places, bands, layers fixed, nothing focusable) against the prototype and `approved/hub-round20/`; the hub's own content is Task 9's.
**Failing-test check:** applies (`sunBands`, the variant choice).

**Files:**
- Create: `front/src/lib/scene.js`, `front/src/lib/scene.test.js`, `front/src/lib/components/Scene.svelte`, `front/src/lib/components/Scene.test.js`
- Modify: `front/src/routes/+layout.svelte` (render `<Scene variant={…} />` first in `.app`), `front/src/routes/layout.test.js`, `front/src/routes/catalog/+page.svelte` (a Scene section, both variants in a framed box)

**Interfaces:**
- Produces: `sunBands({ start = 0.46, count = 16 } = {}) -> Array<{ y: number, h: number, y1: number, h1: number }>`, in sun units (0 at the sun's top, 1 at its bottom): one entry per gap from `start` down, band period `p = 1 / count`, the k-th gap's top `y = start + (k + 1) * p - h` with `h = p * Math.min(0.06 + 0.08 * k, 0.75)` (the gap sits at the bottom of its band, as the mockup draws it), `y1`/`h1` the same gap one band later (the drift's end, which is the next gap's start); the last entry ends at or past 1. - `Scene.svelte` props: `variant: 'standard' | 'large'`. Renders an `aria-hidden="true"` wrapper with `pointer-events: none` and these fixed layers, each `position: fixed`: the sky (gradient from the prototype, under everything, `z-index: -2`), the sun (inline SVG `viewBox="0 0 100 100"`: a circle `r=50` with the prototype's gradient stops, masked by an SVG `<mask>` whose black rects are `sunBands()`'s gaps scaled ×100, each rect `data-band` with `--y0`, `--h0`, `--y1`, `--h1` set for Task 6's drift), the eclipse disc and corona, the horizon gradient, the grid plane (prototype's lines, perspective and mask), the still horizon fade. Sizes from the spec: standard horizon 470 px, sun 360 px (330 / 220 below 600 px), disc at the prototype's place up and to the left; large: sun 480 px (258), offset right by `0.16 × sun`, disc 432 px (232) centred on the page, its centre `0.08 × sun` above the sun's centre (−38 px / −21 px), horizon at the header plus 62 vh (50 svh below 600 px).
- Nothing in the scene is focusable.

- [ ] **Step 1: Failing tests**: `scene.test.js`: `sunBands()` has 9 entries for the defaults (the gaps from 0.46 to 1 at period 1/16); the first `h` is `0.06 / 16` (toBeCloseTo), the second `0.14 / 16`; every `h1` equals the next entry's `h` and every `y1` the next entry's `y`; no `h` exceeds `0.75 / 16`. `Scene.test.js`: the wrapper is `aria-hidden`, holds no focusable element, the mask has 9 `[data-band]` rects. `layout.test.js`: the hub routes render the `large` scene, `/[year=year]/ranking`, an unmatched 404 and an error on a hub route (`$page.error` set on `/[year=year]`, as `/2031` gives) the `standard` one.
- [ ] **Step 2: Run** `npx vitest run src/lib/scene.test.js src/lib/components/Scene.test.js` → FAIL.
- [ ] **Step 3: Implement** `scene.js`, `Scene.svelte` (values ported from `approved/prototype/directions.css`; static, no animation yet), the layout rendering it with `$: variant = !$page.error && HUB.has($page.route.id) ? 'large' : 'standard'` beside `NO_TAB_BAR` (`HUB = new Set(['/', '/[year=year]'])`).
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass. **Session check:** at 375, scrolling a long page (`/2026/disciplines/10`) moves no scene layer.
- [ ] **Step 5: Add** the Task 4 convention line to `CLAUDE.md`.
- [ ] **Step 6: Commit** `[FRONT] The Synthwave scene, fixed behind every page`.

---

### Task 5: The motion setting

**Kit:** ui
**Screens:** /account?as=player, /account?as=organiser, /2026/ranking?as=organiser
**Kit review judges:** the motion section's states and copy, and the header's account link; the forms' look is Task 13's.
**Failing-test check:** applies.

**Files:**
- Create: `front/src/lib/motion.js`, `front/src/lib/motion.test.js`
- Modify: `front/src/hooks.server.js`, `front/src/hooks.server.test.js`, `front/src/app.html` (`<html lang="%lang%" data-motion="%motion%">`), `front/src/routes/account/+page.server.js`, `+page.svelte`, `page.server.test.js`, `page.test.js`, `front/src/lib/components/Header.svelte`, `Header.test.js`, `front/src/lib/components/builder/ToolSwitch.svelte` (an optional `name` prop, so it posts in a form), `front/src/lib/i18n/fr.js`, `en.js`

**Interfaces:**
- Produces: `MOTION_COOKIE = 'motion'`; `motionFrom(value) -> 'off' | 'on'` (`'off'` only for `'off'`). The hook writes `data-motion` from the cookie. `/account`'s action `motion`: reads the form field `motion` (`'on'` when the switch is ticked, absent otherwise), sets `motion=off` (path `/`, a year, `sameSite: 'lax'`, `httpOnly: false`) or deletes the cookie, then `redirect(303, '/account')`. The load returns `motion: motionFrom(cookies.get(MOTION_COOKIE))` and serves an account that cannot register (`can_register` false and `is_person` false) with `profile: null`; the page then shows the motion section alone. Every account sees the motion section (above the danger zone, below the password form for a person).
- Header: every logged-in account gets the account link (owner, 2026-11-30): `hasAccount` becomes `Boolean(me)`, so an organiser has it beside the ORGA pill whether or not they play, and a logged-in account that is neither staff nor a person gets a link where it had plain text; its name stays `<first name> · Mon compte`.
- Strings (fr / en): `account.motion.title` « Animations » / "Animations"; `account.motion.label` « Animer le site sur cet appareil » / "Animate the site on this device"; `account.motion.hint` « Les animations restent coupées si l'appareil demande moins de mouvement. » / "Animations stay off if the device asks for reduced motion."; `account.motion.save` « Enregistrer » / "Save".

- [ ] **Step 1: Failing tests**:
  - `motion.test.js`: `motionFrom('off')` → `'off'`; `undefined`, `'on'`, `'OFF'` → `'on'`.
  - `hooks.server.test.js`: with cookie `motion=off` the page has `data-motion="off"`; without, `data-motion="on"`.
  - `account/page.server.test.js`: an organiser `/me/` (`is_staff: true, is_person: false, can_register: false`) → load resolves (no redirect), `profile` null, `/profile/` never called; the `motion` action with no `motion` field sets the cookie `off`, with `motion=on` deletes it, both redirect 303 to `/account`; a visitor still goes to `/login?next=/account`.
  - `account/page.test.js` (English and one French case): the organiser view shows the « Animations » heading and the switch, and no email, password, photo or danger-zone form; the switch is checked when `data.motion` is `'on'`.
  - `Header.test.js`: an organiser with `is_person: false` gets a link to `/account` beside the ORGA pill; a logged-in account with `is_staff`, `is_person` and `can_register` all false gets one too (the existing plain-text case is replaced).
- [ ] **Step 2: Run** those files → FAIL.
- [ ] **Step 3: Implement.** The section is a plain POST form (`action="?/motion"`, never `use:enhance`, so the reload carries the new `data-motion`), `ToolSwitch` with `name="motion"`, a submit button.
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass.
- [ ] **Step 5: Commit** `[FRONT] Motion setting on /account for every account`.

---

### Task 6: The motion slots and the page change

**Kit:** ui; tags: motion
**Screens:** /2026/ranking, /2026/disciplines/10, /2026/disciplines/10?tab=all-time, /players, /2026/teams/1
**Kit review judges:** the motion slots against `DESIGN.md`'s Motion table, and the final state with motion off; row and tile shapes are still the old ones.
**Failing-test check:** applies (`pageChange`, the gate test).

**Files:**
- Create: `front/src/lib/navigation.js`, `front/src/lib/navigation.test.js`, `front/src/routes/themes/motion.test.js`
- Modify: `front/src/routes/themes/synthwave.css` (the gated block at its end), `front/src/routes/+layout.svelte` (`onNavigate`), `front/src/lib/components/Scene.svelte` (`data-slot` hooks only), the list components and pages that carry a slot: `routes/[year=year]/ranking/+page.svelte`, `routes/[year=year]/disciplines/[id]/+page.svelte`, `routes/players/+page.svelte`, `GameRow.svelte`, `MedalRank.svelte`; `DisciplineCard.svelte`, `DisciplineRail.svelte`, `EditionHub.svelte` (`data-slot="tile"`), `Header.svelte`, `TabBar.svelte` (`data-slot="tab"`), `AllTimeTable.svelte`, `routes/[year=year]/teams/[id]/+page.svelte` (`data-slot="row"`); `BadgeSheet.svelte` (its `grow` keyframes move into the gated block); `front/src/routes/styles.css` (the reduced-motion block's comment); `front/src/routes/layout.test.js`

**Interfaces:**
- Consumes: `Scene`'s `[data-band]` rects with `--y0/--h0/--y1/--h1` (Task 4).
- Produces: `pageChange(from, to, railPaths) -> { nav: 'section' } | { nav: 'inner', dir: 'fwd' | 'back' }`, where `from`/`to` are SvelteKit navigation targets (`{ route: { id }, url }`) and `railPaths` the pathnames of `.rail a` in order: different or missing route ids → `section`; same id → `inner`, `dir` `back` when both pathnames are in the rail and the target's index is lower, else (not both in the rail, or same index) `back` when leaving `?tab=` for no tab, else `fwd`.
- Slots, as attributes components expose: `data-slot="list-enter"` with `style="--i: {index}"` on ranking, result and leaderboard rows (index from the `each` block); `data-slot="figure"` on a row's value; `data-slot="winner"` on the rank-1 row; `data-slot="scroll-enter"` on schedule games; `data-slot="tile"` on discipline cards, rail tiles and the hub's edition chips, `data-slot="tab"` on the header's and the tab bar's items, `data-slot="row"` on every list row that is a link (the `list-enter` rows carry both, space-separated, matched with `~=`): these three are what the press and hover slots fill (a tile sinks to 0.93, a row nudges 5 px right, the glow fades in over 250 ms); the heading slot fills the global `h1` and `h2`. The gated block fills them with `DESIGN.md`'s Motion table: scene (grid roll 70 px every 1.4 s; bands drift one band every 2.8 s, each `[data-band]` rect animating `transform: translateY(var(--y0)) scaleY(var(--h0))` to `translateY(var(--y1)) scaleY(var(--h1))` with `transform-box: fill-box` and `transform-origin: top`), heading, list-enter, figure-ignite, scroll-enter (`animation-timeline: view()` inside `@supports`), winner, press, hover, page-change (the `::view-transition-*` rules for `[data-nav='section']` and `[data-nav='inner'][data-dir=…]`, `view-transition-name` on `h1` and the content blocks that push).
- Layout: `onNavigate` sets `document.documentElement.dataset.nav` (and `.dir` for inner) from `pageChange`, and deletes both when the transition's `finished` settles; no transition at all (it returns before `startViewTransition`, so not even the browser's default cross-fade) when `startViewTransition` is missing, when `document.documentElement.dataset.motion === 'off'`, or when `matchMedia('(prefers-reduced-motion: reduce)').matches`.
- Motion off against reduced motion: the press and hover transitions sit in the gated block too, so both settings stop every animation and transition of the theme. `styles.css` keeps its `prefers-reduced-motion: reduce` block (`transition-duration` and `animation-duration` at `0.01ms !important`) as the net for the components' own scoped transitions, which `data-motion='off'` alone leaves running (short state changes such as a focus ring or a sheet opening: accepted, they are not ambient motion).

- [ ] **Step 1: Failing tests**:
  - `navigation.test.js`: `/2026/ranking` → `/2026/disciplines/10` is `section`; disciplines 10 → 11 with rail `['/2026/disciplines/10', '/2026/disciplines/11']` is `inner fwd`, 11 → 10 `inner back`; `/2026/disciplines/10` → `/2026/disciplines/10?tab=all-time` with an empty rail is `inner fwd`, and back is `inner back`; `/2026/teams/1` → `/2026/teams/2` with an empty rail is `inner fwd`; `from` null (first load) is `section`.
  - `layout.test.js`: with `document.startViewTransition` stubbed, a navigation calls it when motion is on, and never when `data-motion="off"` is on the root or `matchMedia` reports reduced motion.
  - `motion.test.js` (reads the files; an animation declaration is `/(^|[;{\s])animation(-name)?\s*:/`, so `animation-duration` in `styles.css`'s reduced-motion block is not one): every `@keyframes` and animation declaration of `synthwave.css` sits inside its one `@media (prefers-reduced-motion: no-preference)` block at the file's end, whose rule selectors all start with `:root:not([data-motion='off'])` (a `@keyframes` or `@supports` nested inside it aside); no other `.css` under `src/` and no `<style>` of a `.svelte` file under `src/` contains `@keyframes` or an animation declaration other than `animation: none`; no rule in `synthwave.css` sets `opacity: 0` outside the gated block (final states are the static ones, the gated block sets the starting frames).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the gated block (keyframes and durations ported from the prototype's Synthwave motion rounds), the slot attributes, `pageChange` and the layout's `onNavigate`.
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass. **Session check:** under Chrome's 4× CPU slowdown at 375, scrolling `/2026/disciplines/10` shows no frame over 20 ms in a performance trace (the prototype's measure); the figure goes in the ledger.
- [ ] **Step 5: Add** the Task 6 convention line to `CLAUDE.md`.
- [ ] **Step 6: Commit** `[FRONT] Motion slots and page change behind the motion gate`.

---

### Gate: the owner's phone check

After Task 6, before Task 7: the session runs `npm run kit:serve -- --port 4800` with `--host` (Vite on the LAN; the fake API stays on loopback), gives the owner the LAN URL, and the owner judges the grid, the band drift, the page changes and the overall smoothness on the iPhone SE (2nd gen) and the iPhone 16e. No page is restyled before the owner's yes; fixes go into Tasks 4 to 6 as fix rounds. The direction test site is not used.

---

### Task 7: The discipline icons

**Kit:** ui
**Screens:** /2026/disciplines, /2026/disciplines/10, /, /players/34?tab=badges, /catalog
**Kit review judges:** the icons (style against `icon-styles-d1.png`, legible at 28 px, visual size kept, the dark inset on an amber tile, the `specialist` badge unchanged); the cards and tiles around them are Task 11's.
**Failing-test check:** applies (the `specialist` plain variant; the narrowed filter test).

**Files:**
- Create: `front/scripts/icons/drawings.mjs` (the 25 drawings as path data on the 64-unit grid), `front/scripts/icons/generate.mjs` (from `approved/gallery-d1.mjs`: writes the neon SVGs and the plain variants), `front/src/lib/img/icons-plain/*.svg`
- Modify: all 25 `front/src/lib/img/icons/*.svg` (generated), `front/src/lib/badges.js`, `front/src/lib/badges.test.js`, `front/src/routes/styles.test.js`, every component rendering `iconFor(` with a `filter: var(--icon-filter…)` rule (drop it for discipline icons; grow their CSS size by 80/64 so the drawing keeps today's visual size)

**Interfaces:**
- Produces: neon SVGs with `viewBox="-8 -8 80 80"`: cream core `#fff7dc` 1.8 wide over an amber tube `#ff9a3c` 6 wide blurred at 60 %, a cyan ghost (`#5cc8ff`, offset −3.2, −1.9) and a hot orange ghost (`#ff7b1c`, offset 3.5, 2.2), each a blurred tube plus a 2.4-wide line, `mix-blend-mode: screen`; plain SVGs with `viewBox="0 0 64 64"`, white round-capped strokes, no ghosts or glow. `plainIconFor(name) -> string` in `badges.js` (the exported `iconSlug` of `icons.js` looked up in an `icons-plain` glob, `default.svg` fallback); `badgeGlyph({ code: 'specialist', discipline })` uses it.
- On an amber fill (the current discipline tile) the icon sits on its own dark inset (`--bg-sunken` circle), not recoloured.

- [ ] **Step 1: Failing tests**: `badges.test.js`: `badgeGlyph({ code: 'specialist', discipline: 'Relay' })` is the `icons-plain/relay.svg` asset and differs from `iconFor('Relay')`; an unknown discipline gives the plain `default.svg`. `styles.test.js`: the white-icon check's pattern narrows from `/iconFor\(|badgeGlyph\(/` to `badgeGlyph\(` (and its `EXEMPT` list goes).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Draw and generate**: one line drawing per discipline (current pictograms as the subject reference, not traced; retouch the relay baton and the volleyball seams), `node scripts/icons/generate.mjs`; implement `plainIconFor` and the CSS changes. `icons.test.js` keeps passing unchanged.
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass. **Session check:** the catalog shows every icon readable at 28 px.
- [ ] **Step 5: Add** the Task 7 convention line to `CLAUDE.md`.
- [ ] **Step 6: Commit** `[FRONT] Discipline icons redrawn in neon`.

---

### Restyle tasks (8 to 14): common rules

Each restyles its area's scoped `<style>` blocks to `DESIGN.md` (components, states, layout, data display) with no change in behaviour or copy: **Failing-test check:** exempt: restyle, no new behaviour. Existing tests keep passing; a test whose markup changes is updated in the same commit, and so is a test pinning CSS source text (`Avatar.test.js`, `Badge.test.js`, `Showcase.test.js`: Tasks 8 and 12). The tasks run in sequence, in this order: areas render each other's components (a team page draws Task 11's `GameRow`, a discipline page Task 10's `MedalRank`, the account page Task 14's `ToolSwitch`, the builder Task 13's `StepProgress`), so no wave. A component belongs to the task that lists it; a later task that finds it wrong on its own screens says so in its report rather than restyling it. Empty, loading and error states follow `DESIGN.md`'s States section. 375 (tab bar, phone scene), 768 (header tabs hidden, as today up to 999 px), 1440 (full header). Each ends with `npm test`, `npm run build` and one commit `[FRONT] Synthwave: <area>`.

### Task 8: Shell

**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /2026/ranking, /players, /login, /2026/nope, /catalog, /catalog?open=menu
**Files:** `Header.svelte`, `TabBar.svelte`, `Breadcrumb.svelte`, `src/routes/+error.svelte`, `src/error.html`, `src/routes/+layout.svelte`; their tests where markup changes.
Tabs per `DESIGN.md`'s `tab-current`; pills and selects as `DESIGN.md`'s controls; the phone menu panel on `--panel`; the error page in the panel style. `Header`'s avatar keeps a rem `size` (`Avatar.test.js`). **Session check:** `error.html` is served before any layout and has no route: open `front/src/error.html` as a file at 375 and 1440 (its `%sveltekit.status%` and `%sveltekit.error.message%` placeholders show as text) and compare with `+error.svelte` on `/2026/nope`.

### Task 9: Hub

**Failing-test check:** exempt: the hub shows the same content in the same states (icons, place and dates, countdown, actions, chips, « Dates à venir », finished); only where it is drawn changes, and the one markup rule that could break, the title staying a named image outside the scene's `aria-hidden`, is pinned by an `EditionHub.test.js` assertion added here (`getByRole('img', { name: … })` finds the title).
**Kit:** ui
**Screens:** /, /2026, /catalog
**Files:** `EditionHub.svelte`, `EditionHub.test.js`; delete `src/lib/img/eclipse.png`.
**Interfaces:** consumes `Scene` `large` (Task 4): the hub stops drawing its own hero image; `EditionHub` keeps its title `<img>` (and its alt text), positioned `fixed` over the disc with the spec's sizes, outside the scene's `aria-hidden`. Everything per the spec's hub section: icons fixed in the scene (two zig-zag columns from 600 px, one row of small icons split in two halves under the horizon below 600 px), place and dates, countdown in fixed-width boxes, actions, edition chips; « Dates à venir » and the finished state as today. Reference: `approved/hub-round20/`.

### Task 10: Ranking and teams

**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /2026/ranking, /2026/teams/1, /2026/teams/3
**Files:** `routes/[year=year]/ranking/+page.svelte`, `routes/[year=year]/teams/[id]/+page.svelte`, `MedalRank.svelte`; their tests where markup changes. `GameRow` is Task 11's.

### Task 11: Disciplines

**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /2026/disciplines, /2026/disciplines/10, /2026/disciplines/10?tab=all-time, /2026/disciplines/11, /2027/disciplines/20?as=organiser, /2027/disciplines/21?as=organiser, /catalog?open=ScoreSheet
**Files:** `routes/[year=year]/disciplines/+page.svelte`, `routes/[year=year]/disciplines/[id]/+page.svelte`, `DisciplineCard.svelte`, `DisciplineRail.svelte`, `GameRow.svelte`, `AllTimeTable.svelte`, `PlaceList.svelte`, `StaffBar.svelte`, `ScoreSheet.svelte`; their tests where markup changes.

### Task 12: Players and profiles

**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /players, /players/34, /players/34?tab=badges, /players/34?as=player, /catalog?open=BadgeSheet, /catalog?open=PhotoEditor
**Files:** `routes/players/+page.svelte`, `routes/players/[id]/+page.svelte`, `Avatar.svelte`, `Showcase.svelte`, `Badge.svelte`, `BadgeCollection.svelte`, `BadgeSheet.svelte`, `PhotoEditor.svelte`; their tests where markup changes. Badge rings and metals take the new tokens; glyphs keep their style (spec non-goal). `Avatar.test.js`, `Badge.test.js` and `Showcase.test.js` read these components' sources: update what they pin in the same commit.

### Task 13: Account and forms

**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /login, /forgot, /claim/x/y, /reset/x/y, /account?as=player, /account?as=organiser, /register?as=player
**Files:** `routes/login/*`, `routes/forgot/+page.svelte`, `routes/claim/[uid]/[token]/+page.svelte`, `routes/reset/[uid]/[token]/+page.svelte`, `routes/account/+page.svelte`, `routes/register/+page.svelte`, `PasswordLinkForm.svelte`, `RegistrationForm.svelte`, `StepProgress.svelte`; their tests where markup changes. Every form on `--panel`.

### Task 14: Organiser tools

**Failing-test check:** exempt: restyle, no new behaviour.
**Kit:** ui
**Screens:** /2027/builder?as=organiser, /2027/announce?as=organiser, /catalog?open=PlayerSheet
**Files:** `routes/[year=year]/builder/+page.svelte`, `routes/[year=year]/announce/+page.svelte`, `components/builder/*.svelte`; their tests where markup changes. No ambient motion and no row glow in the working area; skill bars and the compare table per `DESIGN.md`'s Chart colours.

---

### Task 15: The announcement images

**Kit:** ui
**Screens:** /2027/announce?as=organiser
**Failing-test check:** applies (palette, layout scene items, fonts).

**Files:**
- Modify: `front/src/lib/announce/palette.js`, `palette.test.js`, `layout.js`, `layout.test.js`, `draw.js`, `draw.test.js`, `front/src/routes/[year=year]/announce/+page.svelte`, `page.test.js`

**Interfaces:**
- Consumes: `sunBands()` (Task 4).
- Consumes: Task 3's announce palette values and font names (`FAMILIES`, `FACES`).
- Produces: `PALETTE` keys `bg`, `raised`, `sunken`, `panel`, `line`, `lineStrong`, `ink`, `text`, `muted`, `primary`, `gold`, `hot`, each pinned to its token in `themes/synthwave.css` (`panel` and the `line` tokens as their rgba strings). New layout item types: `{ type: 'scene', width, horizon, sun: { cx, d }, disc: { cx, cy, r } }` (sky, glow, banded sun with `sunBands()`, disc and corona, grid and horizon fade, as `mock.html` draws them) ; panels are the existing `rect` item with `fill: 'panel'`, `stroke: 'lineStrong'` and a `radius`; the title is an image item `type: 'title'` (`drawLayout`'s fallback already draws an image item by its type, looked up in the `images` map by that role: the announce page loads `$lib/img/title.svg` beside the logo and adds it as `'title'`, as it does `'logo'`); a text item may carry `gradient: 'sunset'` (stops `#fffbe8`, `#ffd166`, `#ff8a2a`, glow `rgba(255,130,40,.8)` blur `0.3 × size`), used on team names only. Poster: horizon 600 of width 1600, sun `d = 460` at `cx = width / 2 + 74`, disc `r = 210` at `cx = width / 2`, `cy = horizon − 230 − 37`, the title image centred in the disc, the logo top left, one Orbitron 500 line under the horizon, blocks start at 760. Card (1080): horizon 470, sun `d = 310` at `cx = 590`, disc `r = 140` at `cx = 540`, `cy = 470 − 155 − 25`, logo top left, the event line top right, the team name at y 420 in the gradient, players in one panel from y 516. Reference: `approved/announce-round20/mock.html` and its PNGs.

- [ ] **Step 1: Failing tests**: `palette.test.js` pins the new keys to the tokens; `layout.test.js`: the poster's first items are the background then one `scene` item whose disc centre is 37 above the sun's centre; every team block of a 12-team and a 16-team poster starts below the horizon and inside the width; a card's team name has `gradient: 'sunset'` and a 40-character name is fitted within `size − 2 × margin`; the card's players still choose 1, 2 or 3 columns by count (existing tests kept); `draw.test.js`: a `scene` item draws (the mock context records `arc`, `fill` and `clip` calls) and a gradient text item sets a `CanvasGradient` fill; the announce `page.test.js`: `loadImages` is asked for the logo and the title, and `drawLayout` receives an `images` map holding `logo` and `title`.
- [ ] **Step 2: Run** `npx vitest run src/lib/announce` → FAIL.
- [ ] **Step 3: Implement** the palette's new keys, the items, the painter, the page's title image.
- [ ] **Step 4: Run** → PASS; `npm test`, `npm run build` pass. **Session check:** download the poster and a card from `/2027/announce?as=organiser` and compare with `approved/announce-round20/`.
- [ ] **Step 5: Commit** `[FRONT] Announcement images drawn on the Synthwave scene`.

---

### Task 16: `CLAUDE.md` and `DESIGN.md` brought up to date

**Kit:** exempt: documentation only.
**Failing-test check:** exempt: documentation.

**Files:** `CLAUDE.md` (Frontend architecture: replace the "Two themes, Scoreboard dark by default" paragraph with the Synthwave theme (stylesheets, `Scene`, motion gate and setting, `data-slot`, `pageChange`), the font sentence, the `--icon-filter` sentence, the `/theme` and light-mode mentions, the hub's `data-always-dark`, the account page's non-person case, the announce palette and fonts), `DESIGN.md` (its "What the token export does not carry" list marked done, the Performance floor's phone sentence from the gate's result).

- [ ] **Step 1:** Edit both files; `grep -n "Bebas\|Inter\b\|data-theme\|Scoreboard\|always-dark" CLAUDE.md` finds nothing stale.
- [ ] **Step 2: Commit** `[DOC] CLAUDE.md and DESIGN.md: the Synthwave theme`.

---

After the last task, the session runs `simplify`, the checks, the kit audit over the whole `screens:` line (its findings to the final review's fix wave or the owner's backlog), removes `adopted: no`, then the final review.
