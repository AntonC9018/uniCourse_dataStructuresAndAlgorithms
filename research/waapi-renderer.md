# Player engine and shared renderer architecture

Status: decision proposal, 2026-12-03. Branch `research/waapi-renderer`.
Supporting reports, committed beside this file: [facts.md](waapi-renderer/facts.md) (browser and
library facts from primary sources, cited as "facts §X") and [audit.md](waapi-renderer/audit.md)
(duplication inventory of the player, cited as "audit §X"). Code claims are checked against the
`visualizations` submodule `main` (`f2a2955`) and the unmerged prototype branch
`prototype/function-execution` (`b9bcf6e`, files `fn_proto_renderer.ts`, `fn_proto_scenarios.ts`,
`function_execution_prototype.ts`). Paths are relative to `visualizations/src/player/` unless
they start with `src/`, `tests/`, `player/`, `.github/` or `package.json`, which are relative to
`visualizations/`.

> "Before implementing function-execution visualizations (#92), should the player engine move off
> SVG + SMIL onto the Web Animations API (WAAPI) or another animation framework — and how should
> the renderer be structured so all visualization types share maximum code?"

## 1. Decision

Two decisions. The first is unconditional. The second is gated on a short WebKit probe, step 0.

### 1.1 Sharing (unconditional)

Build #92 on one shared renderer, and discard the prototype.

- Cut `scene.ts`, `player_view.ts` and the three trace views into `parts/` (pure string
  builders), `views/` (one `TraceView` per category) and `shell/` (`host`, `stage`, `transport`,
  `clock`, `hover`). Struct layout mounts on `shell/host.ts` only (section 5.5).
- One `TraceView` interface for every trace view. One value-flight primitive, `anim/flight.ts`,
  replaces the four copies (three on `main`, one in the prototype). One pane, with a suspended
  pane stack for calls. One code panel, with a code viewport for long programs.
- Extend `src/core/trace_format.ts` and `model.ts` with frames and call operations (section 5.6).
  The #92 view reads an `ExecutionTrace` that `validate()` accepts, never a hand-written scenario.
- Never merge `prototype/function-execution`. Its iteration-5 behaviours become step 8's
  acceptance list, and the branch is deleted after step 8.

None of this depends on the engine. Parts emit animation only through `anim/` helpers, never
through engine syntax, so the engine behind them can change without touching a view.

### 1.2 Engine (conditional on step 0)

The target engine is a small timeline owned by the player: about 490 lines of TypeScript and no
dependency. Views emit `<metadata class="cv-track">` descriptors in place of SMIL elements. After
each `innerHTML`, `anim/runner.ts` binds them. On every `seek(t)` from the player's existing
clock, it computes each value in TypeScript and writes a plain attribute. The target is not WAAPI,
a WAAPI hybrid, a library, or an HTML/CSS layout (sections 2.3-2.5). When it lands is decided by
step 0, which compares today's SMIL build under WebKit and Chromium (section 6).

| Step 0 result | Meaning | Order of work |
|---|---|---|
| **Broken**: some shipped animation differs between WebKit and Chromium by > 0.5 user units or > 0.05 opacity | Safari users see wrong frames today | The swap is a production bug fix and runs first: 0, 1, 2, 3, then 4-8 |
| **Clean**: no difference beyond tolerance | SMIL is correct on everything we ship | 0, 4, 5, 6, 7, 8 on SMIL. Steps 1-3 wait for a trigger |

In the clean case, any one trigger starts steps 1-3: the WebKit CI job added in step 0 fails on a
SMIL animation; #92 needs an animation WebKit renders differently from Chromium (in WPT, Safari
alone fails `animateMotion-calcMode-discrete-keyTimes` and `animateMotion-path-moveto-only`,
[facts §A1](waapi-renderer/facts.md)); or a silent SMIL failure reaches production.

What still argues for the swap when step 0 is clean: SMIL fails silently (section 2.2), and one
rule set would cover eight attributes and motion instead of SMIL's per-element `calcMode`,
`additive` and `fill` defaults. What does not: Node testability. `tests/timeline.test.ts` would
test the evaluator's own easing, path and lane math, which SMIL does not need, and the Chromium
suite already covers rendering. It helps maintain the evaluator once it exists. It is not a reason
to build one.

To keep a deferred swap cheap, step 5 puts every animation behind `anim/` on the SMIL branch too.
`anim/track.ts` and `anim/flight.ts` emit SMIL and validate at emit time: counts, monotonic
`keyTimes`, and control points in [0, 1]. After step 5 no view spells SMIL inline. A later swap
replaces the emitter, adds `timeline.ts`, `path.ts` and `runner.ts`, and touches no view.

### 1.3 What this does not do

- It adopts no WAAPI, CSS Motion Path, GSAP, Motion, anime.js or other library.
- It keeps one `innerHTML` per render (`player_view.ts:544`) and `Player.tick` as the only clock
  (`:686-707`).
- It keeps lesson tags, the `cv-*` class contract and the `host.cvPlayer` API (`index.ts:50`).
  The exception is three SMIL selector sites in two tests (section 3.4).
- It keeps struct layout's HTML byte tape out of the SVG byte strip (section 5.5).
- It starts no #92 view before steps 5-7 have landed, plus steps 1-3 on the swap branch.

## 2. Why

### 2.1 What the engine is actually used for

| Code fact | Anchor | Consequence |
|---|---|---|
| The whole scene is rebuilt as a string on each render | `player_view.ts:544` | Any engine needs element handles after `innerHTML`, so a bind pass is needed whatever is chosen |
| The player seeks every frame and never lets an engine run | `player_view.ts:592-595`, `686-707` | An engine's ticker, `play()` and compositor go unused. The engine only answers "what is the value at t" |
| Autoplay holds each step's last frame through its `hold`, then starts the next step from it. Only manual jumps (`settle`) and the final step render settled markup | `player_view.ts:699-700`, `621-627`, `703` | Freeze is required for every animation. Committing the end state (`commitStyles`) is not |
| Every timing is an absolute `begin` with `fill="freeze"` | `svg.ts:61-131` and the 11 inline sites | Before-begin base value, freeze and last-begin-wins cover every animation |
| Animated: `opacity`, `transform` (translate, scale), `x`, `y`, `width`, `height`, `d`, `stroke-dashoffset`, motion | grep of `src/player` | Eight attributes plus motion along a path |
| Easing: `EASE` (`constants.ts:60`) plus four `keySplines` outside it, three of them two-segment, and three linear sites | `svg.ts:91`, `scene.ts:767`, `punning_view.ts:316`, `player_view.ts:576`; linear `scene.ts:236`, `bits_view.ts:430`, `player_view.ts:580-587` | Easing is per segment, and `LINEAR` is explicit |
| No static export, no SSR: markup is built client-side from JSON | `index.ts:42-60` | SMIL's "works without script" and the libraries' Node story buy nothing |
| Tests run in real Chromium. Three sites in two tests select SMIL elements | `tests/player.test.ts:571`, `579`, `1035` | The swap barely touches the tests |

Corrections to [audit.md](waapi-renderer/audit.md), which is committed unchanged. `pulse`, `glide`
and `scaleAbout` are not transient: they emit `fill="freeze"` (`svg.ts:92`, `115`, `130`), so every
animation freezes. There are four `keySplines` strings outside `EASE`, not three. There are five
`data-grow`/`data-follow` sites (`scene.ts:358`, `397`; `bits_view.ts:505`; `punning_view.ts:419`,
`476`), and `scene.ts:660` is not one of them. The prototype's SMIL seek is at
`function_execution_prototype.ts:476-477`. Player and layout share ~14 duplicated lines of theme
and resize code; the figure of 23 includes divergent lines.

### 2.2 Decisive facts

1. **Safari and SMIL seeking.** Safari passes 289 of 393 WPT `svg/animations` subtests. Chrome
   passes 362 and Firefox 372 ([wpt.fyi][wpt]). Safari alone fails
   `pause-and-seek-before-begin.html` (0/2) and `seeking-events-1…6.html`
   ([facts §A1, D17.7](waapi-renderer/facts.md)). The player does exactly this on every render:
   it pauses and seeks to 0 while most animations have `begin > 0`. The player has never run in
   WebKit. `CHROMIUM_EXECUTABLE` is exported only by the `default` dev shells (`flake.nix:24`,
   `visualizations/flake.nix:23`), and the suite launches Chromium (`tests/player.test.ts:40`).
   Whether shipped traces are affected is UNVERIFIED. Step 0 settles it.
2. **SMIL fails silently.** Bad `keyTimes` or `keySplines` put the fragment in error
   ([SVG Animations §2.10][svg-values]), and an element in error "won't be rendered"
   ([SVG 2 §2.4.6][svg2-error]). Four `keySplines` strings are written by hand (section 2.1).
3. **WAAPI animates CSS properties only** ([WA1 §5.3][wa-keyframes]), **and `d` has no effect in
   Safari** ([BCD `css.properties.d`][bcd-d]). So the tether morph `animateAttr('d', …)`
   (`scene.ts:326-327`) cannot be WAAPI.
4. **Curved motion in WAAPI needs CSS Motion Path.** `offset-path: path()` needs Safari 16
   ([BCD offset-path][bcd-offset]). Behaviour on SVG elements outside Chromium is UNVERIFIED
   ([facts §B7](waapi-renderer/facts.md)).
5. **WAAPI lifecycle.** Paused animations are never removed automatically
   ([WA1 §5.5.2][wa-replace]), so a backend cancels them on every render: one loop, not a reason
   to reject WAAPI. `commitStyles()` throws `InvalidStateError` on unrendered targets
   ([WA1 §6.4][wa-commit]), which matters only to an engine that commits end states. Ours does not
   (section 3.3).
6. **No engine renders outside a browser.** jsdom has neither `Element.animate` nor
   `setCurrentTime` ([jsdom #3429][jsdom]), and happy-dom's `animate()` applies no values
   ([facts D17.8](waapi-renderer/facts.md)). Rendering tests stay in Playwright whatever is chosen.
7. **SMIL is not deprecated** ([BCD `svg.elements.animate`][bcd-animate],
   [www-svg 2016-08-17][www-svg]). This document does not use deprecation as a reason to leave.

[wpt]: https://wpt.fyi/results/svg/animations?label=master&label=stable
[svg-values]: https://svgwg.org/specs/animations/#ValueAttributes
[svg2-error]: https://svgwg.org/svg2-draft/conform.html#ErrorProcessing
[wa-keyframes]: https://drafts.csswg.org/web-animations-1/#keyframe-effects
[wa-replace]: https://drafts.csswg.org/web-animations-1/#removing-replaced-animations
[wa-commit]: https://drafts.csswg.org/web-animations-1/#dom-animation-commitstyles
[bcd-d]: https://github.com/mdn/browser-compat-data/blob/main/css/properties/d.json
[bcd-offset]: https://github.com/mdn/browser-compat-data/blob/main/css/properties/offset-path.json
[bcd-animate]: https://github.com/mdn/browser-compat-data/blob/main/svg/elements/animate.json
[jsdom]: https://github.com/jsdom/jsdom/issues/3429
[www-svg]: https://lists.w3.org/Archives/Public/www-svg/2016Aug/0037.html

### 2.3 Candidates

| Candidate | Seek | `d`, motion, attributes | Tests | Weight, licence | Verdict |
|---|---|---|---|---|---|
| SMIL (today) | Sync in the Chromium probe; seek-before-begin fails WPT in Safari | All native | Browser | 0 | Keep until step 0 or a trigger says otherwise, behind the `anim/` emitter |
| WAAPI on the SVG scene | Sync by spec and probe (facts D17.1-2) | CSS properties only; `d` dead in Safari; motion needs Motion Path | Browser | 0 | Reject: cannot carry `d` or motion |
| WAAPI hybrid: CSS lanes on WAAPI, `d` and motion in TS | Sync | All, split over two engines | Browser; TS half in Node | ~340 LOC of TS kept; saves ~50-80 net | Reject (section 2.5) |
| WAAPI + HTML/CSS layout + thin SVG overlay | Sync | Boxes via CSS; overlay paths still need `d` and motion | Browser | Rewrite of ~6.2k LOC | Reject for trace views (section 2.4) |
| WAAPI + Motion Path | Sync (Chromium) | `path()` needs Safari 16; SVG use UNVERIFIED | Browser | 0 | Reject |
| Motion 14.14 | JS-driven values land next frame (probe) | Hybrid animates attributes | jsdom with globals | 26.4 KB, MIT | Reject: seek is not synchronous |
| GSAP 3.15.1 | Sync | `attr:{}` + MotionPathPlugin | jsdom with globals | 27.7 + 9.7 KB, proprietary | Reject: licence |
| anime.js 5.0.0 | Sync | Attributes + `svg` module | jsdom with globals | 17.7 KB, MIT | Reject: weight for little, v5 churn |
| Theatre.js 0.7.2 | Sync values, no DOM writes | None built in | Node | 35.2 KB; dormant since 2024-05 | Reject |
| web-animations-js 2.3.2 | UNVERIFIED | Inline-style CSS only | jsdom | 15.6 KB; last release 2019 | Reject |
| **Own timeline** | Sync by construction | All eight attributes and motion | Browser; math in Node | ~490 LOC, 0 deps | **Target engine** |

Sources: [facts D16, §C10-C15](waapi-renderer/facts.md). Weights are min+gzip as measured in
facts §C11. Motion's late seek is a Chromium probe (facts D17.10), not documented behaviour.

**The GSAP licence.** GSAP is not open source. Since 2025-04-30 it ships under Webflow's Standard
"No Charge" license ([gsap.com/standard-license](https://gsap.com/standard-license)), which bans
use in no-code animation tools that compete with Webflow and which Webflow may amend or terminate
(facts §C10). A course player is not such a tool, but a dependency whose terms one vendor can
change at will is a poor base for course material meant to last years. Technically GSAP fits: it
seeks synchronously and animates any attribute (facts §C12). The licence alone rules it out.

**Is a library worth its weight? No.** The player needs the value of eight attributes and one
motion at time t, under a clock it already owns. Tickers, staggering, springs, scroll and gesture
drivers go unused. The best fit, anime.js, costs 14-18 KB, and v5
([release notes](https://github.com/juliangarnier/anime/releases/tag/v5.0.0)) changed how
overlapping animations replace each other and seek (facts §C13). Overlap is what we rely on: a
fade-in followed by a hide on one element. A library replaces at most the interpolation layer,
`ease` + `path` + `timeline` ≈ 280 lines. Descriptors, bind pass and flight primitive (~210 lines)
are written either way.

### 2.4 WAAPI + HTML/CSS layout + thin SVG overlay

Code, panes and memory cells become HTML boxes laid out by CSS and animated by WAAPI on CSS
properties. One absolutely positioned SVG overlay draws arrows, tethers and flights between them.

| | Point | Evidence |
|---|---|---|
| Win | Real text layout: CSS wraps code and panes, which replaces `code_layout.ts` (90 lines) and its fixed advance `CHAR = 0.602` em | `constants.ts:3`, `8` |
| Win | Native code scrolling for #92: `overflow: auto` gives wheel, drag, keyboard and focus scrolling, so the code viewport (section 5.4) would not exist | prototype `function_execution_prototype.ts:183-233`, `289-311` |
| Win | One layout model with struct layout, which already uses CSS Grid | `.cv-layout-tape`, `player/player.css:404-408` |
| Win | WAAPI on HTML boxes avoids the SVG caveats; `d` and Motion Path matter only in the overlay | facts §B7 |
| Cost | A rewrite of about 6.2k of the 6,560 player lines: every string builder, `geometry.ts` (1,163), `byte_memory.ts` (612) and the views | audit "Totals" |
| Cost | The uniform `viewBox` scale is lost. Today one factor, `min(maxScale, viewport/width, maxStageHeight/height)`, shrinks code, panes, memory and arrows together and keeps the height budget. HTML text does not scale with its box. A CSS `transform: scale()` on the whole layer brings the scale back, but text then wraps at the unscaled width, which removes the first win | `geometry.ts:587-590` |
| Cost | DOM-to-SVG coupling: every arrow, tether and flight endpoint comes from `getBoundingClientRect()` on a box, converted into overlay units after a forced layout, on every render and resize | none today: geometry is pure TS |
| Cost | Layout is driven by `getBoundingClientRect()`: geometry stops being a function of the model, the Node geometry tests lose their subject, and a hidden host measures zeros | `index.ts:39-40` defers closed `<details>` only |
| Cost | Boxes that move between layouts need FLIP measurements; WAAPI does not animate one CSS layout into another | — |

**Verdict: reject for the trace views.** The wins are local to the code panel; the costs hit every
view and the geometry tests. HTML stays where layout is the content and nothing moves: `RecordView`
(section 5.5). Revisit if a future category is mostly wrapped text with few cross-links.

### 2.5 WAAPI hybrid

In the hybrid, CSS-property lanes (`opacity`, `transform`, `stroke-dashoffset`, `x`, `y`,
`width`, `height`) compile to WAAPI, and TypeScript drives only `d` and motion.

- Motion and `d` still force `ease.ts`, `path.ts`, `track.ts` and `runner.ts`, about 340 lines.
  The hybrid drops the CSS lanes' evaluation, about 110 lines of `timeline.ts`, and adds WAAPI
  glue: keyframes from tracks, begin-sorted creation, `cancel()` on dispose, coexistence with the
  motion `translate`. The net saving is about 50-80 lines.
- It runs two engines with two ordering rules. WAAPI composites in creation order, so the backend
  must create animations sorted by `begin`. CSS `transform` overrides the SVG `transform` attribute
  instead of composing with it, so a WAAPI transform must never share an element with a base or
  motion `transform`. Transform origins and units differ between CSS and SVG.
- Animating `width` and `height` of a `<rect>` as CSS in Safari is UNVERIFIED (not in the facts).
- Values land in computed style. No test reads animated attributes today, so this is neutral for
  tests, but it gives two places to look when debugging.

**Verdict: reject.** It stays the escape hatch if spike item 4 fails: `opacity`, `translate` and
`scale` lanes only, on elements with no base `transform` and no motion, created in `begin` order.

## 3. The hard part: element handles for a string scene

### 3.1 Options

| | (a) Descriptors → WAAPI | (b) Views return DOM nodes | (c) Descriptors → own evaluator | (d) Descriptors → hybrid |
|---|---|---|---|---|
| View code change | Helpers and 11 inline sites | Rewrite of ~3.2k LOC of string builders | Helpers and 11 inline sites | Helpers and 11 inline sites |
| `d` morph (tether) | Not in Safari | Engine-dependent | Yes | Yes, in TS |
| Curved motion | Motion Path (Safari 16, SVG UNVERIFIED) | Engine-dependent | Yes, from the path | Yes, in TS |
| Overlapping tracks | Creation order; must sort by `begin` | Engine-dependent | Greatest `begin <= t` | Both rules |
| Per-step lifecycle | `cancel()` every Animation | Engine-dependent | Drop one array | Both |
| Where seeked values land | Computed style | Engine-dependent | Attributes | Both |
| New code | Bind + glue; no `d`, no motion | Engine + rewrite | ~490 LOC | ~410-440 LOC, glue included |

(b) is not a mechanism by itself. It still needs an engine, and it rewrites `scene.ts` (970),
`bits_view.ts` (564), `punning_view.ts` (948), `byte_memory.ts` (612) and `svg.ts` (131) just to
get handles that one `querySelectorAll` after `innerHTML` already gives. (a) cannot carry `d` or
motion in Safari. (d) is section 2.5. **Chosen: (c)**, built in step 1 on the swap branch, or
when a trigger fires on the clean branch.

### 3.2 The mechanism

Helpers keep their signatures. Like SMIL, each emits a child that targets its parent, so the ~100
call sites of `show`, `hide`, `fade`, `animateAttr`, `pulse`, `settle`, `glide` and `scaleAbout`
do not change. A value flight becomes:

```svg
<g opacity="0">
  <metadata class="cv-track" data-attr="opacity" data-values="0;1" data-begin="1.2"
            data-dur="0.12" data-ease="0.4 0 0.2 1"/>
  <metadata class="cv-track" data-attr="opacity" data-values="0" data-begin="2.3" data-dur="0"/>
  <metadata class="cv-track" data-attr="motion" data-path="M 410 233 C 410 520, 96 520, 96 611"
            data-values="0;1" data-begin="1.2" data-dur="1.1" data-ease="0.4 0 0.2 1"/>
  <rect …/><text …/>
</g>
```

`<metadata>` is a valid SVG child that is never rendered. It is empty and self-closing, so
`textContent` assertions hold (`tests/player.test.ts:267-279`). Unset optional attributes are
omitted, never serialized as `undefined`, so the `/NaN|undefined/` checks on `svg.innerHTML` pass
(`:223`, `263`, `306`). It never goes inside `<text>`, whose content `colorPoisonHexInSvg`
(`byte_memory.ts:122`) matches with `[^<]*`; animated text is wrapped in a `<g>` that carries it.

```ts
// anim/track.ts: descriptors (markup only, no DOM)
export type Ease = readonly [number, number, number, number];       // cubic-bezier
export const STANDARD: Ease = [0.4, 0, 0.2, 1];                      // today's EASE
export const LINEAR: Ease = [0, 0, 1, 1];                            // the three linear sites
type Timing = { begin: number; dur: number; times?: number[]; ease: Ease[] }; // ease per segment
type Scalar = 'opacity' | 'x' | 'y' | 'width' | 'height' | 'd' | 'stroke-dashoffset';
export type TrackSpec =
  | ({ attr: Scalar; values: Array<number | string> } & Timing)
  | ({ attr: 'translate' | 'scale'; values: number[][] } & Timing)
  | ({ attr: 'motion'; path: string; values: number[] } & Timing)    // fractions of the length
  | { attr: Scalar; values: [number | string]; begin: number; dur: 0 } // discrete, was <set>
  | { attr: 'draw'; begin: number; dur: number; ease: Ease; fadeAfter?: number };
export function track(spec: TrackSpec): string;

// anim/timeline.ts: pure
export interface Lane { attr: string; base: string | null; tracks: Track[] }
export function valueAt(lane: Lane, t: number): string | null;
export function endOf(lanes: Lane[]): number;

// anim/runner.ts: the only DOM-aware part
export interface Runner {
  readonly end: number;                                   // endOf(all lanes)
  seek(t: number): void;                                  // synchronous writes, only on change
  lanes(): ReadonlyArray<{ el: Element; lane: Lane }>;    // for tests
  dispose(): void;
}
export function bind(scene: Element): Runner;
```

The ease is never defaulted. Helpers pass `STANDARD`. `scene.ts:236`, `bits_view.ts:430` and the
`fadeAfter` lane pass `LINEAR`. The rules `valueAt` and `seek` implement, which are all the views
rely on today:

- **Lanes.** A lane is every track for one (element, attribute) pair. The track with the greatest
  `begin <= t` wins, and document order breaks ties. Before any track begins, the lane writes the
  base value read at bind time. When the base is `null`, `seek` calls `removeAttribute()`.
- **Clamping and discrete tracks.** `seek` clamps `t >= 0`: the stripe and highlight store their
  end state as the base and start at `begin = 0` (`scene.ts:281`, `285-287`). A track with
  `values.length === 1 && dur === 0` (`show`, `hide`) holds its value from `begin`, with no ease.
- **Interpolation.** Progress is `clamp((t - begin) / dur, 0, 1)`. `times` picks the segment
  (evenly spaced by default), and each segment has its own ease. After the end the last value
  holds (freeze, section 2.1).
- **`d`.** Numbers interpolate pairwise when both paths have the same command letters. The tether
  is always `M H V H` (`scene.ts:316-330`). Otherwise `bind` throws.
- **Transforms.** Sequential tracks of one transform type on one element merge into one lane;
  mixing `translate` and `scale` on one element throws. The transform is `translate(motion)`
  followed by the lane's value, or by the base `transform` before any transform track begins, so
  motion applies in the parent's space as `<animateMotion>` does (facts §B7 probe). `settle`,
  `glide` and `scaleAbout` wrap themselves in a `<g>` (`svg.ts:104-131`); `pulse` (`:89-92`) relies
  on its callers' `<g>` (`scene.ts:231`, `429`, `553-555`; `byte_memory.ts:88-92`).
- **`draw`** replaces `data-grow` and `data-follow`, on `<path>` only. `bind` sets
  `stroke-dasharray` to the length L and gives the `stroke-dashoffset` lane the base L, so the path
  stays hidden before `begin` as with `finishPaths` (`player_view.ts:559-560`), then draws L → 0.
  L is `getTotalLength()`, or, when that throws or returns 0 (a hidden host, section 5.7), the
  `anim/path.ts` arc length × 1.01, so the stroke always closes. `fadeAfter` compiles to a `LINEAR`
  opacity lane, 1 → 0 over 0.4 s from `begin + dur + fadeAfter`, as today's `data-follow` fade
  (`player_view.ts:579-588`), and `endOf` counts it.
- **Validation.** `bind` throws on a count mismatch between values, times and eases; on `times`
  that do not run monotonically from 0 to 1; on an unknown path command; on mixed transform types;
  and, in steps 1-3, on an (element, attribute) pair driven by both a SMIL child and a track.

**Failure handling is the same in tests and production.** `Player.render` catches errors from
`bind` and `seek`, reports them with `console.error('course visualization:', error)` (the prefix
of `index.ts:58`), and falls back to the settled render. `tests/player.test.ts` collects `console`
errors in `beforeEach` (`:43-48`) and asserts none after each test unless the test expects one, so
the suite fails on any bind error while running the shipped bundle unchanged.

`Player.render` becomes `innerHTML → runner?.dispose() → runner = bind(scene) → runner.seek(0)`,
and `Player.seek(t)` becomes `runner.seek(t)`. During steps 1-3, `seek` drives both engines:
`svg.pauseAnimations(); svg.setCurrentTime(t); runner.seek(t)`. A SMIL pause acts only on SMIL
(facts §A2), and the runner keeps no time of its own, so both show the same `t`.

In step 1, `valueBox` (`scene.ts:645-663`) calls `track()` directly for its two fades, its hide and
its motion, while `svg.ts` still emits SMIL. In step 2 the helpers emit tracks, and `valueBox`
goes back to `fade()` and `hide()`.

### 3.3 Seeking, fill, lifetime and the clock

- **Seeking before the first frame.** `bind` and `seek(0)` run in the same task as `innerHTML`, so
  attributes hold their t=0 values before the first paint. There is no state like SMIL's "recorded
  until the timeline begins" (facts §A2) or WAAPI's pending tasks (facts §B5).
- **Freeze: needed. `commitStyles`: not needed.** During autoplay each step holds its frozen last
  frame through `hold`, and the next step starts from it (`player_view.ts:699-700`). Freeze is a
  lane rule. A settled render replaces the scene after a manual jump (`settle`, `:621-627`) and at
  the final step (`:703`), so no end state is committed. WAAPI would need `fill: 'forwards'`.
- **Lifetime.** The runner holds element references until `dispose()`, on the next render and in
  `disconnect()` (section 5.7). `innerHTML` detaches the old subtree, and no browser registry
  keeps it alive. Whether WAAPI animations on detached targets are collected is UNVERIFIED.
- **The clock stays the player's.** The runner has no `requestAnimationFrame`, `play()` or rate.
  `Player.tick` (`player_view.ts:686-707`) advances `elapsed` and calls `seek`. Instant mode
  renders settled markup with no tracks (`:636-637`). `inspect(index, seconds)` (`:757-765`) stays
  the test entry point.
- **Observers.** Both `MutationObserver`s watch `<html>` only (`index.ts:104-107`;
  `src/browser/playground.ts:581-591`, `data-theme` and `lang`), so writes in `.cv-scene` reach
  none. The `ResizeObserver` (`player_view.ts:254-261`) acts only on a change of `clientWidth` or
  the height budget, and the `viewBox` is fixed per render, so writes cannot resize the root.

### 3.4 Effect on the existing code and the tests

| Area | Change |
|---|---|
| `svg.ts:61-131` | Emits tracks, same exports. About 100 call sites unchanged |
| Inline SMIL (11 elements) | `scene.ts:175`, `236`, `660`, `766`, `768`; `bits_view.ts:430`, `511`; `punning_view.ts:315`, `842`, `862`, `879` call `track()` or `flight()` |
| `keySplines` outside `EASE` | `svg.ts:91` → `[STANDARD, STANDARD]`; `scene.ts:767` → `[LINEAR, STANDARD]`; `punning_view.ts:316` → `[[0.2, 0, 0.2, 1], STANDARD]`; `player_view.ts:576` goes with `finishPaths` |
| Linear sites | `scene.ts:236`, `bits_view.ts:430` and the `data-follow` fade (`player_view.ts:580-587`) pass `LINEAR` |
| `data-grow`/`data-follow` (5 sites) | `scene.ts:358`, `397`; `bits_view.ts:505`; `punning_view.ts:419`, `476` emit `draw` tracks; `finishPaths` (`player_view.ts:546`, `551-590`) is deleted |
| `constants.ts:60` `EASE` | Stays beside `STANDARD` and `LINEAR` until step 3 removes its last users, then is deleted |
| `player_view.ts:592-595` `seek` | `runner.seek(t)` |
| New `anim/` | ~490 LOC (estimate): `ease` 40, `path` 130, `track` 90, `timeline` 110, `runner` 80, `flight` 40 |
| `tests/player.test.ts:571`, `579` | Select `.cv-track[data-attr="scale"]` inside `.cv-byte-hex[data-name="b"]`. Today the test inspects `write2` at t = 1.5, before the pulse begins (1.75, 0.65 s). It moves to t = 2.04 and asserts that the pulse `<g>`'s written `transform` is a scale above 1. The outer `translate(…)` check stays |
| `tests/player.test.ts:1035` | Reads the `motion` track's `data-path`. Moves in step 1, because `punning_view.ts:902` sends clean stores through `transfers()` → `valueBox()` |
| Other assertions | Unaffected. They read text, classes and settled geometry (`settle()` renders carry no animation) |
| New tests | `tests/timeline.test.ts` (Node): lane rule, easing, discrete, clamping, path length and points, validation errors. Plus the `console` error collector |

## 4. Curved motion

Seven `<animateMotion>` sites move tokens along paths: value flights (`scene.ts:660`), the pane
copy slide (`:766`), the clash label nudge (`:236`), sign-bit tokens (`bits_view.ts:511`) and
byte tiles (`punning_view.ts:842`, `862`, `879`). Pointer arcs, tethers and the prototype's
call-jump arcs are drawn paths (`draw` and `d` lanes), not motion.

| Option | Determinism | Safari | Node test | Per-seek cost |
|---|---|---|---|---|
| CSS Motion Path via WAAPI | Engine-defined | `path()` 16+, SVG UNVERIFIED (facts §B7) | No | Engine |
| `getPointAtLength()` on every seek | Engine path-length algorithm | Baseline API, used today | No | One DOM call per token |
| **TS `Path` with an arc-length table** | Pure function of (path, progress) | No API involved | Yes | One binary search per token |

**Chosen: a TypeScript path evaluator in `anim/path.ts`.** It parses absolute `M L H V C Q`, which
covers every command the views emit. At bind time it flattens curves into an arc-length table.
`at(f)` then returns `{x, y, angle}` at fraction `f` of the length, and the motion lane writes
`translate(x y)`. The player is usually paused and scrubbed, so engine-run motion gains nothing.
It removes both Safari exposures, `offset-path` and the `d` property. The prototype's
tangent-aligned arrowheads (`fn_proto_renderer.ts:284-347`) can use the same `angle`. Progress maps
to distance along the path, which is what today's `keyPoints="0;1"` flights mean to show; spike
item 1 checks this against Chromium's SMIL rendering.

`getPointAtLength()` stays as a test oracle: `at(f)` must match Chromium within 0.5 user units.
`draw` lanes measure with `getTotalLength()` first, because a dash shorter than the browser's own
length would leave the path's end undrawn; the TS length × 1.01 is only the unrendered fallback.

## 5. Shared architecture

### 5.1 Module layout

```
src/player/
  anim/            ease.ts  path.ts  track.ts  timeline.ts  runner.ts  flight.ts
                   (clean branch until a trigger: only track.ts and flight.ts, emitting SMIL)
  svg.ts           text, rect, esc, round, format, glyphs, markBox, animated (static only)
  constants.ts  model.ts  storage_path.ts  code_layout.ts  geometry.ts   (roles unchanged)
  parts/
    code_panel.ts  code(), stripe, tether(), lineTargets, implicit-return pills, jump arcs
    pane.ts        colored, paneText, exprBackground, settledPane, paneTypes, pane(), paneStack()
    focus.ts       dim()
    memory_cells.ts memory(), tags, gaps, chainHighlight, walkBoxes, operatorMark (boxed cells)
    frames.ts      frame containers: struct groups and stack frames, one primitive, two styles
    byte_memory.ts flush byte strip (moved as is)
    links.ts       linkMarkup, arrows(), cross-row routing (from punning_view.ts:330-486)
    flights.ts     transfers(): read/write/addr/bind/print, plus pass/return for calls
    output.ts      output()
  views/
    index.ts       TraceView, ViewSizing, viewOf()
    default.ts     expression timeline: scene composition and describe()
    bits.ts        workbench (from bits_view.ts)
    punning.ts     HUD, reticle, UB badge, byte tiles (from punning_view.ts)
    calls.ts       function execution (#92)
  shell/
    host.ts        root element, data-cv-theme, width-guarded ResizeObserver, disconnect()
    stage.ts       SVG stage: cv-view/cv-stage, viewBox, height budget, palette, config readers,
                   CodeViewport (section 5.4)
    transport.ts   buttons, speed menu, scrub, count, status, keyboard, endian toggle
    clock.ts       elapsed, duration, rate, instant, running; tick → onTime(t), onStepEnd()
    hover.ts       hover boxes: types today, frame bookkeeping for calls
  player.ts        Player = host + stage + transport + clock + view + runner; keeps host.cvPlayer
  layout_view.ts   Layout = host + RecordView (HTML)
  index.ts         dispatch unchanged (index.ts:42-60)
```

`anim/flight.ts` is the single value-flight primitive: a faded guide path, a token (pill, byte
tile or sign-bit circle) and a motion lane. It replaces `valueBox` (`scene.ts:645-663`), the
sign-bit token (`bits_view.ts:505-512`) and the three byte-tile copies (`punning_view.ts:838-879`).
That removes ~30 lines of copied motion grammar ([audit §3](waapi-renderer/audit.md)), and the
prototype's fourth copy (`fn_proto_renderer.ts:1789-1886`) is never ported.

### 5.2 Interfaces

```ts
// views/index.ts
export interface ViewSizing {               // the five keys BITS_VIEW and PUNNING_VIEW repeat
  stackBelow: number; maxScale: number; stackedMaxScale?: number;
  minBytePx?: number; minSqueeze?: number;  // minSqueeze: BITS_VIEW only
}
export interface TraceView {                // today views.ts:9-28, flat
  sizing: ViewSizing; byteOrder: boolean;
  geometry?(m: PreparedModel, squeeze: number): GeometryOptions;
  resolveContext?(c: SceneContext): SceneContext;
  scene(c: SceneContext): string;                      // markup with anim/ tracks
  describe?(c: SceneContext): string;                  // default: views/default.ts describe()
  stepSeconds?(m: PreparedModel, i: number): number;   // default: model.ts stepSeconds
  hover?(c: SceneContext): HoverTarget[];              // default: g.typeTargets
}
export function viewOf(trace: ExecutionTrace): TraceView;  // bits | punning | calls | default
// parts/*: (c: SceneContext, …) => string. Parts never touch the DOM, the clock or the runner.
// shell/host.ts: new Host(element, onWidth), theme(cb), disconnect(). Player and Layout.
// shell/stage.ts: width(), heightBudget(), palette(), viewport: CodeViewport. Player only.
// shell/clock.ts → Player: onTime(t) calls runner.seek(t); onStepEnd() renders settled.
```

### 5.3 Where each concern lives

| Concern | Module | Source today | Prototype copy not ported |
|---|---|---|---|
| Code panel, stripe, tether, line targets | `parts/code_panel.ts` | `scene.ts:250-348` | `fn_proto_renderer.ts:364-668`, tethers `1072-1157` |
| Code viewport: clip, thumb, wheel, drag, follow | `shell/stage.ts` `CodeViewport` | none | `fn_proto_renderer.ts:397-399`, `654`; `function_execution_prototype.ts:183-233`, `289-311` |
| Implicit-return pills | `parts/code_panel.ts` + `.cv-line` targets | none | `fn_proto_renderer.ts:539-625`; `function_execution_prototype.ts:595` |
| Pane, rewrites, type labels | `parts/pane.ts` | `scene.ts:83-169`, `185-249`, `733-901` | `fn_proto_renderer.ts:1555-1788` |
| Dimming | `parts/focus.ts` | `scene.ts:170-184` | inline |
| Suspended pane stack | `parts/pane.ts` `paneStack()` | none | `fn_proto_renderer.ts:1470-1554` |
| Boxed memory cells | `parts/memory_cells.ts` | `scene.ts:404-644` | `fn_proto_renderer.ts:1236-1405` |
| Struct frames and stack frames | `parts/frames.ts` + `geometry.ts` groups | `scene.ts:497` (in `memory()`), `geometry.ts:474-530` | `fn_proto_renderer.ts:670-848`, `1178-1235` |
| Pointers, arcs, cross-row arrows | `parts/links.ts` | `scene.ts:350-403`, `punning_view.ts:330-486` | `fn_proto_renderer.ts:284-347`, `1406-1469` |
| Value flights | `anim/flight.ts` + `parts/flights.ts` | `scene.ts:645-732`, `bits_view.ts:505-512`, `punning_view.ts:838-879` | `fn_proto_renderer.ts:1789-1886` |
| Step durations | `model.ts` + `TraceView.stepSeconds` | `model.ts:60-110`, `bits_view.ts:138-147`, `punning_view.ts:185-199` | `fn_proto_renderer.ts:131-163` |
| Root, theme attribute, resize, disconnect | `shell/host.ts` | `player_view.ts:158-162`, `254-267`, `676-684`; `layout_view.ts:229-232`, `319-329` | `function_execution_prototype.ts:362-367`, `666-667` |
| Stage, height budget, palette, config, render | `shell/stage.ts` | `player_view.ts:32-86`, `270-306`, `417-549` | `function_execution_prototype.ts:277-287`, `341-361`, `368` |
| Transport, keyboard, endian toggle | `shell/transport.ts` | `player_view.ts:163-248`, `309-364`, `597-619` | `function_execution_prototype.ts:81-182`, `256-275`, `483-496` |
| Clock and transport actions | `shell/clock.ts` | `player_view.ts:621-674`, `686-768` | `function_execution_prototype.ts:474-482`, `497-594` |
| Tooltips | `shell/hover.ts` | `player_view.ts:249-252`, `366-415` | `function_execution_prototype.ts:236-255`, `312-340` |

### 5.4 Code viewport

Geometry returns `g.codeView = {y, h, contentH, maxScroll}` when the code exceeds the stage
budget, for views that opt in through `GeometryOptions.codeScroll`. The prototype rebuilds the
scene on every wheel event (`function_execution_prototype.ts:183-202`). A `CodeViewport` in
`shell/stage.ts` replaces that:

- **One source of truth:** `offset` in user units, plus a `manual` flag reset at each step.
- **Following the step.** At step start, `follow(line)` picks the offset that shows the active line
  and its implicit-return zone. `code_panel` emits a `translate` track on `.cv-code-scroll` from
  the old offset to the new one, and the tether's `d` track uses those offsets at its ends. On the
  clean branch these are the same `anim/` calls, emitted as SMIL.
- **Manual scroll.** Wheel and thumb drag set `offset` and `manual`, then schedule one redraw per
  animation frame at the current t: cached geometry, render, bind, seek. Every consumer derives
  from `offset` at render: the `.cv-code-scroll` translate; the `.cv-line` rects, placed by
  `placeLineTargets(g, lines, offset)` (today `player_view.ts:545` → `scene.ts:341-348`); tether
  origins at `lineY - offset`; the thumb, from `offset / maxScroll`; and `hoverType`
  (`player_view.ts:366-415`), which adds `offset` to code-row type targets. `.cv-lines` sits
  outside `.cv-scene` (`player_view.ts:179`), so it gets the same stage-level `clipPath`, with an
  id unique per player.
- **Keyboard focus.** A `focusin` on an off-screen `.cv-line` calls `follow(line)` and redraws, so
  focus never lands on a clipped target.
- **Implicit-return targets.** Zones come from the trace's frames: one per function body, at its
  closing-brace line. `build()` creates one extra `.cv-line[data-line=<brace>][data-implicit]` per
  zone after the per-line targets (`scene.ts:331-340`), once, so tab order holds.
  `placeLineTargets` puts each on its zone's reserved row and hides it while the zone has none. The
  pill is per-step markup from `code_panel`. Click and keyboard use the existing `line()` contract
  (`tests/player.test.ts:78`, `160`, `367`).
- **Budget.** A redraw takes ≤ 8 ms p95 at 4× CPU throttling (step 8 acceptance). Otherwise the
  fallback writes the group, line rects, thumb and hover offset directly and redraws tethers when
  scrolling stops.

### 5.5 How each category plugs in

| Category | View | Shared parts used | View-specific code |
|---|---|---|---|
| Expression timeline | `views/default.ts` | code_panel, focus, pane, memory_cells, frames, links, flights, output | none beyond composition |
| Bits | `views/bits.ts` | code_panel, focus, pane, byte_memory, flights | workbench, sign-arc geometry |
| Pointer type punning | `views/punning.ts` | code_panel, focus, pane, byte_memory, links (cross-row), flights | HUD reticle, UB badge, simulation |
| Struct layout | `layout_view.ts` on `shell/host.ts` | host (root, theme, width-guarded resize, disconnect), `strings()` | HTML `RecordView` (`layout_view.ts:52-207`) |
| Function execution | `views/calls.ts` | everything the default view uses, plus CodeViewport, pane stack, stack-style frames | alloc/pass/call/enter/return/resume/leave choreography |

**Why `RecordView` stays HTML, and how that is still one architecture.** `RecordView` is static:
no timeline, no transport, no stage. Its content is a field table and a byte tape that must wrap at
the reader's width, the one case section 2.4 favours CSS for. Its CSS Grid tape
(`player/player.css:404-408`) and `arrangeLabels` (`layout_view.ts:295-317`) do what SVG would
have to imitate. The architecture is one at the boundaries that matter: every category is a view
behind `index.ts` dispatch, mounted on `shell/host.ts`, fed by a validated trace, reading the same
`strings()`. The animated categories also share `stage`, `clock`, `transport`, `anim/` and
`parts/`, which layout does not need. The geometry engines stay apart on purpose (157 divergent
lines, audit "Totals").

Mounting `Layout` on `shell/host.ts`, not the SVG stage, keeps the stage, height budget, palette
reader and `LayoutConfig` out of layout. It shares the ~14 duplicated theme and resize lines and
moves the ru/en padding words (`layout_view.ts:221-222`) into `constants.ts` `strings()`
(`:242-245`). The host's `ResizeObserver` fires only when `root.clientWidth` changes; `Player`
adds its height-budget check (`player_view.ts:254-261`). `Layout`'s observer
(`layout_view.ts:229-232`) runs `arrangeLabels`, which changes `gridRow` and so the root's height;
without the width guard a shared observer could loop (`ResizeObserver loop completed…`).

**What function execution gets for free:** clock, transport, scrub, keyboard focus, theme, resize,
height budget, the code panel, the pane with rewrites, type labels and dimming, boxed cells and
struct frames, pointer arcs, value flights, output, hover, `describe()`, the `host.cvPlayer` test
API and every DOM-contract test. Its own code is the choreography of the new operations plus three
part extensions: code viewport, pane stack, stack-frame style. The prototype needs 4,373 lines.

### 5.6 Trace model: extend `trace_format.ts` and `model.ts`

Extend the existing format. `checkKeys` (`src/core/trace_format.ts:423-437`) rejects keys outside
its allowlist, so the extension is backward-compatible only: old traces validate under the new
validator, new traces fail under an old one, as with `bits` and `punning`. `FORMAT` (`:14`) stays
1. A sketch, finalised in step 7, with operations one-to-one with `fn_proto_scenarios.ts:104-119`:

```ts
interface ExecutionTrace { calls?: true; frames?: TraceFrame[] }  // calls requires frames
interface TraceFrame { id: string; fn: string; line: number }      // one per activation: 'add#1'
interface ScalarVariable / StructVariable { frame?: string }       // absent = main
interface TraceStep { stack?: Suspended[] }                        // callers, outermost first
interface Suspended { frame: string; pane: string; call: Span }    // caller pane, call span
type AllocOperation  = { kind: 'alloc'; frame: string };                         // alloc_params
type PassOperation   = { kind: 'pass'; name: string; value: string; span: Span;  // pass_arg
                         target?: string };                                      // ref or pointer
type CallOperation   = { kind: 'call'; frame: string; span: Span };              // push_pane
type EnterOperation  = { kind: 'enter'; frame: string };                         // enter
type ReturnOperation = { kind: 'return'; frame: string; value?: string; span?: Span;
                         implicit?: true };                       // return_eval, implicit_return
type ResumeOperation = { kind: 'resume'; frame: string; value: string };         // return_sub
type LeaveOperation  = { kind: 'leave'; frame: string };                         // teardown
```

Frame ids are per activation, so recursion gets one frame per call. A cell's key is `name` in
`main` and `name@frame` elsewhere, for example `a@add#1`. `codeName()` strips the suffix before any
span check. `alloc` and `enter` stay separate steps, as are the prototype's iteration-5 entry
steps (`fn_proto_scenarios.ts:333`, `372`).

| Rule | Today | With calls |
|---|---|---|
| Unique names (`checkVariables`, `trace_format.ts:532`) | A name is declared once | Unique on the cell key. The identifier test applies to `name` |
| No overlap (`:548-553`) | All variables are pairwise disjoint | Disjoint among cells of frames live in the same step: on the stack, or allocated and not yet left. Activations may reuse stack addresses |
| Value changes (`checkChanges`, `:1225-1232`) | Only a `write`, or null → `"?"` on an op-less step | Also: `alloc` sets the frame's parameters null → `"?"`; `pass` writes one parameter of the frame being called; `resume` and `leave` set every cell of the frame to null |
| Targets (`:1233-1240`) | Only a `write` | Also `pass` with `target` for a pointer parameter. `resume` and `leave` drop the frame's targets |
| References (`:1246-1251`) | Bound once, never unbound | Bound once per activation, by `pass` with `target`. `resume` and `leave` drop the frame's references |
| Pane (`unchangedPane`, `:1050-1089`) | `read`, `write`, `print` keep the pane; a write's destination must cover the name | `pass` keeps the caller's pane, and its `span` must cover `value`. It has no `destination`, since the parameter is not in the caller's text. `call` moves the caller's pane into `stack`. `resume` restores it with `call` replaced by `value` |
| Dispatch (`validate`, `:1330-1335`, `:1394`) | `bits` and `punning` are exclusive | `calls` and `frames` join the allowlist. `calls` excludes `bits` and `punning`. `viewOf()` maps `calls` to `views/calls.ts` |

`prepare()` (`model.ts:163-263`) turns each frame into a `ModelGroup` whose children are its
locals, and `geometry.ts` lays out those locals with the same `placement()` it uses for structs
(`:474-530`). That function walks `m.tops` and needs an address range, which a call frame does not
have, so frames are stacked as bands and only their contents go through `placement()`.
`departure` and `arrival` (`model.ts:60-76`) get cases for the new operations. That replaces the
prototype's separate `stepDuration` (`fn_proto_renderer.ts:131-163`).

**One cache bust.** `src/core/trace_format.ts` is in `TRACER_SOURCES` (`src/node/revision.ts:29`),
so any edit re-traces every cached lesson in CI. Steps 0-6 touch only `src/player/`, `tests/`,
`package.json`, workflows and bundles, none of them tracer sources, and no flake file (section
5.7). Step 7 lands every #92 change to `trace_format.ts` (types, `validate()`, builder helpers) in
one PR. The tracer's later frame emission (`src/core/tracing.ts`) busts it again, as any tracer
change does.

The prototype's `FnScenario` is not the model. It is written by hand, and the tracer cannot
produce it, while lessons get only traces the tracer emits for their tags (repo `AGENTS.md`). It
bypasses `validate()` and re-declares `SlotState`, `FrameStatus` and `ArgFlight`, duplicating cell
values, groups and transfers ([audit §6](waapi-renderer/audit.md), ~120 LOC). And it forks the
renderer: the existing views cannot read it, and its view cannot read traces. Until the tracer
emits frames, step 7 adds hand-written `ExecutionTrace` fixtures that pass `validate()`
(`tests/fixtures/calls-*.json`).

### 5.7 Site integration and CI wiring

| Concern | Rule |
|---|---|
| `disconnect()` | `player_view.ts:676-684`, called from `index.ts:62-73` on `astro:page-load` (`:111`), also calls `runner?.dispose()`, removes the CodeViewport's wheel, pointer and `focusin` listeners, and cancels a pending redraw frame |
| Unique `<defs>` ids | The code `clipPath` and every hatch `<pattern>` take a per-player id, following `byte_memory.ts:66-87` (`patternSeq`). The prototype's fixed ids (`fn_proto_renderer.ts:1042-1050`) would collide with two players on a page. Step 8 tests two players on one page |
| Hidden containers | `closedAncestor()` (`index.ts:39-40`) defers only closed `<details>`. Players in `[hidden]` or `display: none` containers initialize at once. The runner reads no layout except `getTotalLength()`, which has the TS fallback (section 3.2). CodeViewport measures nothing: its geometry is TS |
| `prefers-reduced-motion` | Unchanged. Steps always animate, by design (`player/README.md:52-53`) |
| Print | The current frame is plain attributes in the DOM. Step 3 adds a Chromium `page.pdf()` smoke test of a paused mid-step frame |
| `package.json` scripts | `test:player` (`:13`) gains `tests/timeline.test.ts` in step 1. `test:tracer` (`:12`) runs `tests/bytes.test.ts` and `tests/punning.test.ts`, whose imports of `byte_memory.ts` move in step 5 |
| Built bundles | `tests/player.test.ts:14-21` loads the built `player/player.js`. Every PR that touches `src/player/` or `src/browser/` rebuilds and commits `player/player.js` and `player/playground.js` (`vite.config.ts` entries) |
| WebKit CI job | A `player-webkit` entry next to the `player` matrix entry in `.github/workflows/tests.yml` and the course's `.github/workflows/course-site.yml`. It runs in the official Playwright 1.62.0 container, matching `package.json`'s pin, not in a dev shell: `flake.nix` and `flake.lock` are hashed into `revision()` (`src/node/revision.ts:37-55`), so a flake change re-traces every lesson. It lands after step 0 in the clean case, and at step 3 on the swap branch, once the suite is green in WebKit |

## 6. Migration plan

Each step is one PR in the `visualizations` submodule that keeps `test:player` and `test:tracer`
green and rebuilds the bundles. Effort is in agent sessions.

| # | Step | Files | Removes | Tests and DOM contract | Effort |
|---|---|---|---|---|---|
| 0 | WebKit probe of today's SMIL build | `tests/player.test.ts:40` (`BROWSER` switch), new `tests/engine_parity.test.ts`; clean case: both workflow files | none | Differential probe below. Clean: WebKit job runs the suite and the probe | 0.5-1 |
| 1 | `anim/` core; `valueBox` on tracks; `seek` drives both engines | `anim/{ease,path,track,timeline,runner}.ts` (new), `scene.ts:645-663`, `player_view.ts:544-547`, `592-595`, `constants.ts` (`STANDARD`, `LINEAR` beside `EASE`), `tests/timeline.test.ts` (new), `tests/player.test.ts:43-48`, `1035`, `package.json` `test:player`, `player/*.js` | `<animateMotion>` and fades in `valueBox` | Timeline unit tests; flight position at t against `getPointAtLength`; `1035` reads `data-path`; `console` error collector | 2-3 |
| 2 | Helpers, dimming and `draw` emit tracks | `svg.ts:61-131`, `scene.ts:175`, `358`, `397`, `645-663`; `bits_view.ts:505`; `punning_view.ts:419`, `476`; `player_view.ts:546`, `551-590`; `tests/player.test.ts:571`, `579`; `player/*.js` | SMIL in `svg.ts`; `finishPaths` | `571`/`579` sample at t = 2.04; new: `draw` paths invisible before `begin` and faded after `fadeAfter` | 1-2 |
| 3 | Remaining inline SMIL; one `flight()`; WebKit job | `scene.ts:236`, `766-769`; `bits_view.ts:430`, `511`; `punning_view.ts:315-316`, `838-879`; `anim/flight.ts`; `constants.ts:60`; `player_view.ts:592-595`; both workflow files; `player/*.js` | Last SMIL; `pauseAnimations`/`setCurrentTime`; `EASE`; three flight copies | Suite and spike items green in Chromium and WebKit; print smoke test | 2-4 |
| 4 | Durations follow the choreography | `model.ts:60-110`, `bits_view.ts:138-147`, `punning_view.ts:185-199`, `views.ts`; new invariant test in `tests/player.test.ts` | Hand-tuned constants 2.1, 2.2, 2.3 | For every step of every fixture and suite trace: animation end ≤ the step's animation time (`stepSeconds` minus `hold`) | 1-2 |
| 5 | `parts/` + `views/`; one `links`; `ViewSizing`; `byte_memory` moves | `parts/*.ts`, `views/{index,default,bits,punning}.ts` from `scene.ts`, `bits_view.ts`, `punning_view.ts`, `views.ts`, `byte_memory.ts`; `tests/bytes.test.ts:14`, `tests/punning.test.ts:12`; `player/*.js`. Clean case also: `anim/track.ts`, `anim/flight.ts` as validated SMIL emitter for the 11 inline sites and `svg.ts` | ~50 copied arrow LOC (the 90 divergent lines become a `links` option), ~12 LOC view config, ~15 LOC scene tails; clean case: three flight copies | Pure refactor: `innerHTML` of every fixture step compared before and after, attribute order ignored. Clean case: emitter unit tests | 2 (+1 clean) |
| 6 | `shell/` split; `Layout` on `shell/host.ts` | `shell/{host,stage,transport,clock,hover}.ts`, `player.ts` from `player_view.ts`; `layout_view.ts`, `index.ts`, `constants.ts` `strings()`; `src/browser/playground.ts:20-21`; `player/*.js` | Theme and resize copies (~14 LOC); layout's ru/en strings | `.cv-player`, `data-cv-theme`, no `.cv-controls` for layout (`tests/player.test.ts:692`) unchanged; playground builds | 1-2 |
| 7 | Trace model for calls | `src/core/trace_format.ts` (one PR), `model.ts`, `geometry.ts`, `views/index.ts` `viewOf`, `tests/fixtures/calls-*.json`, `tests/trace_format.test.ts`, `tests/focus.test.ts` | none | New `validate()` cases per row of section 5.6; existing traces validate unchanged. One CI cache bust | 2-3 |
| 8 | Function execution on the shared layer | `views/calls.ts`, `parts/{code_panel,pane,frames,flights}.ts`, `shell/{stage,hover}.ts`, `tests/player.test.ts`, `player/*.js` | After acceptance: delete the unmerged branch `prototype/function-execution` | Iteration-5 behaviours as the acceptance list; CodeViewport sync and focus; two players on one page; redraw budget | 4-6 |

Totals: 15.5-26 sessions on the swap branch, 11.5-18 in the clean case before any trigger. Step
7 may run beside steps 1-6 once step 0 has landed. Step 8 needs 5, 6 and 7, plus 3 on the swap
branch. Steps 5 and 6 are engine-independent.

**Step 0, the gate.** A `BROWSER` switch in `tests/player.test.ts` picks `webkit.launch()`, else
Chromium from `$CHROMIUM_EXECUTABLE` as today; it runs on a remote worker in the official
Playwright 1.62.0 container. `tests/engine_parity.test.ts` loads the built bundle in both browsers.
For every animated step of the ten `player/fixtures/*.json` traces and the suite's bits and punning
traces, it samples each SMIL element's target at t = 0, `begin - 0.05`, `begin + dur/2` and
`begin + dur + 0.05` (t ≥ 0; times from `getStartTime()` and `getSimpleDuration()`), and compares
`getCTM()`, `getBBox()` and computed opacity. Geometry is computed in TS, so the browsers must
agree. **Broken** means a difference above 0.5 user units or 0.05 opacity on any sample; **clean**
means none. The report of failing steps, elements and times becomes the swap's regression test.

**Why the value flight goes first on the swap branch.** `valueBox` (`scene.ts:645-663`) is 19
lines on the hottest path: every read, write, address, bind and print goes through it (`:664-732`,
`output` at `:902`), and so do clean punning stores (`punning_view.ts:902`). It uses two opacity
tracks on one element, a discrete hide and eased curved motion; every other helper is a subset.
Once it works in both browsers, descriptor, bind, clock, scrubbing, `inspect()` and tests are
proven end to end.

**Step 4 fixes durations instead of freezing them.** The invariant fails today on 19+ fixture
steps: `deref`'s follow fade ends at 2.10 s against an animation time of 0.55 + 0.9 + 0.6 = 2.05 s;
`convert` ends at 1.45 s against 1.20 s; 8-byte punning writes end at 2.80 s against 2.30 s and at
2.96 s against 2.10 s. Durations keep their deliberate reading pauses (`hold`, `model.ts:103-110`),
and the animation part is derived from the `begin` and `dur` values the views place. `opSeconds`
(`model.ts:78-79`) counts the follow fade, `bitStepSeconds` (`bits_view.ts:138-147`) its
conversion timing, and `punningStepSeconds` (`punning_view.ts:185-199`) the last tile's
`begin + T.travel`. The test reads the end from the rendered step: `runner.end` on the swap branch,
otherwise the maximum `getStartTime() + getSimpleDuration()` over SMIL elements. `start()` is not
reordered.

**The prototype** lives only on `prototype/function-execution`: 4,373 lines of TypeScript, a
`fn-proto` entry in that branch's `vite.config.ts`, and a built
`player/function-execution-prototype.{html,js}`. Nothing on `main` changes.

## 7. Engine spike (swap branch only)

Step 1's PR is the spike. A `?engine=smil|runner` URL switch renders the same step both ways and
is removed before merge. What it must prove:

1. **Parity.** For every default-view fixture step with a flight, sample t = max(0, begin − 0.05),
   begin + dur/2 and begin + dur + 0.05. Convert the token's `getBoundingClientRect()` centre to
   user units, `(cx − svgRect.left) × g.width / svgRect.width` and likewise for y, or via
   `getScreenCTM().inverse()`. In Chromium it must be within 0.5 user units of the SMIL render,
   with opacity within 0.01.
2. **Synchronous seek.** After `inspect(i, t)`, the written `transform` and
   `getBoundingClientRect()` reflect t without waiting for a frame, in Chromium and WebKit.
3. **WebKit.** Runner output in WebKit matches Chromium within item 1's tolerance (step 0 harness).
4. **Cost.** On the heaviest fixture step, time `runner.seek` plus forced style at 4× CPU
   throttling (CDP `Emulation.setCPUThrottlingRate`). Budget: p95 ≤ 4 ms per tick. A preliminary
   synthetic probe, not in the supporting reports, measured 1.7 ms p95 on 56 targets / 84 tracks.
5. **Lifetime.** After 500 `render()` calls, a heap snapshot (CDP `HeapProfiler`) holds no
   detached scene subtrees.
6. **Node.** `tests/timeline.test.ts` runs under `node --test` with no DOM shim.

What would falsify the engine choice:

- Cost over budget → keep the descriptors and give `opacity` and `translate`/`scale` lanes to the
  restricted WAAPI escape hatch (section 2.5). `d`, `draw` and motion stay in the evaluator.
- Parity needs SMIL semantics beyond section 3.2, such as additive or accumulate motion, which
  nothing uses today → stop, keep SMIL behind the `anim/` emitter, and re-decide.

## 8. Open risks and UNVERIFIED items

| Item | Status | Affects the decision? | What settles it |
|---|---|---|---|
| Safari SMIL seek failures hit shipped traces | UNVERIFIED (inferred from WPT names) | Yes: the order of work | Step 0 |
| Runner cost per frame | Preliminary 1.7 ms p95, synthetic, not in the reports | Swap branch only | Spike item 4; restricted WAAPI hatch |
| Arc-length motion matches today's flights | Not measured | Yes, visually | Spike item 1 |
| CodeViewport redraw cost | Not measured | Step 8 design only | ≤ 8 ms p95, else the write-through fallback (section 5.4) |
| A nixpkgs WebKit build matching Playwright 1.62.0 | UNVERIFIED | No: CI uses the container | Only if WebKit moves into a flake |
| `offset-path` on SVG outside Chromium (facts §B7); endpoint-inclusive `commitStyles` (§B4) | UNVERIFIED | No: neither is used | Not needed |
| Firefox `setting-the-current-time…` subtest (facts §B5); Safari `<rect>` `width`/`height` as CSS; GC of WAAPI animations on detached targets | UNVERIFIED or not in the facts | Escape hatch only | WebKit and heap probes if the hatch is used |
| Motion's flush; Theatre's callback timing; web-animations-js seek; GSAP sizes; 2015 Blink intent text | UNVERIFIED (facts) | No: all rejected | Not needed |
| The tracer emits frames for #92 | Not started | Schedule of step 8 | Fixtures unblock steps 7-8; tracer work tracked under #92 |

## 9. Alternatives considered and rejected

The WAAPI hybrid and the HTML/CSS layout with an SVG overlay are weighed in sections 2.5 and 2.4.

**SMIL as the end state.** This is the clean-case plan until a trigger fires, so it is adopted as
an interim. It is not the end state: the emit-time validator catches our own malformed strings, not
engine divergence (facts D17.7), an element in error still disappears silently, and timing
semantics stay spread over SMIL's per-element attributes.

**WAAPI as the engine.** Bind the descriptors to `Element.animate()`, `pause()`, set
`currentTime`. Seeking is specified and synchronous (facts D17.1-2). But `d` has no effect in
Safari (facts D17.4), curved motion needs Motion Path (facts D17.5), and overlapping tracks need
begin-sorted creation. The player never lets the engine run, so WAAPI's real advantage,
engine-side playback, goes unused.

**A third-party animation library.** GSAP is ruled out by its licence (section 2.3). Motion
applies JS-driven seeks a frame late (probe, facts D17.10). Theatre.js is dormant, with an AGPL
studio ([README](https://github.com/theatre-js/theatre), facts D17.11). web-animations-js has not
released since 2019 ([releases](https://github.com/web-animations/web-animations-js/releases)).
anime.js, the only credible option, costs 14-18 KB plus v5's overlap churn (facts §C13) to replace
about 280 lines of interpolation; the descriptors, bind pass and flight primitive stay ours.

**Views return DOM nodes.** Rewriting ~3.2k lines of string builders buys handles that one
`querySelectorAll` after `innerHTML` already gives, and it still needs an engine (section 3.1).
