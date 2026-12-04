import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const root = process.argv[2];
const require = createRequire(root + '/package.json');
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<div id=g></div><div id=a></div><div id=m></div><svg><circle id=c cx=0 r=5></circle><circle id=c2 cx=0 r=5></circle></svg>', { pretendToBeVisual: true });
globalThis.window = dom.window;
for (const k of Object.getOwnPropertyNames(dom.window)) {
  if (k in globalThis || k.startsWith('_')) continue;
  try { const v = dom.window[k]; globalThis[k] = typeof v === 'function' && !/^[A-Z]/.test(k) ? v.bind(dom.window) : v; } catch {}
}
const imp = p => import(pathToFileURL(require.resolve(p)).href);
const out = {};
try {
  const { gsap } = await imp('gsap');
  const t = gsap.fromTo('#g', { x: 0 }, { x: 100, duration: 1, ease: 'none', paused: true }); t.seek(0.3);
  const tl = gsap.timeline({ paused: true }).fromTo('#c', { attr: { cx: 0 } }, { attr: { cx: 100 }, duration: 1, ease: 'none' }); tl.seek(0.4);
  out.gsap = { transform: document.getElementById('g').style.transform, cx: document.getElementById('c').getAttribute('cx') };
} catch (e) { out.gsap = 'ERR ' + e.message; }
try {
  const { animate, createTimeline } = await imp('animejs');
  const a = animate('#a', { x: [0, 100], duration: 1000, ease: 'linear', autoplay: false }); a.seek(300);
  const tl = createTimeline({ autoplay: false }); tl.add('#c2', { cx: [0, 100], duration: 1000, ease: 'linear' }); tl.seek(400);
  out.anime4 = { transform: document.getElementById('a').style.transform, cx: document.getElementById('c2').getAttribute('cx') };
} catch (e) { out.anime4 = 'ERR ' + e.message; }
try {
  const { animate } = await imp('motion');
  const a = animate('#m', { x: [0, 100] }, { duration: 1, ease: 'linear' }); a.pause(); a.time = 0.3;
  await new Promise(r => setTimeout(r, 100));
  out.motion_hybrid_x = { transform: document.getElementById('m').style.transform, time: a.time };
} catch (e) { out.motion_hybrid_x = 'ERR ' + e.message; }
try {
  const { animate } = await imp('motion');
  const a = animate('#m', { opacity: [0, 1] }, { duration: 1, ease: 'linear' }); a.pause(); a.time = 0.3;
  await new Promise(r => setTimeout(r, 100));
  out.motion_hybrid_opacity = { opacity: document.getElementById('m').style.opacity, time: a.time };
} catch (e) { out.motion_hybrid_opacity = 'ERR ' + e.message; }
try {
  const { animate } = await imp('motion/mini');
  const a = animate('#m', { opacity: [0, 1] }, { duration: 1 }); a.pause(); a.time = 0.3;
  out.motion_mini = { opacity: document.getElementById('m').style.opacity };
} catch (e) { out.motion_mini = 'ERR ' + e.message; }
try {
  const m = await imp('@theatre/core'); const getProject = m.getProject ?? m.default.getProject;
  const p = getProject('ProbeProject'); const sh = p.sheet('S'); const o = sh.object('B', { x: 0 });
  sh.sequence.position = 0.5; out.theatre_node = { position: sh.sequence.position, x: o.value.x };
} catch (e) { out.theatre_node = 'ERR ' + e.message; }
console.log(JSON.stringify(out, null, 1)); process.exit(0);
