import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire('/home/anton/coding/uniCourse_dataStructuresAndAlgorithms/visualizations/package.json');
const { chromium } = require('playwright');
const lib = readFileSync(process.argv[2], 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
await page.setContent(`<!doctype html><body style="margin:0">${['m','mm','g','a4','a5','th'].map(id=>`<div id="${id}" style="width:10px;height:10px"></div>`).join('')}
<svg width="300" height="100"><circle id="gc" cx="0" cy="10" r="5"/><circle id="ac" cx="0" cy="30" r="5"/><circle id="mc" cx="0" cy="50" r="5"/></svg></body>`);
await page.addScriptTag({ content: lib });
const r = await page.evaluate(async () => {
  const { mAnimate, mMini, gsap, a4, t4, a5, getProject } = window.L;
  const tx = id => getComputedStyle(document.getElementById(id)).transform;
  const out = {};
  const seq = async (name, mk, set, read) => {
    try {
      const h = mk();
      const vals = [];
      for (const t of [0.7, 0.9, 0.2, 5]) { set(h, t); vals.push(read()); }
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      vals.push('afterFrames:' + read());
      out[name] = vals;
    } catch (e) { out[name] = 'ERR ' + e.message; }
  };
  await seq('motion_hybrid_x', () => { const a = mAnimate('#m', { x: [0, 100] }, { duration: 1, ease: 'linear' }); a.pause(); return a; }, (a, t) => { a.time = t; }, () => document.getElementById('m').style.transform + ' | ' + tx('m'));
  await seq('motion_mini_transform', () => { const a = mMini('#mm', { transform: ['translateX(0px)', 'translateX(100px)'] }, { duration: 1, ease: 'linear' }); a.pause(); return a; }, (a, t) => { a.time = t; }, () => tx('mm'));
  await seq('motion_hybrid_svg_cx', () => { const a = mAnimate('#mc', { cx: [0, 100] }, { duration: 1, ease: 'linear' }); a.pause(); return a; }, (a, t) => { a.time = t; }, () => document.getElementById('mc').getAttribute('cx') + ' | css ' + getComputedStyle(document.getElementById('mc')).cx);
  await seq('gsap_tween_x', () => gsap.fromTo('#g', { x: 0 }, { x: 100, duration: 1, ease: 'none', paused: true }), (a, t) => a.seek(t), () => document.getElementById('g').style.transform);
  await seq('gsap_timeline_svg_attr', () => { const tl = gsap.timeline({ paused: true }); tl.fromTo('#gc', { attr: { cx: 0 } }, { attr: { cx: 100 }, duration: 1, ease: 'none' }); return tl; }, (a, t) => a.seek(t), () => document.getElementById('gc').getAttribute('cx'));
  await seq('anime4_x', () => a4('#a4', { x: [0, 100], duration: 1000, ease: 'linear', autoplay: false }), (a, t) => a.seek(t * 1000), () => document.getElementById('a4').style.transform);
  await seq('anime4_timeline_svg_attr', () => { const tl = t4({ autoplay: false }); tl.add('#ac', { cx: [0, 100], duration: 1000, ease: 'linear' }); return tl; }, (a, t) => a.seek(t * 1000), () => document.getElementById('ac').getAttribute('cx'));
  await seq('anime5_x', () => a5('#a5', { x: [0, 100], duration: 1000, ease: 'linear', autoplay: false }), (a, t) => a.seek(t * 1000), () => document.getElementById('a5').style.transform);
  // Theatre: build a sequence from saved state JSON
  try {
    const state = { sheetsById: { S: { staticOverrides: { byObject: {} }, sequence: { subUnitsPerUnit: 30, length: 1, type: 'PositionalSequence', tracksByObject: { Box: { trackData: { t1: { type: 'BasicKeyframedTrack', keyframes: [ { id: 'k1', position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], type: 'bezier', value: 0 }, { id: 'k2', position: 1, connectedRight: true, handles: [0.5, 1, 0.5, 0], type: 'bezier', value: 100 } ] } }, trackIdByPropPath: { '["x"]': 't1' } } } } } }, definitionVersion: '0.4.0', revisionHistory: [] };
    const project = getProject('P', { state });
    const sheet = project.sheet('S');
    const obj = sheet.object('Box', { x: 0 });
    const vals = [];
    for (const t of [0.7, 0.9, 0.2, 5]) { sheet.sequence.position = t; vals.push(sheet.sequence.position + '->' + obj.value.x); }
    out.theatre = vals; out.theatre_ready = await Promise.race([project.ready.then(() => 'ready'), new Promise(r => setTimeout(() => r('timeout'), 2000))]);
  } catch (e) { out.theatre = 'ERR ' + e.message; }
  return out;
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
