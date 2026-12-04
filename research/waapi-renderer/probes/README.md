# Probe scripts

Evidence for [`../facts.md`](../facts.md). These are throwaway scripts, kept so the claims in that
report can be re-run rather than taken on trust. They are not part of the build and nothing imports
them.

## What each one does

| Script | Question |
|---|---|
| `probe.mjs` | SMIL `pauseAnimations`/`setCurrentTime` determinism, WAAPI paused seek, CSS Motion Path on an SVG `<rect>`, `animateMotion` vs `offset-path` transform order |
| `libprobe.mjs` | Whether Motion, GSAP, anime.js and Theatre apply a seek synchronously |
| `motionprobe.mjs` | Motion's `animation.time` setter: which values land on the next frame |
| `domtest.mjs` | jsdom with the `web-animations-js` polyfill |
| `jsdomlibs.mjs` | jsdom and happy-dom: `Element.animate`, `setCurrentTime`, `commitStyles` |
| `coordprobe.mjs` | `getBoundingClientRect` versus SVG user units, and stage scale |
| `size-entries/*.js` | Entry points for the `esbuild --bundle --minify` size measurements |

## Running them

`probe.mjs`, `libprobe.mjs` and `coordprobe.mjs` resolve `playwright` through
`visualizations/package.json`, so run them from a checkout with that submodule installed, and point
`CHROMIUM_EXECUTABLE` at a Chromium:

```sh
nix develop .#default --command node research/waapi-renderer/probes/probe.mjs
```

`libprobe.mjs` reads a bundled library file from `argv[2]`; build one first, for example:

```sh
npx esbuild research/waapi-renderer/probes/size-entries/all_libs.js --bundle --format=esm \
  --outfile=/tmp/all_libs.mjs
node research/waapi-renderer/probes/libprobe.mjs /tmp/all_libs.mjs
```

The library probes need the versions named in `facts.md` (motion 14.14.0, gsap 3.15.1,
anime.js 4.5.0 and 5.0.0 as `anime5`, `@theatre/core` 0.7.2, jsdom 31.0.1, happy-dom 21.0.4).
They were installed into a scratch directory; the paths are hardcoded in the scripts, so adjust
`createRequire` before running.

Firefox and WebKit were not probed. Anything checked only in Chromium is marked that way in
`facts.md`.
