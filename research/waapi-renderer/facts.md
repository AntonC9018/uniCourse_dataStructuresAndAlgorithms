# Browser animation technology: primary-source facts for a seekable trace player

All sources were accessed on 2026-12-03. Each claim links to its source.
"Probe" means a local experiment run on 2026-12-03. The scripts are in
`research/waapi-renderer/probes/`. Browser probes ran in Chromium 156.0.8078.47
through Playwright 1.62.0 (the repo's `nix develop` shell). Node probes used jsdom 31.0.1 and
happy-dom 21.0.4. Firefox and Safari were not probed, so behaviour verified only in Chromium is
marked as such.

## Repo context (checked, not assumed)

- The player tests do not use a DOM shim. `visualizations/tests/player.test.ts` imports
  `chromium` from `playwright` and launches `$CHROMIUM_EXECUTABLE`. No test file imports jsdom,
  happy-dom or linkedom (grep of `visualizations/tests` and `visualizations/src`).
- Seeking is `svg.pauseAnimations(); svg.setCurrentTime(seconds)`
  (`visualizations/src/player/player_view.ts:592-595`).
- SMIL features the views use: absolute-offset `begin="Ns"`, `fill="freeze"`,
  `calcMode="spline"` with `keyTimes`/`keySplines`, `<animateTransform>`, `<set>`, and
  `<animateMotion path=… keyPoints="0;1">` (`src/player/svg.ts`, `bits_view.ts:511`,
  `punning_view.ts:315`). No view uses `begin="indefinite"` or `beginElement()`.

---

## D16. Comparison table

Sizes are min+gzip from my own measurement (method in C11). "Seek" is the call that sets an
absolute time.

| Candidate | Seek API | Deterministic seek | Reverse seek | Weight (min+gz) | License | jsdom testability | Browser-support risk | SVG support |
|---|---|---|---|---|---|---|---|---|
| SMIL | `svg.pauseAnimations()` + `svg.setCurrentTime(s)` | Yes per spec. Applied synchronously in Chromium (probe) | Yes (probe). DOM/event instance times are cleared on reset | 0 (native) | n/a (platform) | **No**: jsdom has no `setCurrentTime`; happy-dom's is a no-op | **Medium**: Safari passes 289/393 WPT `svg/animations` subtests and fails the seek tests | Native for SVG attributes; does not apply to HTML |
| WAAPI native | `a.pause(); a.currentTime = ms` | Yes: the hold time ignores the timeline. Computed style updates synchronously (spec + probe) | Yes (probe) | 0 (native) | n/a | **No**: jsdom has no `animate`; happy-dom has one but applies no styles | **Low**: Chrome 84 / Firefox 75 / Safari 13.1 support the full API, including `commitStyles` and `persist` | CSS properties only: `transform`, `opacity`, `fill`, `cx`/`r`/`x` and so on. `d` has no effect in Safari |
| WAAPI + CSS Motion Path | same, with `offsetDistance` keyframes | Yes (Chromium probe) | Yes (Chromium probe) | 0 | n/a | No | **Medium-low**: `path()` needs Safari 16. `offset-anchor` needs Chrome 116. SVG-element use was verified only in Chromium | Spec applies it to SVG renderable elements. Works on `<rect>` in Chromium 156 |
| Motion 14.14.0 | `animation.time = s` | Yes, but JS-driven values render on the **next frame**. WAAPI-backed values update synchronously (probe) | Yes (probe) | mini 3.3 KB; hybrid `animate` 26.4 KB (docs say 3.2 kb / 22 kb) | MIT | Hybrid works under jsdom with globals (probe). Mini needs `element.animate` | Low | HTML and SVG styles. Hybrid also animates attributes and paths |
| GSAP 3.15.1 | `tl.seek(t)`, `time()`, `totalTime()`, `progress()` | Yes, applied synchronously (probe). Callbacks suppressed by default | Yes (probe). Watch the `from()` `immediateRender` caveat | core 20.2 KB; `gsap` 27.7 KB; `dist/gsap.min.js` 28.4 KB | **GSAP Standard "No Charge" License** (proprietary, owned by Webflow) | Works under jsdom with globals (probe) | Low | `attr:{}` reaches any SVG attribute. MotionPathPlugin adds 9.7 KB |
| anime.js 4.5.0 / 5.0.0 | `.seek(ms)` on animations and timelines | Yes, applied synchronously (probe and source) | Yes (probe). v5 changed how replaced animations seek | `animate`+`createTimeline`: 14.0 KB (v4.5) / 17.7 KB (v5) | MIT | Works under jsdom with globals (probe) | Low | SVG attributes, plus an `svg` module |
| Theatre.js 0.7.2 | `sheet.sequence.position = s` | Values are synchronous through `obj.value` (probe). Timing of DOM writes through `onValuesChange`: UNVERIFIED | Yes (probe) | `@theatre/core` 35.2 KB (with dataverse) | Apache-2.0 core; studio AGPL-3.0-only | Core runs in Node (probe) | **High** maintenance risk: last release 2024-05 | None built in: you write values to the DOM yourself |
| Popmotion 11.0.5 | none (`animate()` returns `{stop}`). Pure `keyframes(...).next(t)` | Yes through the pure generators | Yes through the generators | `animate` 5.6 KB | MIT | DOM-free | **High** maintenance risk: last release 2022-08 | None built in |
| web-animations-js 2.3.2 | WAAPI subset (`currentTime`, `pause`) | UNVERIFIED (the polyfill ticks on rAF) | UNVERIFIED | 15.6 KB | Apache-2.0 | Works in jsdom (probe) | **High**: no release since 2019, no `commitStyles`/`persist` | CSS properties through inline style |

## D17. Decisive facts

1. A paused WAAPI animation's current time is its hold time, whatever the timeline time is.
   Setting `currentTime` while paused sets the hold time
   ([WA1 §4.5.1](https://drafts.csswg.org/web-animations-1/#the-current-time-of-an-animation),
   [§4.5.4](https://drafts.csswg.org/web-animations-1/#setting-the-current-time-of-an-animation)).
   Two animations created 400 ms apart gave identical computed transforms at the same
   `currentTime` (Chromium probe `probe.mjs`).
2. A WAAPI seek is visible in `getComputedStyle` in the same task
   ([WA1 §6.13 Model liveness](https://drafts.csswg.org/web-animations-1/#model-liveness)).
   The Chromium probe confirmed this both before the first frame and after it.
3. Paused animations are never auto-removed. Only *finished* animations are replaceable
   ([WA1 §5.5.2](https://drafts.csswg.org/web-animations-1/#removing-replaced-animations)).
   In the probe, a paused animation seeked past its end stayed `paused` and `active`.
4. WAAPI keyframe effects animate only CSS properties
   ([WA1 §5.3](https://drafts.csswg.org/web-animations-1/#keyframe-effects)). SVG geometry
   properties `cx`, `r` and `x` are CSS in all three engines
   ([BCD `css.properties.cx`](https://github.com/mdn/browser-compat-data/blob/main/css/properties/cx.json)).
   `d` "parses, but has no effect" in Safari
   ([BCD `css.properties.d`](https://github.com/mdn/browser-compat-data/blob/main/css/properties/d.json)).
5. `offset-path: path()` needs Chrome 64, Firefox 72 or Safari 16. `offset-anchor` needs
   Chrome 116 ([BCD offset-path](https://github.com/mdn/browser-compat-data/blob/main/css/properties/offset-path.json)).
   The spec applies it to SVG renderable elements
   ([Motion Path](https://drafts.csswg.org/motion/#offset-path-property),
   [transformable element](https://drafts.csswg.org/css-transforms-1/#transformable-element)).
   It works on an SVG `<rect>` in Chromium 156. Firefox and Safari behaviour on SVG elements:
   UNVERIFIED.
6. SMIL is not deprecated. BCD marks `svg.elements.animate` as `deprecated: false`
   ([BCD](https://github.com/mdn/browser-compat-data/blob/main/svg/elements/animate.json)).
   Chrome suspended its 2015 intent to deprecate in August 2016
   ([www-svg 2016-08-17](https://lists.w3.org/Archives/Public/www-svg/2016Aug/0037.html)).
7. Safari is the SMIL interop risk. It passes 289 of 393 WPT `svg/animations` subtests. Chrome
   passes 362 and Firefox 372 (wpt.fyi stable runs of 2026-12-02,
   [results](https://wpt.fyi/results/svg/animations?label=master&label=stable)). Safari fails
   `pause-and-seek-before-begin.html` and `seeking-events-1…8.html`.
8. jsdom 31.0.1 has neither `Element.animate` nor `SVGSVGElement.setCurrentTime`
   ([package source](https://registry.npmjs.org/jsdom/-/jsdom-31.0.1.tgz);
   [issue #3429](https://github.com/jsdom/jsdom/issues/3429), open since 2022-09-12).
   happy-dom 21.0.4 has `animate()`, but it applies no effect values (probe). Rendering
   tests therefore need a real browser, which the repo already uses.
9. GSAP is not open source. It uses the "Standard 'No Charge'" license from Webflow, effective
   2025-04-30. That license prohibits use in visual no-code animation tools that compete with
   Webflow ([gsap.com/standard-license](https://gsap.com/standard-license)).
10. Motion's `animation.time` setter leaves JS-driven values (such as `x` and the `cx`
    attribute) unapplied until the next animation frame (Chromium probe `motionprobe.mjs`).
    GSAP and anime.js apply a seek synchronously (probe `libprobe.mjs`).
11. Theatre.js is dormant. `@theatre/core` 0.7.2 was published 2024-05-19
    ([npm](https://registry.npmjs.org/@theatre/core)). The README says development moved to a
    private repo ([README](https://github.com/theatre-js/theatre)).
12. The `web-animations-js` polyfill's last release is 2.3.2 (2019-06-25,
    [releases](https://github.com/web-animations/web-animations-js/releases)). Its source has no
    `commitStyles` and no `persist`. It falls back to the native API when one exists
    ([support.md](https://github.com/web-animations/web-animations-js/blob/dev/docs/support.md)).

---

## A. SMIL today

### A1. Support matrix and deprecation history

The data below comes from MDN browser-compat-data 8.1.12, published to npm on 2026-12-03
([tarball](https://registry.npmjs.org/@mdn/browser-compat-data/-/browser-compat-data-8.1.12.tgz),
[repo](https://github.com/mdn/browser-compat-data)). Every entry listed is `deprecated: false`
and `standard_track: true`.

| BCD key | Chrome | Firefox | Safari |
|---|---|---|---|
| `svg.elements.animate` | 2 | 4 | 3.1 |
| `svg.elements.animateTransform` | 2 | 4 | 3 |
| `svg.elements.set` | 2 | 4 | 3 |
| `svg.elements.animateMotion` (and `.rotate`) | 19 | 4 | 6 |
| `svg.elements.mpath` | 19 | 4 | 6 |
| `api.SVGSVGElement.setCurrentTime` / `pauseAnimations` / `getCurrentTime` | 1 | 1.5 | 3 |
| `api.SVGAnimationElement.beginElementAt` | 2 | 4 | 4 |

WPT interop, from wpt.fyi stable runs of 2026-12-02 (run IDs 4859862148972544, 5077831739244544
and 4734480846422016, via the [runs API](https://wpt.fyi/api/runs?label=master&label=stable&max-count=1&product=chrome&product=firefox&product=safari)
and the [search API](https://wpt.fyi/api/search?run_ids=4859862148972544,5077831739244544,4734480846422016&q=svg%2Fanimations)):

| `/svg/animations/` | Chrome 158.0.8127.91 | Firefox 161.0.1 | Safari 27.2 |
|---|---|---|---|
| Subtests passed | 362/393 | 372/393 | 289/393 |

Failing tests that matter for this player
([results page](https://wpt.fyi/results/svg/animations?label=master&label=stable)):

- **Safari only**: `pause-and-seek-before-begin.html` (0/2), `seeking-events-1…6.html`,
  `beginelement-instance-time-1.html`, `animateMotion-calcMode-discrete-keyTimes.html`,
  `animateMotion-path-moveto-only.html` and `additive-color-precision-animation.html`.
- **Chrome and Safari**: `animateMotion-rotate-angle-dynamic.html` (0/6) and
  `animateMotion-{circle,ellipse,line,rect}.html` (motion along basic shapes).
  `animateMotion-path-accumulate-sum.html` passes 15/20.
- **All three engines**: `seek-to-zero-clears-stale-instance-times.html` and
  `seek-repeat-event-condition.html`.
- **Firefox and Safari**: `seeking-events-7/8.html`, `svglength-additive-by-7/8.html` and
  `animate-path-by-animation-{additive,accumulate}-mismatch.tentative.html`.

Chrome's deprecation history:

- **2015**: the W3C SVG WG telcon of 30 April 2015 discussed "blink's intent to deprecate SMIL"
  and linked the blink-dev thread `5o0yiO440LM`. The minutes say "the blink team want to
  deprecate SMIL (as opposed to remove it) … add warnings"
  ([minutes](https://lists.w3.org/Archives/Public/public-svg-wg/2015AprJun/0020.html)). The thread
  itself is at
  [groups.google.com/a/chromium.org/g/blink-dev/c/5o0yiO440LM](https://groups.google.com/a/chromium.org/g/blink-dev/c/5o0yiO440LM).
  Google Groups would not render for a fetch, so its exact text and date are UNVERIFIED.
- **August 2016**: the intent was suspended. A post of 2016-08-17 quotes Google: "it's clear that
  there are use cases serviced by SMIL that just don't have high-fidelity replacements yet. As a
  result, we've decided to suspend our intent to deprecate"
  ([www-svg/2016Aug/0037](https://lists.w3.org/Archives/Public/www-svg/2016Aug/0037.html)).
  Alex Danilo of Google replied to that post the next day
  ([www-svg/2016Aug/0049](https://lists.w3.org/Archives/Public/www-svg/2016Aug/0049.html)).
- **Current status**: Blink still ships its SMIL engine
  (`third_party/blink/renderer/core/svg/animation/`: `svg_smil_element.cc`,
  `smil_time_container.cc` and others,
  [gitiles](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/core/svg/animation/)).
  A chromestatus search for "SMIL" returns no deprecation or removal entry
  ([API query](https://chromestatus.com/api/v0/features?q=SMIL)).
- **Spec home**: SMIL in SVG is specified in *SVG Animations Level 2*, an Editor's Draft dated
  14 September 2025 ([svgwg.org/specs/animations](https://svgwg.org/specs/animations/)).

### A2. `setCurrentTime` semantics, paused timelines, and `begin="indefinite"`

- `pauseAnimations()`, `unpauseAnimations()`, `animationsPaused()`, `getCurrentTime()` and
  `setCurrentTime(float seconds)` are a partial interface on `SVGSVGElement`
  ([SVG Animations §5.8](https://svgwg.org/specs/animations/#InterfaceSVGSVGElement)).
  They do nothing unless called on the outermost `svg` element.
- `setCurrentTime(seconds)`: if the fragment's timeline has begun, the timeline's current time
  "is set to seconds". If not, the value "is recorded … as the time to be seeked to once the
  timeline has begun", and the last such call wins
  ([§5.8](https://svgwg.org/specs/animations/#InterfaceSVGSVGElement)). SVG 1.1 has the same rule
  ([SVG 1.1 §5.11.2](https://www.w3.org/TR/SVG11/struct.html#InterfaceSVGSVGElement)).
- `pauseAnimations()` pauses the fragment's SMIL timeline. It has "no effect on CSS Transitions
  or Animations … or animations created using script"
  ([§5.8](https://svgwg.org/specs/animations/#InterfaceSVGSVGElement)). A SMIL pause therefore
  does not pause WAAPI animations, and the reverse also holds.
- In the Chromium probe (`probe.mjs`), seeking a paused fragment through 1.5 s, 0.5 s, 3 s,
  1.25 s and back to 1.5 s gave exact values. `cx.animVal` and `getBoundingClientRect()`
  updated synchronously in the same task. The values were unchanged after two frames.
- `begin="indefinite"`: "The begin of the animation will be determined by a beginElement()
  method call or a hyperlink"
  ([SVG Animations, begin attribute](https://svgwg.org/specs/animations/#TimingAttributes)).
  `indefinite` "does not yield an instance time in the begin list"
  ([SMIL Animation §3.6.1](https://www.w3.org/TR/2001/REC-smil-animation-20010904/)).
  `beginElement()` and `beginElementAt(offset)` create an instance time at "the current
  presentation time … plus the specified offset"
  ([§5.2](https://svgwg.org/specs/animations/#InterfaceSVGAnimationElement)).
- **Seek hazard**: instance times "added via DOM method calls are removed … when the element is
  reset … all events and DOM methods calls in the past are cleared"
  ([SMIL Animation, Resetting element state](https://www.w3.org/TR/2001/REC-smil-animation-20010904/);
  [SMIL 3.0 Timing](https://www.w3.org/TR/SMIL3/smil-timing.html#Timing-ResettingElementState)).
  A timeline built with `beginElement()` is therefore not reliably seekable backwards, and
  `seek-to-zero-clears-stale-instance-times.html` fails in all three engines (A1). The current
  views use only fixed offset `begin` values, which avoids this hazard.

### A3. Known correctness limits

- **Fill**: `fill="freeze"` holds the last value and `remove` drops it. These are SMIL semantics
  that SVG Animations references (§2.9, [timing attributes](https://svgwg.org/specs/animations/#TimingAttributes)).
- **`keyTimes`**: for linear and spline modes the list must start at 0 and end at 1, and it
  must be non-decreasing. Paced mode ignores it. With an indefinite simple duration, keyTimes
  are ignored. Bad values put the document fragment "in error"
  ([§2.10](https://svgwg.org/specs/animations/#ValueAttributes)).
- **`keySplines`**: there must be one fewer control-point set than keyTimes, each value in
  [0,1]. The attribute is ignored unless `calcMode="spline"`. Errors put the fragment in error
  ([§2.10](https://svgwg.org/specs/animations/#ValueAttributes)). For an element in error, "the
  element or its part that is in error won't be rendered"
  ([SVG 2 §2.4.6](https://svgwg.org/svg2-draft/conform.html#ErrorProcessing)). A malformed
  spline therefore removes the animation silently instead of failing loudly.
- **`animateMotion`**: the path supplies a supplemental transform "applied on top of any
  transformations due to the target element's transform property". `additive` and
  `accumulate` apply between `animateMotion` elements. `rotate` takes
  `<number> | auto | auto-reverse` ([§2.15](https://svgwg.org/specs/animations/#AnimateMotionElement)).
  Interop gaps are in A1: `rotate` angle tests fail in Chrome and Safari, and basic-shape paths
  fail in Chrome and Safari.
- **Additive animation**: covered by §2.11
  ([AdditionAttributes](https://svgwg.org/specs/animations/#AdditionAttributes)). WPT shows
  additive and accumulate failures for `d` paths and SVGLength `by` in Firefox and Safari (A1).
- **Attributes and CSS that SMIL does not animate**: scripts that change an animated attribute
  "modify the base value", and "animations are required to adjust dynamically to the new base
  value". If script modifies the same property in the override style sheet while SMIL animates
  it, "the result is implementation-dependent"
  ([SVG 1.1 §19.3](https://www.w3.org/TR/SVG11/animate.html#DOMAnimationExample)). Attributes that are not animated
  keep their DOM values. SMIL changes only the `animVal`, not `baseVal`; the Chromium probe read
  `cx.animVal`.

---

## B. Web Animations API

### B4. `Element.animate()`, `currentTime` while paused, style sync, `fill` and `commitStyles`

The spec is *Web Animations Level 1*, Editor's Draft of 11 November 2026
([drafts.csswg.org/web-animations-1](https://drafts.csswg.org/web-animations-1/)).

- **Pause** ([§4.5.9](https://drafts.csswg.org/web-animations-1/#pausing-an-animation-section)):
  - If the current time is unresolved and the playback rate is ≥ 0, the seek time is 0.
  - The hold time is set to the seek time (for a monotonic timeline).
  - Any pending play task is cancelled.
  - A pending pause task is scheduled; when it runs, it computes the hold time and makes the
    start time unresolved.
- **Setting `currentTime`**
  ([§4.5.4](https://drafts.csswg.org/web-animations-1/#setting-the-current-time-of-an-animation)):
  - "Silently set the current time": if the hold time is resolved, or the start time is
    unresolved, or there is no active timeline, or the playback rate is 0, then "Set animation's
    hold time to seek time". Otherwise the start time is set to `timeline time − seek time / rate`.
  - With a pending pause task, the seek "synchronously complete[s] the pause operation". It sets
    the hold time, makes the start time unresolved, cancels the pending pause task and resolves
    the ready promise.
- **Current time** ([§4.5.1](https://drafts.csswg.org/web-animations-1/#the-current-time-of-an-animation)):
  "If the animation's hold time is resolved, the current time is the animation's hold time."
- **When style updates**
  ([§6.13 Model liveness](https://drafts.csswg.org/web-animations-1/#model-liveness)):
  - "Changes made to any part of the model cause the entire timing model to be updated and any
    dependent style."
  - "Querying the computed style of a property affected by animation returns the fully
    up-to-date state." The spec's example is `getComputedStyle(elem).opacity` returning "0" right
    after `animate()`.
  - Painting is a separate matter: a user agent "may render a frame with none of the above
    changes applied" if rendering runs in another process. Pixel tests should wait for a frame
    after seeking.
  - Probe: in Chromium the seeked value appears in `getComputedStyle` in the same task, forward
    and backward, including from an inline script before the first frame (`probe.mjs`).
- **Fill** ([§4.6.8](https://drafts.csswg.org/web-animations-1/#fill-behavior)): `none`,
  `forwards`, `backwards` and `both` hold the last or first iteration progress outside the
  active interval. The spec discourages indefinite fills and recommends setting the final style
  or using `commitStyles()`.
- **`commitStyles()`** ([§6.4](https://drafts.csswg.org/web-animations-1/#dom-animation-commitstyles)):
  - It "Writes the current effect values … to their corresponding effect targets' inline style"
    and, unlike most members, triggers a style change event.
  - It throws `NoModificationAllowedError` if a target cannot have a `style` attribute, and
    `InvalidStateError` if a target is not being rendered.
  - It uses endpoint-inclusive timing, so a completed animation commits its end value without a
    forwards fill (changelog entry "Made commitStyles() use endpoint-inclusive timing", spec
    issue 5394). Whether each browser implements the endpoint-inclusive change: UNVERIFIED.
    Chrome passes 34/36 subtests of `commitStyles.html`, Firefox 36/36 and Safari 35/36
    ([wpt.fyi](https://wpt.fyi/results/web-animations/interfaces/Animation/commitStyles.html?label=master&label=stable)).
  - Probe: `commitStyles()` on a paused animation at 250 ms wrote `translateX(23.6587px)` inline,
    and the value survived `cancel()`.
- **Automatic removal**
  ([§5.5.2](https://drafts.csswg.org/web-animations-1/#removing-replaced-animations)):
  - An animation is replaceable only if, among other conditions, "The animation's play state is
    finished".
  - A paused animation (hold time resolved, start time unresolved) is *paused*, not finished
    ([§4.5.17](https://drafts.csswg.org/web-animations-1/#play-states)), so it is never removed.
  - `persist()` sets the replace state to `persisted`
    ([§6.4](https://drafts.csswg.org/web-animations-1/#dom-animation-persist)).
  - Probe: seeking to 5000 ms on a 1000 ms animation left it `paused` and `replaceState: active`.

### B5. Determinism and gotchas

- With an animation paused and then seeked, the effect at time t comes only from the hold time.
  Creation time and timeline time play no part (§4.5.1, §4.5.4 above). In the probe, two
  animations created 400 ms apart, both paused and seeked to 700 ms, gave the identical
  `matrix(1, 0, 0, 1, 93.8245, 0)`.
- Right after `animate()`, the animation has `pending: true`, `playState: "running"` and
  `startTime: null`, because `play()` leaves a pending play task (probe). `pause()` cancels it.
  The next `currentTime` assignment completes the pause synchronously: `pending: false`,
  `playState: "paused"`, `startTime: null` (probe, matching §4.5.4).
- The document timeline is "inactive" until its document's time origin is established
  ([§4.3.1](https://drafts.csswg.org/web-animations-1/#document-timelines)). Seeking a paused
  animation does not need an active timeline: without one, "Set animation's hold time to seek
  time" (§4.5.4). In the probe, `document.timeline.currentTime` was already 56 ms inside an
  inline script.
- `startTime` must stay unresolved, because setting it re-binds the animation to timeline time
  ([§4.5.5](https://drafts.csswg.org/web-animations-1/#setting-the-start-time-of-an-animation)).
  Calling `play()` resumes from the hold time.
- `ready` resolves once the pending task completes
  ([§4.5.7](https://drafts.csswg.org/web-animations-1/#the-current-ready-promise)). A seek
  completes a pending pause synchronously, so there is nothing to await before reading style.
- Firefox fails 1 of 10 subtests of
  `timing-model/animations/setting-the-current-time-of-an-animation.html`. Chrome and Safari
  pass 10/10
  ([wpt.fyi](https://wpt.fyi/results/web-animations/timing-model/animations?label=master&label=stable)).
  Which subtest fails: UNVERIFIED.
- Overall WPT `/web-animations/`: Chrome 4082/4258, Firefox 4070/4226, Safari 4050/4227 subtests
  ([search API](https://wpt.fyi/api/search?run_ids=4859862148972544,5077831739244544,4734480846422016&q=web-animations)).

### B6. Support matrix (BCD 8.1.12)

| Feature (BCD key) | Chrome | Firefox | Safari |
|---|---|---|---|
| `api.Element.animate` | 36 | 48 | 13.1 |
| `api.Animation` (constructor/interface) | 75 | 48 | 13.1 |
| `api.Animation.currentTime` | 75 | 48 | 13.1 |
| `api.Animation.pause` | 75 | 48 | 13.1 |
| `api.Animation.pending` | 76 | 59 | 13.1 |
| `api.Animation.ready` / `finished` | 84 | 63 | 13.1 |
| `api.Animation.commitStyles` | 84 | 75 | 13.1 |
| `api.Animation.persist` / `replaceState` | 84 | 75 | 13.1 |
| `api.Element.getAnimations` | 84 | 75 | 13.1 |
| `api.KeyframeEffect.composite` | 84 | 80 | 16 |
| `css.properties.cx` / `r` (SVG geometry as CSS) | 43 | 69 | 9 |
| `css.properties.x` | 42 | 69 | 9 |
| `css.properties.d` | 52 | 97 | **not supported** ("parses, but has no effect") |
| `css.properties.offset-distance` | 55 | 72 | 16 |

Sources: [BCD repo](https://github.com/mdn/browser-compat-data) `api/Animation.json`,
`api/Element.json`, `css/properties/*.json` (npm 8.1.12). Firefox notes: before Firefox 59,
`playState` returned `"pending"` instead of exposing `pending`.

- **Animating SVG presentation attributes**: WAAPI animates "CSS properties of an element"
  ([§5.3](https://drafts.csswg.org/web-animations-1/#keyframe-effects)). Attributes that are not
  CSS properties, such as `points`, `x1`/`y1` on `<line>`, `viewBox` and `textLength`, cannot be
  WAAPI targets. That follows from §5.3; no browser test was run.
- Probe: `circle.animate([{cx:'0px'},{cx:'100px'}])` seeked to 500 ms gave computed `cx: 50px`
  and moved the bounding box in Chromium 156.

### B7. CSS Motion Path

The spec is *Motion Path Module Level 1*, Editor's Draft of 28 April 2026
([drafts.csswg.org/motion](https://drafts.csswg.org/motion/)).

- `offset-path`, `offset-distance`, `offset-position`, `offset-anchor` and `offset-rotate` all
  apply to "transformable elements". Their animation type is "by computed value", so they can be
  WAAPI keyframes ([propdef tables](https://drafts.csswg.org/motion/#offset-path-property)).
- **Transformable elements** include "all SVG paint server elements, the clipPath element and SVG
  renderable elements" except descendants of text content elements
  ([CSS Transforms 1](https://drafts.csswg.org/css-transforms-1/#transformable-element)).
- "In SVG contexts, all [coord-box] values behave as view-box"
  ([Motion Path](https://drafts.csswg.org/motion/#offset-path-property)).
- **Anchor**: `offset-anchor: auto` uses the point given by `transform-origin`
  ([offset-anchor](https://drafts.csswg.org/motion/#offset-anchor-property)). For SVG elements
  without a CSS layout box, `transform-origin` initially computes to `0 0`
  ([CSS Transforms 1](https://drafts.csswg.org/css-transforms-1/#transform-origin-property)).
  Probe: at 0% an SVG `<rect x=0>` sat at x=0, while an HTML div was centred on the path start
  (x=−5 for a 10 px box).
- **Transform order**: the offset transform comes after `translate`/`rotate`/`scale` and before
  `transform` ([CSS Transforms 2 §6](https://drafts.csswg.org/css-transforms-2/#ctm)). The path
  is therefore laid out in the parent's coordinate space.
- Support (BCD 8.1.12):

  | Feature | Chrome | Firefox | Safari |
  |---|---|---|---|
  | `offset-path` | 55 | 72 | 15.4 |
  | `offset-path: path()` | 64 | 72 | 16 |
  | `offset-distance` | 55 | 72 | 16 |
  | `offset-rotate` | 56 | 72 | 16 |
  | `offset-anchor` | 116 | 72 | 16 |
  | `offset-position` | 116 | 122 | 16 |
  | `offset-path: url()` / basic shapes / `ray()` | 116 | 122 | 17 / 18 / 16 |

- WPT `/css/motion/`: Chrome 4950/4974, Firefox 4945/4974, Safari 4952/4974
  ([search API](https://wpt.fyi/api/search?run_ids=4859862148972544,5077831739244544,4734480846422016&q=css%2Fmotion)).
  No `css/motion` test has "svg" in its path, so SVG-element support is not covered by WPT names.
- Probe: animating `offsetDistance` from 0% to 100% with WAAPI on an SVG `<rect>` moved it 0 → 100
  px at 50% in Chromium 156. Firefox and Safari on SVG elements: UNVERIFIED.
- **Compared with `<animateMotion>`**:
  - Both move an element along a path.
  - `animateMotion` adds a supplemental transform on top of the element's transform
    ([SVG Animations §2.15](https://svgwg.org/specs/animations/#AnimateMotionElement)). Probe:
    with `transform="scale(2)"`, `animateMotion` (`M0 0 L100 0`, end) and `offset-path` (100%)
    both put the rect at x=100. Both translate in the parent's space in Chromium.
  - `animateMotion` has `keyPoints`/`keyTimes` for non-uniform progress. With CSS, multiple
    `offsetDistance` keyframes with offsets play that role. `rotate="auto"` corresponds to
    `offset-rotate: auto`.

### B8. Testability without a browser

- **jsdom 31.0.1** (latest; [npm](https://registry.npmjs.org/jsdom),
  [release](https://github.com/jsdom/jsdom/releases/tag/v31.0.1), 2026-11-13):
  - No `animate`, `getAnimations` or `setCurrentTime` anywhere in `lib/`. `SVGSVGElement-impl.js`
    defines only `createSVGNumber`, `createSVGRect`, `getElementById` and the `*Redraw` stubs
    (package source).
  - [Issue #3429 "Implement Element animate()"](https://github.com/jsdom/jsdom/issues/3429) has
    been open since 2022-09-12.
  - [Issue #3344](https://github.com/jsdom/jsdom/issues/3344) reports that `beginElement()`
    errors (open).
  - The README says layout is "outside the scope of jsdom"
    ([README](https://github.com/jsdom/jsdom#unimplemented-parts-of-the-web-platform)).
    `requestAnimationFrame` exists only with `pretendToBeVisual: true`.
- **happy-dom 21.0.4** ([npm](https://registry.npmjs.org/happy-dom)):
  - `Element.animate()`, `Animation`, `KeyframeEffect` and `DocumentTimeline` were added in
    v20.12.0 on 2026-08-29
    ([release](https://github.com/capricorn86/happy-dom/releases/tag/v20.12.0)).
  - Its `Animation` tracks timing only. Probe: a paused, seeked opacity animation left
    `style.opacity` and computed opacity empty. `commitStyles` is undefined.
  - `SVGSVGElement.setCurrentTime` and `pauseAnimations` are empty methods (package source).
- **The polyfill under jsdom**: loading `web-animations.min.js` 2.3.2 into jsdom gave a working
  `element.animate`, and a paused seek to 250 ms gave computed opacity `0.25` (probe
  `domtest.mjs`).
- **Polyfill status**:
  [web-animations/web-animations-js](https://github.com/web-animations/web-animations-js) is not
  archived on GitHub. The last commit and release are both 2019-06-25 (v2.3.2). The polyfill
  "requires requestAnimationFrame" and "falls back to the native implementation when one is
  available" ([support.md](https://github.com/web-animations/web-animations-js/blob/dev/docs/support.md)).
  The documented feature list is `Element.animate()`, timing input, and playback control (play,
  pause, reverse, currentTime, cancel, onfinish). It has no `commitStyles` or `persist` (grep of
  the published `src/`). It is effectively unmaintained.
- **What projects do instead**:
  - Some stub the API. Headless UI recommends `jsdom-testing-mocks` (`mockAnimationsApi()`). I
    found that through search only
    ([PR #3473](https://github.com/tailwindlabs/headlessui/pull/3473)) and did not open the PR,
    so it is UNVERIFIED.
  - Others use a real browser through Playwright, which this repo already does.

### B9. Runtime and bundle cost

- WAAPI is part of the engine, so it adds 0 bytes. Animations "are executed entirely by the user
  agent, meaning they share the same performance characteristics as animations defined
  declaratively" ([WA1 §1.2](https://drafts.csswg.org/web-animations-1/#relationship-to-other-specifications)).
- Polyfill cost, measured on the published `web-animations-js@2.3.2` files (`gzip -9`):

  | File | Minified | min+gzip |
  |---|---|---|
  | `web-animations.min.js` | 47,799 B | 15,579 B |
  | `web-animations-next-lite.min.js` | 50,580 B | 15,161 B |
  | `web-animations-next.min.js` | 63,538 B | 19,090 B |

---

## C. Library candidates

Versions are the npm `latest` tags, read from the registry on 2026-12-03 (`https://registry.npmjs.org/<pkg>`).

### C10. Licenses

| Library | License | Source |
|---|---|---|
| Motion (`motion`, `framer-motion`) 14.14.0 | MIT ("The MIT License (MIT) Copyright (c) 2024 Motion B.V.") | `LICENSE.md` in [motion-14.14.0.tgz](https://registry.npmjs.org/motion/-/motion-14.14.0.tgz); GitHub reports MIT for [motiondivision/motion](https://github.com/motiondivision/motion) |
| GSAP 3.15.1 | GSAP Standard "No Charge" License, proprietary (not OSI) | npm `license` field: "Standard 'no charge' license: https://gsap.com/standard-license."; GitHub shows no SPDX license for [greensock/GSAP](https://github.com/greensock/GSAP); terms at [gsap.com/standard-license](https://gsap.com/standard-license) |
| anime.js 4.5.0 / 5.0.0 | MIT (Copyright (c) 2025 Julian Garnier) | `LICENSE.md` in both tarballs; [juliangarnier/anime](https://github.com/juliangarnier/anime) |
| Theatre.js `@theatre/core` 0.7.2 | Apache-2.0. `@theatre/studio` 0.7.2 is AGPL-3.0-only | `LICENSE` in [core-0.7.2.tgz](https://registry.npmjs.org/@theatre/core/-/core-0.7.2.tgz); npm `license` fields |
| Popmotion 11.0.5 | MIT (Copyright © 2019 Framer BV) | `LICENSE.md` in [popmotion-11.0.5.tgz](https://registry.npmjs.org/popmotion/-/popmotion-11.0.5.tgz) |
| web-animations-js 2.3.2 | Apache-2.0 | [`COPYING`](https://github.com/web-animations/web-animations-js/blob/dev/COPYING) |

The GSAP licensing change in 2025 is real:

- The GSAP 3.13 blog post says "Thanks to Webflow GSAP is now 100% FREE including ALL of the bonus
  plugins like SplitText, MorphSVG … even for commercial use". It also says the bonus plugins
  are now in the public npm package, and that users should leave the private registry by
  2025-06-01 ([gsap.com/blog/3-13](https://gsap.com/blog/3-13/)). npm published 3.13.0 on
  2025-04-30.
- Under the standard license, effective 2025-04-30 and last modified 2025-05-30, Webflow grants
  use "solely for Permitted Uses".
- "Prohibited Uses" means use "in tools that allow users to build visual animations without code
  that … competes with Webflow's visual animation building capabilities".
- Webflow may terminate the license, and it may amend the terms by posting them
  ([gsap.com/standard-license](https://gsap.com/standard-license)).
- The `LICENSE.md` of the `gsap@4.0.0-beta.5` tarball (2026-11-30) points to the same license.
- A Webflow-side announcement exists at
  [webflow.com/blog/gsap-becomes-free](https://webflow.com/blog/gsap-becomes-free). I found it
  through search and did not open it.

### C11. Bundle size

Method:

- Published files were measured as-is with `wc -c` and `gzip -9 | wc -c`.
- Tree-shaken sizes come from `esbuild 0.25.12 --bundle --minify --format=esm
  --platform=browser` on a one-line entry, then `gzip -9`. The entries are in
  `probes/size-entries/`, and the dependencies were installed from npm on 2026-12-03.
- KB means 1000 bytes.

| Library (version) | Measured: published file | Measured: tree-shaken entry | Official docs claim |
|---|---|---|---|
| Motion 14.14.0 | `dist/motion.js` (minified UMD, everything) 191.6 KB / **64.5 KB gz** | `animate` from `motion`: 72.4 KB / **26.4 KB gz**; `animate` from `motion/mini`: 8.6 KB / **3.3 KB gz**; `import *`: 190.5 KB / 67.0 KB gz | "mini (3.2kb) and hybrid (22kb)" ([motion.dev/docs/animate](https://motion.dev/docs/animate)). The docs do not say which version or compression |
| GSAP 3.15.1 | `dist/gsap.min.js` (core + CSSPlugin) 73.4 KB / **28.4 KB gz**; `dist/MotionPathPlugin.min.js` 22.0 KB / 9.7 KB gz | `gsap/gsap-core`: 52.0 KB / **20.2 KB gz**; `gsap`: 71.1 KB / **27.7 KB gz** | No size found in the [installation docs](https://gsap.com/docs/v3/Installation): UNVERIFIED |
| anime.js 4.5.0 | `dist/bundles/anime.esm.min.js` 118.7 KB / **40.8 KB gz** | `animate`+`createTimeline`: 36.2 KB / **14.0 KB gz**; `waapi` only: 11.0 KB / 4.8 KB gz | Homepage: "Bundle size 49.42 KB … Engine 3.58 KB, Timer +2.75 KB, Animation +7.28 KB, Timeline +2.74 KB, WAAPI +2.23 KB" ([animejs.com](https://animejs.com/)). The homepage does not state the compression or the version |
| anime.js 5.0.0 | `anime.esm.min.js` 130.9 KB / **45.4 KB gz** | `animate`+`createTimeline`: 45.9 KB / **17.7 KB gz** | (same homepage) |
| @theatre/core 0.7.2 | `dist/index.js` (not minified, CJS) 225.0 KB / 50.0 KB gz | `getProject` (with `@theatre/dataverse`): 107.4 KB / **35.2 KB gz** | none found |
| Popmotion 11.0.5 | `dist/popmotion.min.js` 15.6 KB / **6.8 KB gz** | `animate`: 12.4 KB / **5.6 KB gz** | "`animate` is just ~4.5kb" ([README](https://github.com/Popmotion/popmotion)) |
| web-animations-js 2.3.2 | see B9: **15.6 KB gz** | n/a | none |

### C12. Seeking: API, ticker, rendering at t

- **Motion**:
  - "`time`: Gets and sets the current time of the animation" (seconds). Controls include
    `pause()`, `play()` ("If an animation is paused, it will resume from its current time"),
    `speed`, `complete()` and `cancel()`. In the hybrid version, "these controls are a timeline"
    ([motion.dev/docs/animate#controls](https://motion.dev/docs/animate)).
  - Mini animate uses "native browser APIs" ([same page](https://motion.dev/docs/animate)).
  - Probe in Chromium 156: for JS-driven values (`x`, and the SVG `cx` attribute through hybrid),
    setting `time` while paused did **not** update style synchronously. The value showed up after
    the next animation frame (0.3 → `translateX(30px)` only after rAF). WAAPI-backed `opacity`
    updated synchronously.
  - Whether a public synchronous flush exists: UNVERIFIED.
- **GSAP**:
  - `seek(position, suppressEvents=true)` "Jumps to a specific time (or label) without affecting
    whether or not the instance is paused or reversed"
    ([Timeline.seek()](https://gsap.com/docs/v3/GSAP/Timeline/seek())).
  - `totalTime(value)` sets the playhead "just like seek()". Values are clipped to
    [0, totalDuration], and negative values count from the end
    ([totalTime()](https://gsap.com/docs/v3/GSAP/Tween/totalTime())).
  - Playback uses `gsap.ticker`, which "updates the globalTimeline on every requestAnimationFrame
    event" and falls back to `setTimeout`
    ([gsap.ticker](https://gsap.com/docs/v3/GSAP/gsap.ticker)).
  - Probe: on a paused tween and on a paused timeline, `seek()` wrote values synchronously
    (`translate3d(70px…)`, then `attr cx` 70 / 90 / 20 / 100) with no frame needed.
- **anime.js v4/v5**:
  - `animation.seek(time, muteCallbacks)` "Updates the currentTime of the animation and advances it
    to a specific time" ([docs](https://animejs.com/documentation/animation/animation-methods/seek)).
    `timeline.seek(time, muteCallbacks)` is the timeline equivalent
    ([docs](https://animejs.com/documentation/timeline/timeline-methods/seek)).
  - In the 4.5.0 source (`dist/modules/timer/timer.js`), `seek()` calls `tick(...)` immediately,
    which renders synchronously.
  - The engine loop is `requestAnimationFrame` in browsers and `setImmediate` (v4) or
    `setTimeout` (v5) otherwise, and it can be disabled with `engine.useDefaultMainLoop`
    (`dist/modules/engine/engine.js`).
  - v5.0.0 adds an optional time argument to `engine.update(time)`, for rendering on a custom
    loop ([v5.0.0 release](https://github.com/juliangarnier/anime/releases/tag/v5.0.0)).
  - Probe: synchronous writes on `seek()` in v4.5.0 and v5.0.0 (`translateX(70px)` and so on).
- **Theatre.js**:
  - `sheet.sequence.position` is "The current position of the playhead … in seconds" and can be
    set. `object.value` reads current values, and `onValuesChange(cb)` subscribes to them
    ([API docs](https://www.theatrejs.com/docs/latest/api/core)).
  - `sequence.play({ rafDriver })` takes a custom driver ([same](https://www.theatrejs.com/docs/latest/api/core)).
  - Probe: after setting `position`, `obj.value.x` was correct synchronously (0.7 → 84.0 with the
    default bezier).
  - Theatre does not write the DOM itself; you apply values in a callback, and when that callback
    fires is UNVERIFIED.
- **Popmotion**:
  - `animate()` returns `PlaybackControls { stop }`, so it has no seek. It runs on `framesync`
    (published `lib/animations/types.d.ts`, `lib/animations/index.js`).
  - The exported generators (`keyframes`, `spring`, `decay`) return `{ next(t) → {value, done} }`.
    That is a pure function of t, deterministic, and needs no DOM (`lib/index.d.ts`).
- **web-animations-js**: it offers the WAAPI playback-control subset ("play, pause, reverse,
  currentTime, cancel, onfinish") and needs requestAnimationFrame
  ([support.md](https://github.com/web-animations/web-animations-js/blob/dev/docs/support.md)).
  Whether a seek renders synchronously: UNVERIFIED.

### C13. Reverse seeks and absolute jumps

- **GSAP**:
  - By default `seek` suppresses the callbacks between the old and new positions ("Think of it
    like picking the needle up on a record player") ([seek()](https://gsap.com/docs/v3/GSAP/Timeline/seek())).
  - `from()` and `fromTo()` default to `immediateRender: true`. They render their start state at
    creation regardless of delay, and the docs suggest `immediateRender: false` when inserting
    them into timelines ([gsap.from()](https://gsap.com/docs/v3/GSAP/gsap.from())).
  - `.to()` and `.from()` read their dynamic start or end values "at the time that tween renders
    for the first time" ([Common mistakes](https://gsap.com/resources/mistakes/)). Explicit
    `fromTo` keeps scrubbing order-independent.
  - Probe: backward seeks (0.9 → 0.2) were exact.
- **anime.js**: by default a new animation on the same property replaces older ones, and v5
  changed the semantics ([v5.0.0 release notes](https://github.com/juliangarnier/anime/releases/tag/v5.0.0)):
  - In v5 an animation now also replaces same-property animations scheduled after it.
  - In v5, `.seek()` on a replaced animation takes its properties back. Seeking "to a time before
    the newer animation was created" no longer writes the property it lost.
  - In v5, timeline children apply `from` values when added, without `.init()`.
  - In v5, `currentTime` reads whole milliseconds.
  - For scrubbing, keep each property in one timeline instead of in separate `animate()` calls.
  - Probe: backward seeks were exact in 4.5.0 and 5.0.0.
- **Motion**: the docs describe no caveat for backward seeks. Probe: backward seeks were exact
  after a frame (0.6 → 0.1).
- **Theatre.js**: no documented caveat. In the probe, `position` was clamped to the sequence
  length (5 → 1).
- **SMIL**: see A2, where DOM-call and event instance times are cleared on reset.
- **WAAPI**: there is no direction dependence, because the hold time fully determines the
  result (B4/B5).

### C14. DOM, SSR and test story

- **Motion**:
  - Mini needs `Element.animate`. Under jsdom it threw "element.animate is not a function"
    (probe).
  - Hybrid ran under jsdom once every `window` property was copied onto `globalThis` (probe).
    `animation.time = 0.3` wrote `translateX(30px)` and `opacity: 0.3` inline after a 100 ms
    wait.
  - No jsdom guidance in the docs: UNVERIFIED.
- **GSAP**: under jsdom with the same globals, `seek` wrote `translate3d(30px, 0px, 0px)` and
  `cx="40"` (probe). The ticker uses requestAnimationFrame or `setTimeout`
  ([gsap.ticker](https://gsap.com/docs/v3/GSAP/gsap.ticker)). No documented jsdom limitation was
  found: UNVERIFIED.
- **anime.js**:
  - It detects the browser with `typeof window !== 'undefined'` and otherwise ticks with
    `setImmediate`/`setTimeout` (`dist/modules/core/consts.js`, `engine/engine.js`).
  - Under jsdom it first failed with "NodeList is not defined" when only a few globals were
    copied. With the full window copied, `seek` wrote `translateX(30px)` and `cx="40"` (probe).
- **Theatre.js**: `@theatre/core` ran in Node with no DOM. `getProject` and `sequence.position`
  worked (probe); project names must have 3 to 32 characters.
- **Popmotion**: the generators are DOM-free (`next(t)`).
- **Native WAAPI and SMIL**: rendering cannot be tested in jsdom or happy-dom (B8), so a real
  browser (Playwright) is needed.

### C15. Maintenance signals

| Library | Latest version (npm `latest`) | Published | Other signals |
|---|---|---|---|
| motion / framer-motion | 14.14.0 | 2026-11-13 | `canary` 15.0.0-alpha.0 on 2026-12-01; repo pushed 2026-12-03 ([registry](https://registry.npmjs.org/motion), [repo](https://github.com/motiondivision/motion)) |
| gsap | 3.15.1 | 2026-11-04 | `beta` 4.0.0-beta.5 on 2026-11-30; repo last commit 2026-11-04 "3.15.1" ([registry](https://registry.npmjs.org/gsap), [repo](https://github.com/greensock/GSAP)) |
| animejs | 5.0.0 | 2026-12-01 | 4.x line ends at 4.5.0 (2026-06-22); [v5.0.0 release](https://github.com/juliangarnier/anime/releases/tag/v5.0.0) |
| @theatre/core | 0.7.2 | 2024-05-19 | repo last commit 2024-04-11 "Add the 1.0 notice"; README: "We have _temporarily_ moved development to a private repo" ([repo](https://github.com/theatre-js/theatre)) |
| popmotion | 11.0.5 | 2022-08-15 | repo last commit 2022-08-15 "v11.0.5" ([repo](https://github.com/Popmotion/popmotion)) |
| web-animations-js | 2.3.2 | 2019-06-25 | last commit 2019-06-25; repo not archived ([repo](https://github.com/web-animations/web-animations-js)) |
| jsdom (test tool) | 31.0.1 | 2026-11-13 | [releases](https://github.com/jsdom/jsdom/releases) |
| happy-dom (test tool) | 21.0.4 | 2026-10-20 | [registry](https://registry.npmjs.org/happy-dom) |

## Items left UNVERIFIED

- The exact text and date of the 2015 blink-dev intent thread (Google Groups did not render for a
  fetch). The 2015 timing is corroborated by the W3C SVG WG minutes of 30 April 2015.
- Firefox and Safari behaviour of `offset-path` on SVG elements. Run the existing Playwright
  setup with Firefox and WebKit to settle this.
- Per-browser support for endpoint-inclusive `commitStyles()`.
- Which subtest Firefox fails in `setting-the-current-time-of-an-animation.html`.
- Whether Motion offers a public synchronous flush for JS-driven values.
- When Theatre's `onValuesChange` callbacks fire.
- Whether web-animations-js applies a seek synchronously.
- GSAP's own published size figures.
