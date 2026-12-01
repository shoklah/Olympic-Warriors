---
version: alpha
name: Olympic Warriors
description: >
  A yearly multi-sport event among friends, styled as an 80s synthwave night: a striped sun
  in eclipse over a rolling neon grid, amber and cream on near-black. Built as a theme contract,
  so that another edition can wear another theme; Synthwave is the first theme.
colors:
  primary: "#ffb347"        # amber: active states, the current tab, neon headings
  on-primary: "#07040a"
  bg: "#07040a"             # page, below the horizon
  bg-raised: "#110a12"      # rows, cards, tiles
  bg-sunken: "#05030a"      # inset blocks
  panel: "rgba(7, 4, 10, 0.86)"   # opaque enough to read over the grid
  scrim: "rgba(0, 0, 0, 0.6)"
  line: "rgba(255, 150, 60, 0.22)"
  line-strong: "rgba(255, 150, 60, 0.5)"
  ink: "#fff7dc"            # headings, winners
  text: "#f9f3c1"           # body, the brand cream
  muted: "#cfac7e"          # secondary
  faint: "#a3845f"          # tertiary
  ghost: "#5d4a36"          # decorative only, never carries meaning
  accent: "#f9f3c1"
  hot: "#ff7b1c"            # glow colour, the sun's lower bands
  gold: "#ffd166"
  silver: "#ece8d8"
  bronze: "#ff9447"
  win: "#8ee08a"
  loss: "#ff6b8b"
  todo: "#5cc8ff"           # also links and focus rings where amber is already in use
typography:
  display:
    fontFamily: "Orbitron"
    fontWeight: [500, 900]
    use: "headings, figures, navigation, labels"
  body:
    fontFamily: "Jost"
    fontWeight: "400 to 600 (variable)"
    use: "names, prose, form text"
  neon:
    fontFamily: "Monoton"
    fontWeight: 400
    use: "section headings (h2) only, at 1.8rem and above"
  h1: { fontFamily: "{typography.display}", fontWeight: 900, fontSize: "clamp(2.8rem, 8vw, 5.4rem) (2.5rem below 600px)", fontStyle: italic, transform: "skewX(-8deg)" }
  h2: { fontFamily: "{typography.neon}", fontSize: "2.6rem (1.8rem below 600px)" }
  label: { fontFamily: "{typography.display}", fontWeight: 500, fontSize: "0.75rem to 0.85rem", letterSpacing: "0.12em to 0.15em", textTransform: uppercase }
  figure: { fontFamily: "{typography.body}", fontWeight: 600, fontVariantNumeric: tabular-nums, use: "values, differences, times and scores in columns" }
  rank: { fontFamily: "{typography.display}", fontWeight: 900, use: "the rank in its fixed-width column, the countdown" }
rounded:
  panel: 6px
  tile: 10px
  pill: 999px
spacing:
  page: "min(100% - 2rem, 900px)"
  panel-padding: "6px 18px (4px 12px below 600px)"
  row: "14px 0"
  section-gap: 3rem
components:
  panel: { background: "{colors.panel}", border: "1px solid {colors.line-strong}", rounded: "{rounded.panel}", glow: "0 0 0 1px rgba(255,123,28,0.25), 0 0 40px rgba(255,123,28,0.18)" }
  tile: { background: "rgba(7,4,10,0.8)", border: "1px solid {colors.line-strong}", rounded: "{rounded.tile}" }
  tile-current: { background: "{colors.primary}", border: "{colors.gold}", glow: "0 0 18px rgba(255,170,60,0.9)" }
  tab-current: { color: "{colors.gold}", underline: "2px {colors.gold}", glow: "text 0 0 10px rgba(255,180,60,0.7)" }
  rank: { font: "{typography.rank}", color: "{colors.faint}", gold: "{colors.gold} with glow", silver: "{colors.silver}", bronze: "{colors.bronze}" }
  score: { font: "{typography.figure}", color: "{colors.gold}", glow: "0 0 10px rgba(255,180,60,0.8)" }
---

# Olympic Warriors

## Overview

The site is a scoreboard you open on your phone on event day, between two games, often outdoors. Its question is always "where do we stand?", so the ranking and the scores come first and stay flat and readable; the atmosphere lives behind them and around the headings.

The look is an 80s synthwave night: a sun cut into bands, eclipsed by a dark disc with a glowing corona, sitting on a neon grid that rolls towards you. It keeps the brand's three references, the palette (near-black, cream `#F9F3C1`, the corona's amber), the solar eclipse and the logo, and drops the genre's usual pink and purple for amber and cream. It commits fully to the style: no half-synthwave pages.

## Themes (the contract)

The site may wear a different theme per edition. Whether a theme is bound to its edition (an Arcade edition's pages show Arcade even while the current edition is Synthwave) is **not decided**. For now the site ships Synthwave alone, on every edition past and present (owner, 2026-11-30); the mechanism (an `Edition.theme` field, the theme chosen from the URL's year, the latest edition's theme outside a year) comes with a second theme. Synthwave is still written to the contract below, so that second theme costs no rewrite.

A theme **may** change, and must define all of:

- **Colour roles**: every key under `colors` above, with the same meanings, in one polarity (dark, or light instead of dark). The text roles meet 4.5:1 on `bg`, `bg-raised` and `bg-sunken` (`faint` is large text only, 3:1); `styles.test.js` checks each theme.
- **Fonts**: `display`, `body` and an optional decorative `neon` (headings only), self-hosted, open-licensed.
- **Type treatment** of `h1`, `h2`, labels and figures: font, weight, case, tracking, slant, glow. Sizes stay within ±25% of the base scale.
- **Shapes**: the radii and the border style of panels, tiles, tabs and chips.
- **Glow and surface**: the panel's fill, edge and glow, and which states glow.
- **The scene**: one background component behind the content (Synthwave's sun and grid), with no information in it.
- **Motion**: the timing tokens and the keyframes of each motion slot (see Motion).

A theme **may not** change: the layout, the spacing, the order of content, what is shown or hidden, the components' markup, the reading order, or the meaning of a colour role. A theme that needs one of these is a design change for every theme, made in the shared components.

A theme is one stylesheet of tokens and slot keyframes, one scene component and its fonts. Pages and components read tokens and expose slots; they never test which theme is on.

## Colors

Near-black with a violet cast (`bg`), cream text, amber as the active colour. Gold, silver and bronze are the medals and only the medals. `hot` orange exists for glows and the sun, never for text that carries meaning. Outcomes stay off the amber axis: `win` green, `loss` rose, `todo` cyan, so a loss never reads as a highlight.

Above the horizon line the page fades from black through maroon to a burnt `#3c1508`; the horizon sits at 470px (330px below 600px). Below it is flat `bg` with the grid.

| role | value | on `bg` |
|---|---|---|
| ink | `#fff7dc` | 19.0:1 |
| text | `#f9f3c1` | 18.1:1 |
| muted | `#cfac7e` | 9.6:1 |
| faint | `#a3845f` | 5.8:1 |
| primary / amber | `#ffb347` | 11.4:1 |
| gold | `#ffd166` | 14.1:1 |
| win | `#8ee08a` | 12.8:1 |
| loss | `#ff6b8b` | 7.5:1 |
| todo | `#5cc8ff` | 10.8:1 |

## Typography

- **Orbitron** (500, 900) for headings, ranks, the countdown, navigation, tabs and labels, uppercased by CSS (the markup keeps sentence case and accents). It has no tabular figures (its `1` is half the width of its other digits), so it never sets a column of numbers.
- **Figures in columns** (values, differences, times, scores) are **Jost 600 with `tabular-nums`**, in their usual colours and glows (owner, 2026-11-30).
- **Jost** (variable) for team and player names, prose and forms: Orbitron is too wide and too square for long names on a 375px screen.
- **Monoton** for `h2` only (« Programme », « Palmarès »), never below 1.8rem, never for anything a reader must parse quickly; its words are spaced 0.3em apart, since its own space runs them together (« PARÉPREUVE »).
- `h1` and `h2` carry a dark `bg` rim under their glow at every width: the fixed sun's crescent can sit behind a heading, on a phone and behind a long title on a wide screen.
- `h1` (the discipline or page name) is Orbitron 900 italic, skewed -8°, filled with a sunset gradient (`#fffbe8 → #ffd166 → #ff8a2a → #ffcf8a`) with an orange drop-shadow glow. Every stop meets 7:1 on `bg`. Below 600px it is 2.5rem, the approved prototype's phone size: the clamp's 2.8rem floor broke one-word French titles (« Classement ») mid-word in the 343px column at 375. This is the session's call, awaiting the owner's check on a phone.

All three are OFL fonts from Google Fonts, self-hosted as woff2 under `front/static/fonts/` with `font-display: swap`; Orbitron 900 and Jost are preloaded.

## Layout

Unchanged from the current site: the content column (`--page`), the header, the discipline rail, the tabs, the result list, the schedule and the bottom tab bar on phones keep their structure and order. The scene sits behind the column: the sun is centred to the right of the title (left `calc(50% + 120px)` on desktop, `calc(50% - 40px)` on a phone), the grid spans the full width below the horizon. **The scene is fixed to the screen** (owner, 2026-11-30): sky, sun, eclipse, grid and horizon stay where they are at the top of the page, and the content scrolls over them, so the horizon is always in view. **The sun's bands** start at its middle as hairline gaps that widen towards the horizon (each gap a larger share of its band than the one above, from about 6 % to 75 %; owner, round 20), on every sun the site and its images draw. **The hub** (`/` and `/<year>`) drops the eclipse photograph: its hero is the scene drawn large, a bigger banded sun and eclipse over the grid, with the countdown and dates in Orbitron in front of it (owner, 2026-11-30). There the sun is only a little larger than the disc (480 and 432px; 258 and 232px on a phone), offset right by 0.16 of its size, and the disc, holding the « Olympic Warriors » title, is centred on the page and lowered over the sun (its centre 0.08 of the sun's size above the sun's centre), so the eclipse reads as happening: the sun shows as a crescent on the right (owner, rounds 17 to 20; mockup approved). **Every page carries the full moving scene** (owner, 2026-11-30): the reading pages, the forms (account, registration, login, claim, reset) and the organisers' builder and announcement pages alike. On those, every form, list and drag area sits on an opaque `panel`, so nothing a person types into or drags shows the grid through it.

## Elevation & Depth

There are no shadows in the usual sense. Depth is light: panels are near-opaque `panel` boxes with an amber hairline and a soft outer glow, so they float over the grid; the active element (current tile, current tab, the gold rank, the scores) glows. Nothing else glows. No backdrop blur anywhere.

## Shapes

Panels 6px, tiles 10px, the discipline icon in the title a circle with an amber ring. Rows inside a panel are separated by `line` hairlines, never boxed.

## Components

- **Result row**: rank (Orbitron 900), name (Jost), difference, value (Jost 600 tabular, right-aligned). The winner's value is gold with a glow; other values are `ink`.
- **Discipline tile**: dark tile with an amber hairline; the current one filled amber with a gold edge and glow; an unrevealed one dimmed as today.
- **Tabs**: Orbitron labels; the current one gold, underlined and glowing.
- **Game row**: teams in Jost, the winner in `ink` 600, the score in Jost 600 tabular, gold with a glow.
- **Round header**: Orbitron 900 gold, tracked, over an amber hairline.
- **Tab bar** (phones): `rgba(7,4,10,0.92)` with an amber top hairline and an upward glow; the current item gold.

## Data display

- Figures in columns (points, times, scores, differences) are Jost 600 with tabular figures, right-aligned in their column; ranks are Orbitron in their fixed-width column; through the existing formatters (`formatTime`, `formatDifference`, `ordinal`).
- Zero is shown in `muted`, without glow. Unknown is a muted `—` with an accessible label, never `0`.
- Glow and gold mark the winner and the active state only. A plain row is flat colour.
- Dates follow `formatDateRange` as today.

## States

- **Empty**: a panel with one Jost line in `muted` saying what will appear and when (« Aucun résultat dévoilé pour cette épreuve »), no scene changes.
- **Loading**: the panel's rows as `bg-raised` bars at their final height, no shimmer. Pages load through SvelteKit, so this is rare.
- **Error**: `+error.svelte` in the same panel style, the message in `text`, a link back in amber.

## Motion

Motion is part of the style, not decoration added on top. All of it sits behind the motion setting (below), animates `transform` and `opacity` on anything larger than about 400px, and finishes state changes within the floor's limits.

**Timing tokens** (each theme sets them):

| token | Synthwave |
|---|---|
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)`: long, smooth landings |
| `--ease-switch-off` | `cubic-bezier(0.5, 0, 0.75, 0)`: the page leaving only |
| `--dur-press` | 150ms |
| `--dur-enter` | 600ms |
| `--stagger` | 70ms per item |

**Slots** (shared components expose them; a theme fills them):

| slot | where | Synthwave |
|---|---|---|
| scene | the background component | grid rolls towards the reader (one 70px cell every 1.4s, linear, endless); the sun's bands drift down (one band every 2.8s), each widening as it goes so the hairline-to-wide gradation holds while they move; the horizon fade is a still layer over the moving grid |
| heading | `h1` on arrival, `h2` while shown | `h1` lights up like a neon tube (stepped opacity flicker, 0.9s, once); `h2` stutters briefly every 7s |
| list-enter | ranking rows on arrival | each row slides in from 28px left and fades in, `--dur-enter`, `--ease-out`, `--stagger` apart (index from the `each` block, not `nth-child`); on `/players` only the first 12 rows, the rest scrolled out of view by then |
| figure-ignite | a row's value, after its row | stepped opacity flicker, 0.7s, once |
| scroll-enter | schedule games | slide in from the left as they scroll into view (`animation-timeline: view()`); without support they are simply there |
| winner | the rank-1 row | its rank's glow breathes (1.6s, alternate); a light sweeps across the row every 6s |
| press | tiles, rows | a tile sinks to 0.93; a row nudges 5px right; `--dur-press` |
| hover | tiles, tabs, rows | the glow fades in over 250ms instead of switching on |
| page-change | view transitions | **another section** (hub, ranking, a discipline, a team, players, a profile): the old screen collapses to a horizontal line then a point, like a tube switched off (0.22s, `--ease-switch-off`), and the new one opens from that line (0.4s, `--ease-out`, from 0.18s). **Inside a section** (another discipline, another tab of the same page): the title and the content are pushed sideways across the full width, the new one shoving the old off the screen, in the direction moved (the rail's order; « Palmarès » is forward), 0.32s, `cubic-bezier(0.65, 0, 0.35, 1)`; the header, rail, tabs and scene stay still (owner, 2026-11-30, from three prototypes) |

Rows enter by sliding, not scaling, the section change's exit eases in, and the push inside a section takes 0.32s: all three depart from the kit's motion defaults on purpose, and this section wins over them. A list does not re-enter when its data refreshes in place (an organiser's save): only on arrival.

**Motion setting.** Motion is on unless the device asks for reduced motion (`prefers-reduced-motion: reduce`) or a logged-in person turns it off on `/account` (owner, 2026-11-30: not in the header). The choice is a `motion` cookie for a year, per device, since stutter belongs to a phone and not to a person, written as `<html data-motion="off">` by `hooks.server.js` (no flash). A visitor who is not logged in relies on the device setting alone. With motion off every slot is skipped and the page shows its final state: the grid still, everything visible, the winner's glow steady. The theme looks the same, it just does not move. A test checks that each theme's animations sit behind that gate.

**Performance floor.** Only the grid moves across a large area, as a composited transform. The sun's bands and the gold glow repaint, both under 400px. No backdrop blur, no WebGL, no animated filters. Ambient animations pause with the tab. Measured on the prototype: 375px, 4× CPU slowdown, scrolling the discipline page: 0 frames over 20ms. The owner checked the grid on an iPhone 16e and an iPhone SE 2nd gen. The export's phone gate was skipped (owner, 2026-12-01: « Skip, continue ») and replaced by the session's own measure on the site's fixtures: 375px, 4× CPU slowdown, frame times sampled with `requestAnimationFrame` while scrolling the discipline page (motion on and off) and `/players`: 0 frames over 20ms. The hub's sun (480px, paint-contained with `contain: paint`, its repaint cost unmeasured) is the floor's one exception, accepted by the owner on 2026-12-01. The real-phone check (the page change, the hub's sun and the SE's overall smoothness, on the iPhone SE 2nd gen and 16e) is still pending.

## Dark mode

Synthwave is dark only: the scene is a night sky. **Light mode is dropped for good** (owner, 2026-11-30): each theme has one polarity. The site's light theme, the header's light/dark switch, the `/theme` action and its cookie, `data-theme` and the light blocks in `styles.css` (and their checks in `styles.test.js`) went in the export. The contract allows a theme that is light instead of dark (its own single polarity, with the same contrast rules); none is.

## Chart colours

The site's bars (the builder's skill bars and compare table, the badge progress bars) use: series A `primary` amber, series B `todo` cyan, a neutral track `bg-sunken` with a `line` edge, a fill reaching a medal threshold in that medal's colour. Win and loss keep `win` and `loss`. No glow on bars.

## What the token export does not carry

**Done** (the Synthwave export, 2026-11-30 to 2026-12-01): every item below is built. Exporting the tokens (now in `front/src/routes/themes/synthwave.css`, imported first by `styles.css`) restyles colours, fonts and radii only; these were built as components and stylesheet code in the export:

1. **The scene component**, fixed to the viewport (`position: fixed`, the sky on a fixed layer under everything, since iOS ignores `background-attachment: fixed`): sun (gradient disc with banded mask), eclipse disc and corona, horizon gradient, the grid plane with its perspective, and the still horizon fade. Phone sizes: horizon 330px, sun 220px. A large variant is the hub's hero, replacing the eclipse photograph (`EditionHub`), which then leaves the site.
2. **The motion slots**: the keyframes above, the `--i` index passed from each list's `each` block, the winner's sweep, the view-transition rules, and the root layout's `onNavigate` telling a change of section from a change inside one (same route id) and its direction from the rail.
3. **The motion setting**: a section of `/account` with the switch, its action and the `motion` cookie, `data-motion` in `hooks.server.js`, the gate in CSS.
4. **The three fonts**, self-hosted, with their `@font-face` and preloads, replacing Bebas Neue and Inter.
5. **The announcement images** (`$lib/announce/palette.js` and its test), which draw in a fixed palette and must take Synthwave's.
6. **No theme mechanism yet**: Synthwave is the only theme, but written as one (tokens and slots in its own stylesheet, scene in its own component, no page testing which theme is on).
7. **Removing light mode** (see Dark mode): the switch, `/theme`, the cookie, `data-theme`, `data-always-dark` and the light blocks with their tests.

## Do's and Don'ts

**Do**
- Fill the one `h1` with the sunset gradient and glow it. (Adopted from the genre: gradient text, main heading only.)
- Glow the active state, the winner and the scores on the near-black background. (Adopted: glows on a near-black background, active and winning elements only.)
- Let the scene move on its own, and let the winner's row breathe. (Adopted: ambient motion, behind the motion setting.)
- Keep panels near-opaque over the grid so every row reads like flat text.
- Keep amber for "active" and gold, silver, bronze for medals.

**Don't**
- Glow body text, names, plain rows or every border.
- Put gradient text anywhere but the `h1`, and the team names of the announcement images (images only, owner's call in the export).
- Use Monoton for anything small or anything a reader must scan.
- Use `hot` orange for text that carries meaning, or amber for a loss.
- Bring back pink or purple: this synthwave is amber and cream.
- Animate layout, blur or filters, or replay an entrance when data refreshes in place.

---

References: the Synthwave genre, the kit's own (`library/genres.md`), recoloured from its pink and purple to the brand palette; the owner's brand references, which have no url: the palette (black, cream `#F9F3C1`, the corona's amber), the solar eclipse and the Olympic Warriors logo.
