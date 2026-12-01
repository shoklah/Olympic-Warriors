# Synthwave consolidation: design

Goal: olympic-warriors-redesign. Branch `claude/synthwave-consolidate`, cut from `main` at `0fd114b` (PR #141).

## What and why

The Synthwave export (spec `2026-11-30-synthwave-export-design.md`) restyled every component in place. Its simplify pass found the same recipes copied into each `<style>` block (findings F117–F122, F125–F130, F132–F138, and the final review's F153, in that run's `progress.md`), plus some paint costs. Nothing is broken. This change moves each repeated recipe to one place and cuts those costs, **with no visible change**: every screen in the ui kit's `screens:` line looks the same at 375, 768 and 1440 px, pixel for pixel, except for the four points under « Owner decisions ».

The question each screen answers is unchanged. So are its empty, loading and error states and its behaviour at 375, 768 and 1440: this change moves CSS and code, never layout or content.

## Where each shared rule lives

One rule per file, by the DESIGN.md contract (a theme may change look and motion, never layout or spacing):

- **`front/src/routes/themes/synthwave.css`, the look:** fills, edges, radii, glows, label type and the focus ring's colour.
- **`front/src/routes/styles.css`, the structure every theme shares:** padding, sizes, the bottom-sheet placement and the fitted-title formula.
- A rule needing both splits across the two files under one class name. For example, `.panel` gets its padding in `styles.css` and its fill, edge, radius and glow in `synthwave.css`.
- **Components** keep only what differs from the shared rule. A global class is `0,1,0` and a Svelte-scoped one is `0,2,0`, so a copy that deviates keeps its deviating declarations locally and still wins. No copy loses a declaration that differs from the shared rule.

## The shared pieces

| Piece | Kind | Replaces | Findings |
|---|---|---|---|
| `.button`, `.button.primary` | theme class | ~20 outlined-pill and filled-amber copies (the announce page's `.pill`/`.submit` is the reference: min-height 44px, `0 1.25rem`, pill radius, `--line-strong` edge, `--panel` fill, Orbitron 500 0.8rem 0.12em); one hover rule guarded by `:not(:disabled):not([aria-disabled='true'])`, one disabled rule | F117 |
| `.panel` | theme + structure class | ~27 copies of fill, `--line-strong` edge, `--radius`, `--glow-panel`, DESIGN.md padding (6px 18px, 4px 12px below 600px) | F118 |
| `--panel-over-text` | token | `linear-gradient(var(--panel), var(--panel)), var(--bg)` in 9 places (BadgeCollection ×2, Header, PhotoEditor, Showcase, PlayerSheet ×2, ScoreSheet, BadgeSheet) | F136 |
| `.sheet` | structure class | the bottom-sheet block repeated in BadgeSheet, ScoreSheet, PhotoEditor and PlayerSheet | F136 |
| `SectionTabs.svelte` | new component | the tab rows of `/players/[id]` and `/[year]/disciplines/[id]` (markup and ~40 lines of CSS), the same `nav`, `aria-current`, `data-sveltekit-noscroll`/`keepfocus` contract | F119 |
| `.fit-title` | structure class | the `min(1em, 100cqi / var(--chars) / 0.85)` rule pasted in login, forgot, PasswordLinkForm and the discipline page; pages keep `style="--chars: {longestWord(title)}"` (`longestWord` stays in `edition.js`) with nothing else (the copies set no `overflow-wrap`; the h1's `break-word` applies) | F120 |
| global `:focus-visible` ring and `.field` focus class | theme rule | 63 copies of `outline: 2px solid var(--accent)`; the field-focus copies of the text fields that share it (login, forgot, account, PasswordLinkForm) through a `.field` class, so no other input loses its ring; offsets that differ stay local | F121, F138 |
| ranked-row rule | theme class | the row and value rules shared by the ranking, discipline results, `AllTimeTable` and `/players` (winner gold with glow, zero muted) | F137 |
| `.meter` | theme + structure class | the 5 progress-bar copies (track `--bg-sunken` with a `--line` edge, fill), DESIGN.md's chart colours | F138 |
| `.label` reuse | existing class | `GameRow .score.pending` and `PlayerSheet h3` re-declaring the label type | F132 |
| login card | `.panel` | the card copied in login, forgot and PasswordLinkForm | F138 |
| `byStem` | `icons.js` export | the glob-to-map written in both `icons.js` and `badges.js`; `plainIconFor` stays in `badges.js`, so the plain icons never load with `iconFor` | F134 |
| cookie options | `$lib/session.js` | the motion cookie repeating the lang cookie's options | F135 |
| scene colour stops | `$lib/scene.js` | the sun, sky and grid colours of `Scene.svelte` and `$lib/announce/draw.js` read from one module; the site's sun (0.3/0.62, grid `255,140,40`) and the images' (0.35/0.7, grid `255,123,28`) were each approved, so both stay, named `SITE_*` and `IMAGE_*`; the images' sunset text gradient (`IMAGE_SUNSET_STOPS`) moves there too, and the h1's stays in `synthwave.css` alone | F133 |
| MedalRank `--fit` | investigate | scales by digit count everywhere, the team page's ordinal standing included; changed only if the screens show no difference | F125 |

## Cost

- **Announce canvas (F126, F127):** `drawScene` strokes its ~88 grid lines as one path. Every card paints the same scene, so it is drawn once per size on an offscreen canvas and copied with `drawImage`.
- **Sun (F128, F153):** the `.sun` gets `contain: paint` only (as built: `will-change: transform` moved its pixels, so it has no layer of its own; the repaint cost is unmeasured). See owner decision 2.
- **`/players` (F129):** only the first 12 rows carry the `list-enter` and `figure` slots. A ranking past 12 rows has scrolled out of view by the time the stagger reaches it.
- **Neon icons (F130):** each SVG in `lib/img/icons/` defines its geometry once in `<defs>` and draws it six times through `<use>`. Pixel-identical, and roughly halves their weight (56,280 bytes today). They stay inlined as data URIs (each under Vite's 4 KB limit): halved, they cost the bundle half as much, and files would add a request per icon.

## Owner decisions

1. **The focus ring reaches more elements.** A global `:focus-visible` ring also lands on the focusable elements that have no rule today. Those show the browser's default ring now and would show the theme's accent ring. It only shows on keyboard focus, which the screenshots don't capture. **Recommended: accept.** The plan lists those elements.
2. **The hub sun stays 480px.** `contain: paint` keeps its repaint inside its own box (cost unmeasured), but the sun still exceeds DESIGN.md's 400px floor. Shrinking it would change the approved hero. **Recommended:** keep it, note it in DESIGN.md as the floor's one exception, and leave it on the pending real-phone check, as F153 already does.
3. **`/players` rows past the 12th** appear at once on arrival instead of sliding in. This is motion only; the static page is the same. **Recommended: accept.**
4. **The announce images' grid** drawn as one path draws its glow once where lines cross, not twice. The crossings change by a few pixels at most, in the downloaded images only. **Recommended: accept.** The diff for those screens is checked with a small tolerance (see Verification).

## Verification

- **Base capture:** before the first task, the screens check runs with `--capture-only` over the whole `screens:` line at 375, 768 and 1440 against `0fd114b`, and the screenshots are kept.
- **Per-task diff:** after each task, the same capture runs over the task's screens. A Python/PIL script compares them pixel by pixel with the base, and any difference fails the task. The exceptions are the announce page's canvas (decision 4, tolerance per channel) and anything decisions 1 to 3 allow.
- **The kit's screens check** passes over the whole `screens:` line at the end.
- **Tests and build:** `npm test` and `npm run build` pass. `styles.test.js`'s announce hover-guard test becomes a guard on the theme's `.button` rule. A new guard fails when a component re-declares the global focus ring or the panel recipe verbatim.
- **`/catalog`:** it gets a `SectionTabs` section and a « Theme rules » section showing `.button` (plain, primary, disabled), `.panel`, `.meter` and `.sheet`.
- **CLAUDE.md:** `## Code conventions` gets one line saying where each shared rule lives (look in `synthwave.css`, structure in `styles.css`, components keep only their deviations).

## Not in scope

- F122 (`--head` vs the header): the bar's height comes from its content (about 69px against `--head`'s 68px), so tying them would move the bar a pixel; dropped, on the owner's list.

- F123, F124 and F131 were fixed in the export.
- No new look, no layout change, no server change.
