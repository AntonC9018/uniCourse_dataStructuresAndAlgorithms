# Renderer duplication audit — `visualizations/src/player`

Read-only audit. No repository file was modified, staged or committed.

- Target: the TypeScript SVG animation player at
  `visualizations/src/player/` on `main` (clean worktree).
- Comparison point: the additive prototype branch `prototype/function-execution` at
  `b9bcf6e` (5 commits after merge-base `f2a2955`), which adds
  `fn_proto_renderer.ts` (1886), `fn_proto_scenarios.ts` (1819) and
  `function_execution_prototype.ts` (668) and modifies no existing file.
- Method: every `.ts` file under `src/player/` was read. `scene.ts` (970) was read in two
  slices (1–500, 500–970) and `geometry.ts` (1163) in three (1–400, 401–800, 801–1163); both
  were covered end to end. `tests/player.test.ts` was read in two slices (1–800, 801–1564);
  `tests/focus.test.ts` in full. Prototype files were extracted with
  `git show b9bcf6e:src/player/<file>`. Every line number below was checked against the file.

Verdict vocabulary used in each table:

| Verdict | Meaning |
| --- | --- |
| `shared` | One implementation, imported by more than one view/module. |
| `duplicated` | Two implementations of the same concept with near-identical logic. |
| `divergent` | Two implementations of the same concept whose logic has deliberately drifted. |
| `single-use` | One implementation with exactly one consumer; not reused elsewhere. |

---

## Corpus census

`wc -l` on `main`:

| File | LOC | Role |
| --- | ---: | --- |
| `constants.ts` | 249 | Palette, timing constants `T`, `EASE`, strings, icons, `themeName()`. |
| `svg.ts` | 131 | SVG primitives and SMIL helpers (`show`, `hide`, `fade`, `pulse`, `settle`, `glide`, `scaleAbout`, `animateAttr`, `animated`, `markBox`). |
| `model.ts` | 507 | `prepare`, `stepSeconds`, `stepFocus`, `paneVariables`, walk timing. |
| `storage_path.ts` | 55 | Chain walk (`chainOf`, `memoryWalk`, `paneLevels`, `walkWindows`). |
| `geometry.ts` | 1163 | The single layout engine: placement, wrapping, scale, squeeze, links, labels. |
| `code_layout.ts` | 90 | Source-line wrapping and row placement; imported only by `geometry.ts`. |
| `scene.ts` | 970 | Default scene: code, tether, arrows, memory, pane, output, transfers, `describe`. |
| `byte_memory.ts` | 612 | Shared flush byte-strip renderer for `bits_view` and `punning_view`. |
| `bits_view.ts` | 564 | Bits workbench, sign-copy arcs, `BITS_VIEW`. |
| `punning_view.ts` | 948 | Punning HUD, cross-row arrows, byte-tile flights, `PUNNING_VIEW`. |
| `views.ts` | 39 | `TraceView` interface, `DEFAULT_VIEW`, `viewOf`. |
| `player_view.ts` | 771 | `Player`: DOM shell, transport, resize, theme, `computeLayout`, `render`, `seek`. |
| `layout_view.ts` | 330 | Separate `Layout` visualization for struct layout traces (own `RecordView`). |
| `index.ts` | 131 | Host scanning, `Layout` vs `Player` dispatch, theme observer, `configure`. |
| **Player total** | **6560** | |
| `tests/player.test.ts` | 1564 | 36 browser tests, 188 assertions (DOM contract). |
| `tests/focus.test.ts` | 312 | 23 model tests, 65 assertions (no DOM). |
| **Grand total** | **8436** | |

---

## 1. Code panel

### Implementations

| Implementation | File:lines | What it draws | Verdict |
| --- | --- | --- | --- |
| `code(c, oldLine)` | `scene.ts:250-315` | Gutter line numbers, wrapped rows from `g.codeRows`, keyword/variable/field colouring, the active-line stripe, and the tether source. | `shared` |
| `lineTargets()` + `placeLineTargets()` | `scene.ts:331-348` | Clickable/focusable `cv-line[data-line]` rects, positioned over the code rows. | `shared` |
| `codeLayout` / `columnsForCode` / `budgetForColumns` / `placeCodeRows` | `code_layout.ts:63-90` (wrapping at 15-58) | Splits source lines into wrapped rows and assigns per-row Y positions; feeds `Geometry.codeRows`. | `shared` |
| `renderCodePanel(...)` | prototype `fn_proto_renderer.ts:364-670` | Re-implements the panel from scratch and adds a clip path, scrollbar thumb, wheel/drag scrolling, auto-scroll to the active line, paused-caller lines, call-jump arcs and implicit-return pills. | `duplicated` |

`scene.ts` `code()` is called by `scene()` (`scene.ts:940-954`), `bitsScene()`
(`bits_view.ts:524-540`) and `punningScene()` (`punning_view.ts:895-919`). The three views share
one code panel. `code_layout.ts` has exactly one importer, `geometry.ts:3`, so it is a shared
helper behind a single call site, not a competing implementation.

### Duplicated / divergent LOC

- `fn_proto_renderer.ts:364-670` (307 lines) duplicates the concept of `scene.ts:250-315`
  (66 lines) + `code_layout.ts:63-90` (28 lines). The prototype's extra 213 lines are the
  scrolling feature, not a second copy of the existing logic.
- No duplication inside the shipped player. The only shipped code-panel implementation is
  `scene.ts:250-315`.

---

## 2. Execution pane

### Implementations

| Implementation | File:lines | What it draws | Verdict |
| --- | --- | --- | --- |
| `paneText` | `scene.ts:113-138` | Colours a pane's characters by keyword / variable / field / type. | `shared` |
| `exprBackground` | `scene.ts:139-161` | Background slab behind a rewritten expression, with its own transition. | `shared` |
| `settledPane` | `scene.ts:162-165` | Static pane text + expression background for a step. | `shared` |
| `paneTypes` + `typeLabel` + `typeColour` | `scene.ts:185-249` | Type labels above the pane's parts, fading old labels into new ones. | `shared` |
| `pane()` | `scene.ts:733-750` | Pane frame, type labels, and the copying/`dim` wrapper. | `shared` |
| `paneBody()` | `scene.ts:751-901` | The animated body: old pane fades, tokens slide, box grows to the walk's end, compound assignments open into `a = 5 + b`. | `shared` |
| `punningScene` pane call | `punning_view.ts:897` | Calls `pane(...)` and only wraps the result in `colorPoisonHexInSvg`. | `shared` |
| `bitsScene` pane call | `bits_view.ts:535` | Calls `pane(...)` directly. | `shared` |
| Suspended + active panes | prototype `fn_proto_renderer.ts:1470-1788` | Re-implements pane text, expression rewrite, call-stack pane shrinking and the active pane. | `duplicated` |
| `RecordView` | `layout_view.ts:52-208` | Struct field rows — a different visualization, not an execution pane. | `single-use` |

All three shipped views draw the pane through the same `pane()` / `paneBody()` pair. The
`dim` wrapper (`scene.ts:170-180`) is likewise shared: `bits_view.ts` uses it only through
`pane()` and `arrows()`, and `punning_view.ts:31` imports `dim` explicitly and uses it at
lines 428 and 477.

### Duplicated / divergent LOC

- `fn_proto_renderer.ts:1470-1788` (319 lines) duplicates `scene.ts:113-249` +
  `scene.ts:733-901` (306 lines). The prototype re-derives token colouring (`colorForToken`,
  169-199), pane text (`renderPaneText`, 224-249) and the expression background
  (`exprBg`, 250-257) instead of importing them.
- `fn_proto_renderer.ts:224-249` (`renderPaneText`) is a near-copy of `scene.ts:113-138`.
- No duplication inside the shipped player: one pane implementation, three consumers.

---

## 3. Memory cells and values

### Implementations

| Implementation | File:lines | What it draws | Verdict |
| --- | --- | --- | --- |
| `memory()` | `scene.ts:448-588` | Boxed memory cells for the default view: values, types, tags, addresses, array elements, padding gaps, writes. | `single-use` |
| `chainHighlight()` | `scene.ts:589-609` | Outlines each level of a walk (`a`, then `a.f`, then `a.f[0]`) in sequence. | `single-use` |
| `walkBoxes()` | `scene.ts:610-629` | Growing outline box that follows a walk. | `single-use` |
| `operatorMark()` | `scene.ts:630-644` | Lit operator between operands. | `single-use` |
| `valueBox()` | `scene.ts:645-663` | The floating value that travels from memory into the pane. | `single-use` |
| `transfers()` | `scene.ts:664-732` | Value flights: memory→pane, pane→memory, operand→operator. | `shared` |
| `tags()` / `gaps()` / `outline()` | `scene.ts:404-447` | Reference tags, alignment gaps, struct/cell outlines. | `single-use` |
| `renderByteMemory()` | `byte_memory.ts:331-612` | Flush byte strip: hex per byte, bit headers, padding hatch, UB hatch, endian swap, read/write pulses, address segments. | `shared` |
| `byteCellMetrics`, `hatchDefs`, `flushAddrPos`, `flushAddressSegments`, `scaledAt`, `poisonText`, `colorPoisonHexInSvg`, `transientRead/WriteHighlight` | `byte_memory.ts:40-330` | Byte-strip primitives and overlays. | `shared` |
| `memory(c, padId)` | `bits_view.ts:164-191` | Adapts the model's before/after values into `ByteVariableState` and calls `renderByteMemory`. | `single-use` |
| Byte-tile strip and flights | `punning_view.ts:740-895` | Pane byte strip plus bidirectional byte tiles flying to/from memory, with poisoned/OOB variants. | `divergent` |
| Memory cells | prototype `fn_proto_renderer.ts:1236-1405` | Re-implements cell rects, hex, hatch, address and write highlights. | `duplicated` |
| Value flights | prototype `fn_proto_renderer.ts:1789-1886` | Re-implements the value flight with the original `T.prepare` / `T.writeHold` / `T.travel` cadence. | `duplicated` |

`renderByteMemory` is the one deliberately shared memory abstraction. Its header comment states
the mandate, and both flush views call it (`bits_view.ts:167`, `punning_view.ts:530`). The
default view does **not** use it: `scene.ts` `memory()` draws boxed cells with a different
grammar (struct frames, tags, per-cell outlines).

### Duplicated / divergent LOC

- `scene.ts:448-588` (141) vs `byte_memory.ts:331-612` (282): two memory renderers.
  Roughly 120 lines genuinely overlap (cell rect, hex/value text, hatch fill, address label,
  read/write highlight); the rest is divergent by design (boxed vs flush).
- `punning_view.ts:740-895` (156) vs `scene.ts:645-732` (88) + `bits_view.ts:479-517` (39):
  three value-flight implementations. About 30 lines duplicate the motion grammar
  (`<animateMotion … keyPoints="0;1" EASE fill="freeze"/>`, begin/dur, `data-grow` head fade);
  the remaining ~130 lines diverge (single value vs sign-bit arcs vs byte tiles).
- `bits_view.ts:479-517` re-derives the same "arc + travelling token + fade" pattern as
  `scene.ts:645-663`; ~20 lines duplicated.
- `layout_view.ts:52-208` draws its own byte tape with padding hatch, parallel to
  `byte_memory.ts` hatch/cell logic; ~60 lines divergent.

---

## 4. Geometry

### Implementations

| Implementation | File:lines | What it does | Verdict |
| --- | --- | --- | --- |
| `geometry()` | `geometry.ts:610-635` | Entry point: measures, tries side-by-side vs stacked, applies squeeze. | `shared` |
| `wrapped()` | `geometry.ts:640-663` | Wraps flush byte strips onto balanced rows. | `shared` |
| `arrange()` | `geometry.ts:665-1163` | The layout core: column split, code rows, memory placement, tags, type rows, links, pane, output, scale, flush rows. | `shared` |
| `placement()` | `geometry.ts:474-530` | Places leaves/groups of one memory column. | `shared` |
| `links()` | `geometry.ts:358-420` | Computes pointer links and their head positions. | `shared` |
| `paneLabels()` + `paneLabelExtent()` | `geometry.ts:245-304` | Measures and places pane type labels. | `shared` |
| `typeRows()` / `tagRows()` / `typeTargets()` | `geometry.ts:305-335`, `433-470`, `531-559` | Type label rows, tag rows, type hit targets. | `shared` |
| `drawnScale()` / `targetCodePx()` | `geometry.ts:587-609` | Scale selection, including the code-pixel floor. | `shared` |
| Layout helpers | prototype `fn_proto_renderer.ts:673-1055` | `measureFrameSlots`, cell widths, frame/slot placement, depth layout, slivers. | `duplicated` |
| `RecordView` | `layout_view.ts:52-208` | Struct-tape geometry: field rows, ticks, gaps, label rows. | `divergent` |

`geometry.ts` is the only layout engine for `DEFAULT_VIEW`, `BITS_VIEW` and `PUNNING_VIEW`.
Views customise it only through `TraceView.geometry()` returning `GeometryOptions`
(`views.ts:11-13`), not by re-implementing placement.

### Duplicated / divergent LOC

- `fn_proto_renderer.ts:673-1055` (383) re-implements placement and measurement that
  `geometry.ts:474-1163` (690) already provides. The prototype's `measureFrameSlots`
  (722-764) is a parallel of `geometry.ts:474-530`; its cell/frame placement loop
  (~900-1235) parallels `geometry.ts:665-1163`.
- `layout_view.ts:52-208` (157) is a separate, intentionally divergent geometry for the
  struct tape; it shares constants but no code with `geometry.ts`.
- No duplicate layout engine inside the shipped player.

---

## 5. Viewport sizing, themes, transport controls, resize

### Implementations

| Implementation | File:lines | What it does | Verdict |
| --- | --- | --- | --- |
| `DEFAULT_MAX_VIEWPORT_HEIGHT_FRACTION` | `player_view.ts:32` | `0.76`; the only definition in the player. | `single-use` |
| `readHostLayoutConfig()` / `globalLayoutConfig()` | `player_view.ts:51-86` | Reads `data-cv-*` host attributes and `window.CourseVisualizationConfig`. | `single-use` |
| `stageHeightBudget()` | `player_view.ts:286-306` | Converts viewport height × fraction minus controls into a stage budget; narrow portrait uses `0.80`. | `single-use` |
| `computeLayout()` | `player_view.ts:440-503` | Re-runs `geometry()` and decides stacked vs side-by-side; also computes `maxWidth`. | `single-use` |
| `render()` viewport cap | `player_view.ts:538-543` | Sets `svg.style.maxWidth` from `effectiveMaxScale` and the stage height budget. | `single-use` |
| ResizeObserver + window resize | `player_view.ts:254-275` | Re-renders when width or height budget changes; observes `root` and `window`. | `single-use` |
| `theme()` | `player_view.ts:417-433` | Sets `dataset.cvTheme`, reads `--cv-*` CSS variables into `Palette`. | `single-use` |
| `build()` transport | `player_view.ts:156-270` | Buttons, speed `<select>`, scrub `<input type=range>`, count, status, type box, endian switch. | `single-use` |
| `tick()` | `player_view.ts:686-708` | Playback clock, rate, instant hold. | `single-use` |
| `finishPaths()` / `seek()` | `player_view.ts:551-595` | Builds `stroke-dashoffset` SMIL animations; `pauseAnimations` + `setCurrentTime`. | `single-use` |
| `Layout` resize + theme | `layout_view.ts:229-232`, `319-322` | Its own `ResizeObserver` and `dataset.cvTheme = themeName()`. | `divergent` |
| Transport + viewport cap | prototype `function_execution_prototype.ts:81-340` | Re-implements the whole shell, including `applyViewportHeightCap()` (278-291) with `DEFAULT_MAX_VIEWPORT_HEIGHT_FRACTION` and `MAX_SCALE = 0.6`. | `duplicated` |

`DEFAULT_MAX_VIEWPORT_HEIGHT_FRACTION` is defined once (`player_view.ts:32`), used at
`player_view.ts:297`, and only documented again in `geometry.ts:103`
(`LayoutConfig.maxViewportHeightFraction`, "default 0.76"). It is not redefined in the shipped
player. The prototype re-hardcodes the same 0.76 cap and 0.6 max scale in its own driver.

### Duplicated / divergent LOC

- Theme: `player_view.ts:417-433` (17) vs `layout_view.ts:319-322` (4). The shared part is
  `dataset.cvTheme = themeName()` plus a re-layout; ~8 lines duplicated, ~9 divergent.
- Resize: `player_view.ts:254-275` (22) vs `layout_view.ts:229-232` (4). ~6 lines duplicated
  (guard, construct, observe, disconnect), the rest divergent.
- Transport: `player_view.ts:156-270` (115) vs
  `function_execution_prototype.ts:81-340` (~260). The prototype re-implements the same
  `cv-player` / `cv-view` / `cv-controls` / `cv-transport` / `cv-scrub` shell, ~115 lines
  duplicated.
- Viewport cap: `player_view.ts:286-306` (21) vs prototype `278-291` (14), ~14 duplicated.

---

## 6. View dispatch and trace model

### Implementations

| Implementation | File:lines | What it does | Verdict |
| --- | --- | --- | --- |
| `TraceView` interface | `views.ts:9-28` | The contract: `geometry`, `minSqueeze`, `stackBelow`, `maxScale`, `stackedMaxScale`, `minBytePx`, `byteOrder`, `resolveContext`, `scene`, `stepSeconds`. | `shared` |
| `DEFAULT_VIEW` | `views.ts:30-36` | Default view: `scene`, `stepSeconds`, `STACK_BELOW`, `MAX_SCALE`. | `shared` |
| `viewOf()` | `views.ts:38-39` | `punning` → `PUNNING_VIEW`, `bits` → `BITS_VIEW`, else `DEFAULT_VIEW`. | `shared` |
| `initialize()` dispatch | `index.ts:42-60` | `trace.kind === 'layout' ? new Layout(...) : new Player(...)`. | `shared` |
| `Player.render()` dispatch | `player_view.ts:505-549` | Builds `SceneContext`, applies `resolveContext`, calls `this.view.scene(ctx)`. | `shared` |
| `prepare()` + model | `model.ts:163-263` | Trace → `PreparedModel`: steps, cells, groups, walks, focus. | `shared` |
| `stepSeconds()` | `model.ts:103-110` | Default per-step duration: `hold + animationSeconds`. | `shared` |
| `stepFocus()` / `litAt()` / `reached()` | `model.ts:436-506` | What a step lights and dims. | `shared` |
| Chain walk | `storage_path.ts:3-55` | `chainOf`, `chainDelay`, `memoryWalk`, `paneLevels`, `walkWindows`. | `shared` |
| `BITS_VIEW` | `bits_view.ts:542-564` | Geometry options, scale caps, `scene`, `stepSeconds`. | `single-use` |
| `bitStepSeconds()` | `bits_view.ts:138-151` | Overrides duration for conversions / sign copies. | `divergent` |
| `PUNNING_VIEW` | `punning_view.ts:921-948` | Geometry options, scale caps, `resolveContext`, `scene`, `stepSeconds`. | `single-use` |
| `punningStepSeconds()` | `punning_view.ts:185-204` | Overrides duration for pun writes/reads, poison reads, byte-tile stores. | `divergent` |
| Prototype model + dispatch | `fn_proto_scenarios.ts:1-1819`, `function_execution_prototype.ts:1-668` | Its own `FnScenario` / `FnStep` model, `SCENARIOS`, and driver; no `TraceView`, no `PreparedModel`. | `duplicated` |

The dispatch layer is genuinely shared: one interface, one `viewOf`, one render call site.
Divergence appears only in the per-view duration overrides, which all fall back to
`stepSeconds` (`bits_view.ts:150`, `punning_view.ts:203`).

### Duplicated / divergent LOC

- `bitStepSeconds` (`bits_view.ts:138-151`, 14) and `punningStepSeconds`
  (`punning_view.ts:185-204`, 20) duplicate the shape "special-case an op kind, else
  `stepSeconds`". ~15 lines duplicated, ~19 divergent.
- `BITS_VIEW` (`bits_view.ts:542-564`, 23) and `PUNNING_VIEW`
  (`punning_view.ts:921-948`, 28) repeat the same option keys (`stackBelow`, `maxScale`,
  `stackedMaxScale`, `minBytePx`, `byteOrder`, `scene`, `stepSeconds`); ~12 lines duplicated.
- The prototype's model (`fn_proto_scenarios.ts`, 1819) is data, but it re-declares concepts
  that `model.ts` / `trace_format.ts` already define (`SlotState` vs cell state, `FrameStatus`
  vs group, `ArgFlight` vs transfers); ~120 lines of parallel type/model logic.
- `function_execution_prototype.ts:1-668` is a second `Player`; ~668 lines duplicated at the
  driver level.

---

## SMIL surface

Counts are textual occurrences in `src/player/*.ts` on `main`.

| SMIL construct | Occurrences | Call sites |
| --- | ---: | --- |
| `<animate>` (static markup) | 3 | `scene.ts:175` (dim fade), `svg.ts:68` (`fade`), `svg.ts:78` (`animateAttr`) |
| `<animate>` (built in JS) | 2 | `player_view.ts:562-588` `finishPaths()` adds `stroke-dashoffset` + opacity animations via `createElementNS` |
| `<animateMotion>` | 7 | `scene.ts:236` (type label swap), `scene.ts:660` (value flight), `scene.ts:766` (pane token slide), `bits_view.ts:511` (sign-bit copy), `punning_view.ts:842`, `862`, `879` (byte tiles) |
| `<animateTransform>` | 7 | `svg.ts:90` (`pulse`), `svg.ts:107`, `114` (`glide`), `129` (`scaleAbout`), `scene.ts:768` (pane grow), `bits_view.ts:430` (byte drop-in), `punning_view.ts:315` (reticle pulse) |
| `pauseAnimations` / `setCurrentTime` | 1 / 1 | `player_view.ts:593-594` (`seek`) |
| `EASE` constant | 17 | `constants.ts:60`; used in `scene.ts` (4), `bits_view.ts` (2), `punning_view.ts` (4), `svg.ts` (6), plus 1 definition |
| `keySplines` (hand-written) | 5 | `constants.ts:60` (`EASE`), `player_view.ts:576`, `punning_view.ts:316`, `scene.ts:767`, `svg.ts:91` |
| `fill="freeze"` | 19 | Every animation above except the `svg.ts` `pulse`/`glide`/`scaleAbout` helpers, which are transient |
| `begin=` | 18 | All timed animations |
| `data-grow` | 4 | `scene.ts:358`, `scene.ts:660`, `bits_view.ts:505`, `punning_view.ts:419`, read by `finishPaths` |
| `data-follow` | 3 | `scene.ts` deref follow path, read by `finishPaths` |

SMIL is centralised in `svg.ts:61-131` for opacity/transform effects, but motion paths are
hand-built at each scene. The same easing string is re-spelled by hand in three places
(`player_view.ts:576`, `punning_view.ts:316`, `scene.ts:767`) instead of using `EASE`.

Prototype comparison: `fn_proto_renderer.ts` imports the `svg.ts` helpers (so the primitives are
reused) but calls `animateAttr` 37 times vs 8 in `scene.ts`, writes `animateMotion` twice and
`animateTransform` nine times directly, and repeats `EASE` 19 times. Its driver re-implements
`pauseAnimations` / `setCurrentTime` at `function_execution_prototype.ts:592-594`.

---

## DOM contract

`tests/player.test.ts` is the only DOM test file: 36 tests, 188 assertions. `tests/focus.test.ts`
has 23 tests and 65 assertions but imports only `model.ts`, `storage_path.ts` and `constants.ts`
— it never touches the DOM.

### Assertions per selector family

| Selector family | Occurrences | Emitted by | What a change would break |
| --- | ---: | --- | --- |
| `.course-visualization` (host) | 39 | site markup, `index.ts:69` scan | Host lookup and `initialize()` scanning; every test locates this element. |
| `.cv-player` | 35 | `player_view.ts:159`, `layout_view.ts` | Root element, `dataset.cvTheme`, `[data-action]` buttons, bounding-rect sizing tests. |
| `.cv-line[data-line="N"]` | 3 | `scene.ts` | Keyboard focus and click-to-line tests (`player.test.ts:78`, `160`, `367`). |
| `.cv-stage` | 1 | `player_view.ts:178` | `textContent` used to assert output glyphs (`:228`). |
| `.cv-controls` | 1 | `player_view.ts:181` | Layout traces must have no controls (`:692`). |
| `.cv-transport` | 1 | `player_view.ts:181` | Child button widths in the desktop sizing test (`:1413`). |
| `.cv-speed option[value=instant]` | 3 | `player_view.ts:186-194` | Speed option text/`aria-label` (`:108`, `134`, `136`). |
| `.cv-status` | 5 | `player_view.ts:197` | Description text for each step (`:272`, `424`, `843`, `971`, `985`). |
| `.cv-pane`, `.cv-pane rect`, `.cv-pane-type` | 6 / 5 / 1 | `scene.ts:733-901` | Pane box geometry, type labels, non-overlap checks (`:449-466`, `1146-1176`). |
| `.cv-bit-byte` | 6 | `bits_view.ts:297-312` | `data-bits` strings, byte count and squeeze tests (`:490`, `525`, `547`, `1143`, `1169`, `1489`). |
| `.cv-byte-hex[data-name=…]` | 4 | `byte_memory.ts:518` | Hex text and `animateTransform[type="scale"]` pulse (`:482`, `568`, `571`, `579`). |
| `.cv-byte-padding` | 2 | `byte_memory.ts:372` | Hatch count (`:569`) and static-layout padding (`:684`). |
| `.cv-byte`, `.cv-byte-slot`, `.cv-byte-elem`, `.cv-byte.cv-linked` | 12 / 2 / 1 / 2 | `layout_view.ts` only | Layout tape bytes, lazy init, linked hover (`:634-665`, `727-750`, `1104`). |
| `.cv-bits-workbench rect[rx=…]` | 3 | `bits_view.ts:327-330` | Card centering and fit (`:1109-1218`). |
| `.cv-endian` | 1 | `player_view.ts` | Must be absent for non-bits traces (`:596`). |
| `.cv-ub-badge`, `.cv-pun-reticle[data-ptr=…]` | 3 / 2 | `punning_view.ts:205-329` | UB badge count and reticle pointer binding (`:911-912`, `1261-1278`). |
| `.cv-layout*` (`-record`, `-row`, `-fact`, `-label`, `-tick`, `-padding`, `-target`) | 22 + 3 + 2 + 3 + 2 + 2 + 3 | `layout_view.ts:52-208` | Struct layout text, ticks, hover targets, pressed toggles (`:644-810`, `1082-1105`). |
| `.cv-linked` | 4 | `layout_view.ts` | Field↔byte linking on hover (`:634`, `664`). |
| SVG primitives (`text`, `tspan`, `transform`, `x`, `y`, `width`, `height`, `d`, `path[d=`, `animateMotion`, `font-size`) | ~40 | all views | Geometry assertions that read coordinates directly. |

### Non-selector contract

The tests also depend on the JS API exposed on the host:

- `host.cvPlayer` (49 references): `svg` (8), `settle` (4), `end` (3), `inspect` (2), `g` (2),
  `index` (1). Breaking `index.ts:50` (`host.cvPlayer = player`) breaks most tests.
- `player.dataset.cvTheme` (3): the `data-cv-theme` attribute set in `player_view.ts:418` and
  `layout_view.ts:320`.
- `player.index`, `player.animated`, `player.running`, `player.walkSeconds()`, `player.byteOrder()`
  (via `:104-119`, `:863`).
- `player.g.codeRows[0].length` (`:345`): the `Geometry.codeRows` shape.

### Markup changes that break tests

1. Renaming or removing `cv-player` / `course-visualization` — 74 combined lookups.
2. Removing `data-line` from code rows or making them non-focusable — 3 focus tests.
3. Renaming `cv-bit-byte` or dropping `data-bits` — 6 byte-order/squeeze tests.
4. Renaming `cv-byte-hex`, `data-name`, or removing the scale `animateTransform` on writes —
   4 pulse assertions.
5. Dropping `cv-byte-padding` — padding and lazy-layout assertions.
6. Renaming any `cv-layout-*` class or `data-layout-key` — 15+ static-layout assertions.
7. Removing `cv-pane` / `cv-pane-type` — pane geometry and type-label tests.
8. Changing `cv-ub-badge` / `cv-pun-reticle` / `data-ptr` — punning UB and reticle tests.
9. Removing `cv-status` — 5 description assertions.
10. Changing the host's `cvPlayer` global or the `data-cv-theme` attribute name.

---

## History

`git -C visualizations log --oneline -- src/player` returns 87 commits (including other
branches); 63 are reachable from `main`. Highlights, oldest → newest:

| Commit | Subject | Relevance |
| --- | --- | --- |
| `ea8fc9d` | Convert tracer, player, and test suite to TypeScript with Vite bundling | Origin of the current player layout. |
| `ca3fdd6` | Draw types as units in the player | Introduced `typeLabel` / `paneTypes`. |
| `6f67d0e` | Prototype: casts and bit-level representation (#58) | First bits prototype. |
| `d4aa298` | Ship the bits view: integers as bytes and bits behind a `bits` flag | Introduced `bits_view.ts` and `views.ts`. |
| `120896e` | Extract shared byte-memory architecture and migrate bits_view | The only successful extraction: `byte_memory.ts` created, `bits_view` migrated. |
| `80ac591`, `63df5c6`, `554470d` | Review fixes on byte-memory architecture | Three follow-up rounds on the same abstraction. |
| `4eda816` | Add pointer type punning traces and view (#18) | Introduced `punning_view.ts`. |
| `9d5c806` | Let memory take the room the viewport leaves beside the code | `geometry.ts` + `player_view.ts` sizing. |
| `650ef39`, `9bfd0c8`, `df35c5a`, `edf6ace` | Wrap / center / scale / cross-row fixes | Four commits patching flush-layout branches in `geometry.ts` and `byte_memory.ts`. |
| `daa9d19` | Wrap code only where the stage's height budget leaves it legible | Latest `code_layout.ts` + `player_view.ts` sizing change. |
| `7c28222` | Squeeze wide bits horizontally before shrinking the whole drawing | Latest `geometry.ts` squeeze change. |

Per-file first commit:

- `byte_memory.ts`: `120896e` (shared architecture), then 7 follow-ups.
- `scene.ts`: `ea8fc9d`; heavily edited by the dimming series
  (`eb78a36`, `de95e9b`, `eb2f4f2`, `559d600`, `3346db5`, `160990a`).
- `geometry.ts`: `ea8fc9d`; every flush/punning layout change touches it.
- `bits_view.ts`: `d4aa298`; then `120896e` moved its memory out.
- `punning_view.ts`: `4eda816`; 7 follow-ups.
- `layout_view.ts`: `ea8fc9d`; only 4 commits total.

Branches present: `prototype/function-execution`, `refactor/byte-memory-architecture`,
`feat/stacked-byte-layout`, `feat/pointer-punning`, `prototype/casts-bits`, and others. The
existence of `refactor/byte-memory-architecture` and its follow-up commits
(`120896e`, `80ac591`, `63df5c6`, `554470d`) shows one extraction was attempted and completed;
no equivalent branch exists for the code panel, pane, geometry or transport.

---

## Totals

### LOC per file (on `main`)

| File | LOC | Shared by | Classification |
| --- | ---: | --- | --- |
| `constants.ts` | 249 | all views + layout | shared |
| `svg.ts` | 131 | all views + layout | shared |
| `model.ts` | 507 | all views | shared |
| `storage_path.ts` | 55 | all views | shared |
| `views.ts` | 39 | all views | shared |
| `geometry.ts` | 1163 | all views | shared |
| `code_layout.ts` | 90 | all views (via geometry) | shared |
| `scene.ts` (shared part, 710) | 710 | all views | shared |
| `player_view.ts` | 771 | all views + layout | shared |
| `index.ts` | 131 | all views + layout | shared |
| **Shared subtotal** | **3846** | | **58.6 %** |
| `byte_memory.ts` | 612 | bits + punning only | shared (2 of 3) |
| `bits_view.ts` | 564 | bits only | view-specific |
| `punning_view.ts` | 948 | punning only | view-specific |
| `scene.ts` (default-only, 260) | 260 | default only | view-specific |
| **Single-view subtotal** | **1772** | | **27.0 %** |
| `layout_view.ts` | 330 | layout traces only | separate visualization |
| **Player total** | **6560** | | |

`scene.ts` default-only = `outline` (404-411), `tags` (412-437), `gaps` (438-447),
`memory` (448-588), `chainHighlight` (589-609), `walkBoxes` (610-629), `operatorMark`
(630-644), `valueBox` (645-663) = 260 lines. The remaining 710 lines are `colored`,
`paneText`, `exprBackground`, `settledPane`, `dim`, `typeColour`, `typeLabel`, `labelTop`,
`paneTypes`, `code`, `tether`, `lineTargets`, `placeLineTargets`, `linkMarkup`, `arrows`,
`transfers`, `pane`, `paneBody`, `output`, `scene`, `describe`.

If `layout_view.ts` is excluded (it is not a trace view), the single-view player share is
1772 / 6230 = **28.4 %**.

### Duplicated / divergent LOC inside the shipped player

| Cluster | Anchors | Duplicated | Divergent |
| --- | --- | ---: | ---: |
| Arrow drawing | `scene.ts:350-403` vs `punning_view.ts:330-486` | 50 | 90 |
| Per-step duration | `model.ts:103-110` vs `bits_view.ts:138-151` vs `punning_view.ts:185-204` | 15 | 19 |
| Scene composition tail | `scene.ts:940-954` vs `bits_view.ts:524-540` vs `punning_view.ts:895-919` | 15 | 12 |
| Theme + resize | `player_view.ts:417-433`, `254-275` vs `layout_view.ts:319-322`, `229-232` | 14 | 9 |
| Value flights | `scene.ts:645-732` vs `bits_view.ts:479-517` vs `punning_view.ts:740-895` | 30 | 130 |
| Memory renderers | `scene.ts:448-588` vs `byte_memory.ts:331-612` | 0 | 120 |
| Layout engines | `geometry.ts:474-1163` vs `layout_view.ts:52-208` | 0 | 157 |
| View config blocks | `bits_view.ts:542-564` vs `punning_view.ts:921-948` | 12 | 0 |
| **Total** | | **~136** | **~537** |

Total duplicated or divergent: **~673 LOC, 10.3 % of the 6560-line player**. Roughly 136 lines
are true copies; ~537 are the same concept with deliberate divergence (flush vs boxed memory,
cross-row routing, separate struct-tape geometry).

### Prototype branch (not on `main`)

| File | LOC | Duplicates |
| --- | ---: | --- |
| `fn_proto_renderer.ts` | 1886 | `scene.ts` (970) + `geometry.ts` (1163) + `byte_memory.ts` (612) + parts of `code_layout.ts` |
| `function_execution_prototype.ts` | 668 | `player_view.ts` (771) + `index.ts` (131) |
| `fn_proto_scenarios.ts` | 1819 | Data model paralleling `trace_format.ts` + `model.ts` |
| **Added** | **4373** | 0 lines modified or deleted |

The prototype reuses only `constants.ts` and `svg.ts`. It re-implements the code panel,
execution pane, memory cells, layout, transport, theme, viewport cap and trace model. Its own
section banners name the shipped concepts it replaces: "1. Scrollable Code Panel",
"2. Tethers", "4. Sharp Header Stack Frame Containers", "6. Original `scene.ts` struct frames",
"7. Memory Cells", "9. … Suspended Caller Execution Panes", "10. Main Active Execution Pane",
"11. Value Flights (exact original T.prepare / T.writeHold + T.travel cadence!)".

---

## Ten biggest duplication clusters

1. **Prototype renderer, 1886 LOC** — re-implements the whole default scene (code panel,
   tethers, memory, panes, arrows, value flights) instead of importing `scene.ts`.
2. **Prototype driver, 668 LOC** — a second `Player` with its own transport, theme, resize and
   0.76 viewport cap, parallel to `player_view.ts:87-771`.
3. **Value flights, ~160 LOC** — three implementations (`scene.ts:645-732`,
   `bits_view.ts:479-517`, `punning_view.ts:740-895`); ~30 lines of motion grammar copied.
4. **Arrow drawing, ~140 LOC** — `punning_view.ts:330-486` re-derives the arrowhead, casing
   and grow/fade of `scene.ts:350-403` to add cross-row routing.
5. **Memory renderers, ~120 LOC divergent** — `scene.ts:448-588` boxed cells vs
   `byte_memory.ts:331-612` flush bytes; ~120 of the 423 combined lines overlap conceptually.
6. **Layout engines, ~157 LOC divergent** — `layout_view.ts:52-208` struct tape beside
   `geometry.ts:474-1163`.
7. **Prototype geometry, 383 LOC** — `fn_proto_renderer.ts:673-1055` re-measures cells,
   frames and slots that `geometry.ts` already places.
8. **Per-step timing, ~34 LOC** — `bitStepSeconds` and `punningStepSeconds` repeat
   `stepSeconds` and only special-case op kinds.
9. **Theme + resize, ~23 LOC** — `layout_view.ts` repeats the `themeName()` + `cvTheme`
   swap and its own `ResizeObserver` from `player_view.ts`.
10. **View config blocks, ~12 LOC** — `BITS_VIEW` and `PUNNING_VIEW` repeat the same seven
    option keys; scene composition tails repeat the same seven-part concatenation.
