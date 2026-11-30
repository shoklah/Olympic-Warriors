# Synthwave export: the approved look, built into the app

Date: 2026-11-30. Goal: olympic-warriors-redesign (direction step 5 of the UI kit: the export). Reference: `DESIGN.md` at the repo root (commit `1ea72f3`), which this spec does not repeat: every token, font, component style, state, motion slot and the motion setting are specified there, and this spec says how they get into the app and what the export adds or settles beyond it.

## Intent

The owner chose, over a direction step of several rounds, an 80s synthwave look for the whole site: a banded sun eclipsed by a dark disc, a neon grid rolling towards the reader, Orbitron and Jost, amber and cream on near-black, motion that is part of the style. It exists today as a prototype (`directions.css` in a throwaway worktree, hacks included) and as `DESIGN.md`. This change makes it the site's only look, for every visitor, on every page and every edition, built properly into the SvelteKit front, so the event's next edition opens on it.

## Goals

- Every page of the front (the 16 `+page.svelte` routes, the error page, `error.html`) wears Synthwave as `DESIGN.md` describes it, at 375, 768 and 1440 px.
- The scene (sky, sun, eclipse disc, horizon, grid) is fixed to the viewport on every page; content scrolls over it.
- The hub's hero is the scene drawn large, with the title in the disc; the eclipse photograph leaves the site.
- The discipline icons are redrawn in the neon VHS style (below), all of them.
- Motion as `DESIGN.md`'s Motion section, behind the motion setting, with the setting on `/account`.
- Light mode is removed.
- The UI kit's prerequisites exist so its checks can run on every task: a fake API, a component catalog, Playwright with axe.

## Non-goals

- No theme switch and no `Edition.theme` field: Synthwave is the only theme, written as one theme (tokens and slots in its own stylesheet, the scene in its own component, no page testing which theme is on), so a second one can be added later without rework.
- No server change: no model, migration, view or payload changes. The front's data contracts stay as they are.
- The 61 badge glyphs keep their current house style (white strokes in a ring); only their ring, metals and surroundings take the new tokens. A redraw of the badges in the icon style is a possible later change.
- No new page, no new feature, no copy change beyond the motion setting's few strings and what removing the theme switch deletes.
- Social network posts beyond the announce images: they may later follow `DESIGN.md` too (owner, thinking aloud), not in this change.
- The kit's checks in CI: they run locally in the workflow; adding them to CI is a later follow-up once the audit is done (owner, grill-me).

## Anti-goals (a failure even if it technically works)

- A half-synthwave site: any page left in the old Scoreboard look, or old and new mixed on one page.
- The prototype's hacks copied in: `:not(#_)` specificity bumps, `!important` overrides, rules keyed on `[data-direction]`.
- Glow, gradient text or Monoton outside the places `DESIGN.md` allows (its Do's and Don'ts).
- Text that becomes hard to read over the scene: every row sits on a near-opaque panel; the contrast table in `DESIGN.md` holds.
- Motion that janks on the iPhone SE (2nd gen) or that cannot be turned off.
- A scene element that scrolls with the content (the horizon fade did, in the prototype, under motion: owner, 2026-11-30).

## Constraints

- SvelteKit 2 / Svelte 4, plain JS, Vitest; components keep their scoped `<style>` blocks (about 11,600 lines over about 40 components and pages, so the restyle is mostly per component, not one stylesheet).
- `npm test` and `npm run build` gate CI; every existing test keeps passing or is updated in the same commit (page tests assert on text shapes, see `CLAUDE.md`).
- iOS ignores `background-attachment: fixed`: the sky is a fixed layer, not a body background.
- Never write to the dev database `mydb-dev`, nor to the direction step's live test site (port 5174, its API on 3004 and database on 5440). The fake API (below) is the only data the kit's checks and the implementers use.
- One branch, one pull request at the end (owner).
- The kit (`~/.claude/kits/ui/`) applies to every UI task: `**Kit:** ui` and `**Screens:**` lines, its checks after each task's tests, `kit-reviewer` beside `task-reviewer`.

## Approaches

1. **Prerequisites first, then the foundation, then the pages area by area, the hub last** (chosen, owner). A fake API and a catalog land first so every later task can be checked by the kit; then one foundation (tokens, fonts, scene, motion setting, page change, light-mode removal); then the restyle area by area (header and shell, hub, rankings and teams, disciplines, players and profiles, account and forms, organiser tools, announce images), each its own task with its own screens.
2. One big stylesheet that restyles the existing class names from outside, like the prototype did. Rejected: the components' scoped styles fight it (hence the prototype's `:not(#_)` hacks), and it builds no theme structure.
3. Page by page with the foundation spread across them. Rejected: the scene, fonts and tokens would land piecemeal, and the early pages would be checked against half a theme.

How each kit prerequisite is met (owner, A1, B1, C):

- **A1, the fake API**: a Node script in `front/scripts/` serving the existing fixtures (`front/src/lib/fixtures/*.js`) on the API's routes, the front run with `API_URL` pointing at it. A small proxy in the same script injects a `token` cookie when the URL carries `?as=player` or `?as=organiser`, so logged-in pages are capturable without changing app code. Writes (POST/PUT/PATCH/DELETE) answer plausibly and change nothing.
- **B1, the catalog**: a dev-only route `/catalog` showing each shared component of `front/src/lib/components/` in its variants and states, from the fixtures; it answers 404 in production builds.
- **C, the checks**: Playwright and `@axe-core/playwright` as devDependencies of `front/`.

## The hub hero (layout change; mockup approved, round 20)

Question the screen answers: what is Olympic Warriors, when and where is the next edition, and how do I take part?

- The scene drawn large, an eclipse in progress (owner, rounds 17 to 20): the sun 480 px (258 below 600 px) sitting on a horizon at the head plus 62 vh (50 svh on phones), offset right of the page's centre by 0.16 × sun, banded below its middle (the graduated bands, see the scene); the eclipse disc 432 px (232), centred horizontally on the page, its centre 0.08 × sun above the sun's centre (−38 px; −21 px), so the sun shows as a crescent on its right; its corona; the « Olympic Warriors » title SVG centred in the disc with a soft glow. The grid below the horizon as on every page.
- Everything of the scene is fixed: sun, disc, title, horizon, grid, and the discipline icons. The place and dates line, the countdown, the actions and the edition chips scroll over it, above it in stacking order.
- Icons: from 600 px, the two columns either side of the sun as today (zig-zag); below 600 px, one row of small icons just under the horizon, split in two halves, the content scrolling over it.
- Place and dates: Orbitron 500, tracked, uppercase, `ink`, with a dark text shadow.
- Countdown: a near-opaque panel with an amber hairline and glow; numbers Orbitron 900 gold with glow, each in a fixed-width box (Orbitron has no tabular figures, so the boxes keep it from wobbling); labels Orbitron 500 `muted`. Phone sizes so that « 305 » never touches the next box.
- Actions: the primary filled amber, Orbitron 900 uppercase, glow; the secondary near-opaque with an amber inset outline.
- Edition chips: tiles as `DESIGN.md`'s tile, the current one amber with a gold edge and glow.
- `EditionHub` loses `eclipse.png` (the file leaves the repo) and `data-always-dark` (light mode is gone).
- Empty, loading, error: an edition without disciplines shows no icons; dates not confirmed show « Dates à venir » and no countdown, as today; a finished edition shows no countdown, as today. Errors are the error page.
- 375 / 768 / 1440: the phone sizes apply below 600 px; 768 uses the desktop arrangement with the columns' inset (20 vw) and the icons' size capped as today.
- Components: `EditionHub` adapted; `Scene` new (below), used here in its large variant.
- Approved mockup: `~/.claude/workflow-archive/2026-11-30-claude-eloquent-hawking-f7eb52-plan-kit/approved/hub-round20/` (upcoming and finished hub at 1440 and 375, plain and scrolled; its CSS is the last two rounds of `approved/prototype/directions.css`). In the mockup the bands are still; under motion they drift as the scene says. In the mockup the redrawn icons render a little smaller than intended (their SVG margin for the glow): the built icons keep today's visual size.

## The discipline icons (redraw; style approved, owner picked D1 at ×1.6)

All 25 SVGs in `front/src/lib/img/icons/` (24 disciplines and `default.svg`) are redrawn:

- One line drawing per discipline on a 64-unit grid, one stroke weight, round caps and joins, no fill (a dot may be a tiny stroke), recognisable at 28 px. The current pictograms are the subject reference, not traced.
- The neon VHS treatment, inside each SVG: a cream core (`#fff7dc`, 1.8 wide) over an amber tube (`#ff9a3c`, 6 wide, blurred, 60 %), and two glowing ghost copies of the drawing, each a blurred tube plus a 2.4-wide line: cyan (`#5cc8ff`) offset by (−3.2, −1.9) and hot orange (`#ff7b1c`) offset by (3.5, 2.2), screen-blended. The viewBox leaves room for the glow (`-8 -8 80 80`), and the icons' CSS sizes grow by the same ratio so the drawing keeps today's visual size.
- Because the icons now carry their colours, `--icon-filter` and `--icon-filter-on-accent` stop applying to discipline icons; `styles.test.js`'s rule that every icon `<img>` sets a filter changes accordingly (badge glyphs keep theirs). On an amber fill (the current discipline tile) the icon is shown as is, on its own dark inset, rather than recoloured: the plan settles the exact treatment and checks it in the catalog.
- The `specialist` badge borrows its discipline's icon inside the badge ring, which keeps the white-stroke house style: the generator also emits a plain variant of each drawing (white strokes, no ghosts or glow, the 64-unit viewBox) used only by `badgeGlyph`, so the badge looks as it does today.
- `icons.test.js` keeps passing (every discipline model still has its file). `iconFor` is unchanged.
- The sample of six and the generator (`gallery-d1.mjs`, which holds the treatment as code) are in the approved folder; the implementer redraws the other 19 and may retouch the six (the relay baton and the volleyball's seams are weak).

## The scene component (`DESIGN.md` export item 1)

The numbers `DESIGN.md` does not carry (the sun's gradient stops and band mask, the disc's size and place on standard pages, the corona's shadows, the grid's lines, perspective and mask) come from the approved prototype, kept with the mockups: `~/.claude/workflow-archive/2026-11-30-claude-eloquent-hawking-f7eb52-plan-kit/approved/prototype/directions.css` (its Synthwave rounds; port the values, never its `:not(#_)` and `[data-direction]` scaffolding) and `layout-onNavigate.diff` (the page-change logic). On standard pages the disc keeps the prototype's place, up and to the left of the sun; only the hub (and the announcement images) centre it over an offset sun.

- New `Scene.svelte`, rendered once by the root `+layout.svelte`, `aria-hidden`, fixed to the viewport: the sky (a fixed layer under everything), the banded sun, the eclipse disc and corona, the horizon gradient, the grid plane with its perspective, the still horizon fade, all `position: fixed`, none of them scrolling under any motion setting.
- Two variants: the standard one (horizon 470 px, sun 360 px; 330 and 220 below 600 px) on every page, and the large one on the hub (above), chosen by a prop from the layout (the hub routes), not by the page testing anything.
- The sun's bands, on every sun of the site and its images (owner, round 20): from the sun's middle (46 %) down, 16 bands per sun height, each band's dark gap a growing share of it, `min(0.06 + 0.08 k, 0.75)` for the k-th band, so they start as hairlines and widen towards the horizon. A repeating mask cannot draw that, nor drift it; under motion the bands drift down one band every 2.8 s and each gap widens as it goes (for example an SVG mask of band rects whose positions and gaps follow the offset, or one element per band animating transform and height-as-scale; the plan picks, within `DESIGN.md`'s performance floor). With motion off they stand still at the approved gradation.
- Pointer events off; nothing in it is focusable.

## Motion (`DESIGN.md` export items 2 and 3)

- The keyframes and slots of `DESIGN.md`'s Motion section, in the theme's stylesheet, all behind one gate: `prefers-reduced-motion: no-preference` and not `[data-motion='off']`. A test checks that every animation rule of the theme sits behind it.
- `--i` passed from each list's `each` block to its rows (ranking, results, leaderboard) for the stagger.
- Page change: the root layout's existing `onNavigate` with `startViewTransition` decides: same route id means inside a section (the full-width push, direction from the discipline rail's order, « Palmarès » forward), anything else another section (the old-TV collapse). It sets `data-nav` and `data-dir` on the root during the transition and clears them when it finishes. `view-transition-name`s on the `h1` and the content blocks that push.
- The motion setting: a section on `/account` for any logged-in account (owner, 2026-11-30). `/account` today sends an account that cannot register home with a 303; it now serves such an account (an organiser who never played) the motion section alone, and the header's ORGA pill gains an account link beside it, as an organiser who plays already has. The account load, the header and their tests change accordingly.
- The motion section: a switch, its own form action storing the `motion` cookie for a year (`off`, or deleting it for on), and `hooks.server.js` writing `<html data-motion="off">` from it, as it writes `lang` today. FR and EN strings in both dictionaries.
- Question the section answers: should this device animate the site? States: the switch shows the cookie's state; a failed save shows the form's usual error line. Components: a switch adapted from the builder's `ToolSwitch`.

## Fonts (export item 4)

Orbitron (500, 900), Jost (variable) and Monoton (`h2` only), self-hosted woff2 in `front/static/fonts/` with `@font-face` and `font-display: swap`, the hot weights preloaded in `app.html`; Bebas Neue and Inter files, faces and preloads removed. Their licences (OFL) go beside the files.

## The announcement images (export item 5)

The images take the look fully (owner, grill-me, 2026-11-30): the poster and every team card are drawn on the scene, the sky, a banded sun with the eclipse disc and the grid, in canvas (`$lib/announce/draw.js` and new layout items), with the names in Orbitron and rosters in Jost, gold and cream on near-black. `palette.js` takes Synthwave's colours and `palette.test.js` pins them to the new tokens. Their layout follows the approved mockup (`approved/announce-round20/`: `poster-4.png`, `poster-12-photos.png`, `card-6.png`, `card-6-photos.png`, `card-11.png`, and `mock.html`, which draws them in canvas and is the reference for the scene's numbers in the images). The poster: the scene as its header (horizon at 600 of 1600, sun 460 offset right by 74, the disc of radius 210 centred with the title in it, its centre 37 above the sun's centre), the logo top left, one Orbitron 500 line « Les équipes 2027 · <place> · <dates> » under the horizon, then the teams in near-opaque panels over the grid in 2, 3 or 4 columns as today, each team name in Orbitron 900 with the sunset gradient and glow over a short gold rule. A card: the scene above the horizon (470 of 1080; sun 310 offset right by 50, disc radius 140 centred, its centre 25 above the sun's centre), the logo top left and « Olympic Warriors 2027 » top right, the team name very large in the gradient on the horizon in front of the eclipse, the players in one near-opaque panel over the grid. The team names' gradient is an exception to `DESIGN.md`'s h1-only rule, for the images only (owner's call, recorded in `DESIGN.md`). The scene leaves the names their room: it sits behind and around the content, and a card's layout still chooses its columns and portrait sizes as today, the room taken by the scene accounted for; the layout tests are updated and extended for the scene items. The images stay dark and do not move. The announce page's own UI is restyled like the others. Question the images answer: who is in which team, shared on social networks, recognisably the event's.

## Theme structure (export item 6)

- `styles.css` keeps the shared utilities (`.label`, `.num`, `.quiet-link`, `.dimmed`, `.page`, `.visually-hidden`) and imports the theme; the theme's tokens, slots and keyframes live in one stylesheet of their own (for example `src/routes/themes/synthwave.css`).
- No component or page tests which theme is on; components read tokens and expose the slots.
- `.num` (the old Bebas figure utility) becomes the Jost 600 tabular figure of `DESIGN.md`'s Data display; ranks and headings use Orbitron through their own rules.

## Removing light mode (export item 7)

The header's theme buttons, the `/theme` route and its action, the `theme` cookie and `$lib/theme.js`, `data-theme` in `hooks.server.js` and `app.html`, `data-always-dark`, both light blocks of `styles.css` and the tests that cover them (`styles.test.js`'s light parity and contrast checks, the theme switch tests in `Header.test.js`, the route's tests). The dark contrast checks stay and run on the new tokens.

## The restyle, per area (the kit's points)

For every area: the question each screen answers is unchanged by this change (it is a restyle); empty, loading and error states follow `DESIGN.md`'s States section (an empty panel with one muted Jost line, rows as bars when loading, the error page in the panel style); at 375 the tab bar and the phone scene apply, at 768 the header's tabs are still hidden (as today, up to 999 px), at 1440 the full header. Components are all **adapted** (restyled in place) unless marked new. Screens use the fake API's ids; the plan fixes them once the fake API exists.

| Area | Screens | Components |
|---|---|---|
| Shell: header, tab bar, breadcrumb, error page, `error.html` | every screen; `/2026/ranking` as the reference | `Header`, `TabBar`, `Breadcrumb`, `+error.svelte`, `error.html`, root `+layout.svelte`; `Scene` new |
| Hub | `/`, `/2026` | `EditionHub` |
| Ranking and teams | `/2026/ranking`, `/2026/teams/1` | ranking page, team page, `MedalRank`, `GameRow` (team mode) |
| Disciplines | `/2026/disciplines`, `/2026/disciplines/10`, `/2026/disciplines/10?tab=all-time` | `DisciplineCard`, `DisciplineRail`, discipline page, `GameRow`, `AllTimeTable`, `PlaceList`; organiser view: `StaffBar`, `ScoreSheet`, result lines (`?as=organiser`) |
| Players and profiles | `/players`, `/players/34`, `/players/34?tab=badges` | leaderboard, profile, `Avatar`, `Showcase`, `Badge`, `BadgeCollection`, `BadgeSheet`, `PhotoEditor` (owner view `?as=player`) |
| Account and forms | `/login`, `/forgot`, `/claim/x/y`, `/reset/x/y`, `/account?as=player`, `/account?as=organiser`, `/register?as=player` | their pages, `RegistrationForm`, `StepProgress`; the motion section new on `/account` |
| Organiser tools | `/2026/builder?as=organiser`, `/2026/announce?as=organiser` | `BuilderRequests`, `BuilderTeams`, `BuilderApply`, `PlayerCard`, `PlayerSheet`, `HistoryButtons`, `ToolSwitch`, `RequestIcon`, announce page and `$lib/announce/` |
| Catalog | `/catalog` | new (B1) |

The builder and the announce page are dense organiser tools: they take the tokens, fonts, panels and controls, but no ambient motion inside their working area and no glow on their many rows (`DESIGN.md`'s Don'ts).

## The kit's lines for `CLAUDE.md`

The first task adds, under a new `## Kits` in the project's `CLAUDE.md`:

```
- ui
  - serve: <the fake API and `vite dev` on {port}, one command>
  - base-url: http://localhost:{port}
  - checks-from: front
  - look: direction
  - adopted: no
  - screens: <the table's screens, with the fake API's real ids>
```

and a `## Code conventions` line for each rule this change sets (one theme stylesheet; components read tokens, never test the theme; scene elements are fixed; animations only behind the motion gate; icons carry their own colours).

## Tests and verification

- Logic is built test-first: the fake API's routes and its `?as=` cookie; `/catalog` answering 404 in production; the `motion` cookie, its action and `data-motion` in `hooks.server.js`; `onNavigate`'s section and direction decision; `/account` serving a non-person account; the header's account link for an organiser; the announce palette; the test that every animation sits behind the motion gate; the `specialist` badge's plain variant; the light-mode removal (its tests go, the dark contrast checks stay on the new tokens).
- Restyle tasks (an area's CSS) are marked `**Failing-test check:** exempt` (no new behaviour) and are verified by the kit's screens check at 375, 768 and 1440, the kit reviewer against `DESIGN.md` and the approved mockups, and the existing page tests, updated where markup changes.
- No screenshot-comparison baselines (owner, grill-me, 2026-11-30).

## The kit's audit

The adoption audit of the old look is skipped: the project carries `adopted: no` under `## Kits` until the restyle is done, and the audit (screens check over every screen, `kit-reviewer` readers) runs on the finished branch before the pull request; its findings go to the final review's fix wave or to a backlog for the owner, and the `adopted: no` line goes (owner, grill-me, 2026-11-30). Each task's own kit checks and kit review run as usual.

## The owner's phone check (gate)

After the foundation task (tokens, fonts, scene, motion, page changes), the session serves the build on the local network with the fake API (`vite dev --host`, the fake API on the same machine) and the owner judges the grid, the page changes and the overall smoothness on the iPhone SE (2nd gen) and the iPhone 16e (owner, 2026-11-30). No page is restyled before the owner's yes; fixes go into the foundation task. The live test site of the direction step is not used.

## Left to the builder

- The fake API's exact shape (one script, the routes the front calls, which fixture answers which route, ids) and the catalog's layout.
- The task order inside the areas, and how the per-component scoped styles are rewritten, provided the anti-goals hold.
- The exact phone tuning of each page, within `DESIGN.md`.
- The drawing of the 19 remaining icons, within the style above.

## Calls made in this spec (the owner checks these)

- The discipline icons stop using `--icon-filter`, and the filter-per-image test narrows to the badge glyphs.
- The builder and announce page get no ambient motion or row glow inside their working area.
- `eclipse.png` is deleted from the repo once the hub no longer uses it.
- The theme stylesheet's path (`src/routes/themes/synthwave.css`).
- Standard pages keep the prototype's disc place (offset from the sun); only the hub and the images centre it over an offset sun.
- The graduated bands apply to every sun (standard pages and images too), not only the hub's.
- The team names of the announcement images take the sunset gradient (an exception to the h1-only rule, images only).
- The `specialist` badge uses a plain white variant of the redrawn icon, generated from the same drawing.
