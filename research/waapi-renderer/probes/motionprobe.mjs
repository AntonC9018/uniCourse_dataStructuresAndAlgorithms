import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire('/home/anton/coding/uniCourse_dataStructuresAndAlgorithms/visualizations/package.json');
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
const page = await browser.newPage();
await page.setContent(`<!doctype html><body><div id="m" style="width:10px;height:10px"></div><div id="n" style="width:10px;height:10px"></div><div id="o" style="width:10px;height:10px"></div></body>`);
await page.addScriptTag({ content: readFileSync(process.argv[2], 'utf8') });
const r = await page.evaluate(async () => {
  const { mAnimate } = window.L;
  const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const out = [];
  const a = mAnimate('#m', { x: [0, 100] }, { duration: 1, ease: 'linear' }); a.pause();
  for (const t of [0.3, 0.6, 0.1]) { a.time = t; const sync = document.getElementById('m').style.transform; await frames(); out.push({ t, sync, afterFrames: document.getElementById('m').style.transform, time: a.time, state: a.state }); }
  const b = mAnimate('#n', { opacity: [0, 1] }, { duration: 1, ease: 'linear' }); b.pause();
  b.time = 0.3; const syncOpacity = getComputedStyle(document.getElementById('n')).opacity; await frames();
  out.push({ waapiBackedOpacity: { sync: syncOpacity, afterFrames: getComputedStyle(document.getElementById('n')).opacity, anims: document.getElementById('n').getAnimations().length } });
  // independent-transform x with seek before any frame, created and paused in same task
  const c = mAnimate('#o', { x: [0, 100] }, { duration: 1, ease: 'linear', autoplay: false });
  c.time = 0.5; await frames(); out.push({ autoplayFalse: document.getElementById('o').style.transform, time: c.time });
  return out;
});
console.log(JSON.stringify(r, null, 1)); await browser.close();
