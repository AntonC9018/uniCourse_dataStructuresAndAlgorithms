import { createRequire } from 'node:module';
const require = createRequire('/home/anton/coding/uniCourse_dataStructuresAndAlgorithms/visualizations/package.json');
const { chromium } = require('playwright');
const html = `<!doctype html><html><body style="margin:0">
<div id="d" style="width:10px;height:10px;background:red"></div>
<div id="mp" style="position:absolute;left:0;top:100px;width:10px;height:10px;offset-path:path('M0 0 L200 0');offset-rotate:0deg"></div>
<svg id="s" width="400" height="200" style="position:absolute;left:0;top:200px">
 <circle id="c" cx="0" cy="10" r="5"><animate attributeName="cx" from="0" to="100" begin="1s" dur="1s" fill="freeze"/></circle>
 <rect id="sr" x="0" y="50" width="10" height="10" style="offset-path:path('M0 0 L200 0');offset-rotate:0deg"/>
 <circle id="wc" cx="0" cy="100" r="5"/>
 <g id="mo"><rect width="10" height="10" y="150"/><animateMotion path="M0 0 L200 0" begin="0s" dur="2s" fill="freeze"/></g>
</svg>
<script>
window.early = (()=>{ const a=document.getElementById('d').animate([{transform:'translateX(0px)'},{transform:'translateX(100px)'}],{duration:1000,fill:'both'});
 const before={pending:a.pending, playState:a.playState, startTime:a.startTime, tl:document.timeline.currentTime};
 a.pause(); a.currentTime=500;
 return {before, after:{pending:a.pending, playState:a.playState, startTime:a.startTime, currentTime:a.currentTime}, style:getComputedStyle(document.getElementById('d')).transform}; })();
</script></body></html>`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
const page = await browser.newPage();
await page.setContent(html);
const out = {};
out.version = browser.version();
out.early = await page.evaluate(() => window.early);
out.waapi = await page.evaluate(async () => {
  const el = document.getElementById('d');
  const kf = [{transform:'translateX(0px)'},{transform:'translateX(100px)'}];
  const mk = () => { const a = el.animate(kf,{duration:1000,fill:'both',easing:'cubic-bezier(0.4,0,0.2,1)'}); a.pause(); return a; };
  el.getAnimations().forEach(a=>a.cancel());
  const a1 = mk(); a1.currentTime = 700; const s1 = getComputedStyle(el).transform; a1.cancel();
  await new Promise(r=>setTimeout(r,400));
  const a2 = mk(); a2.currentTime = 700; const s2 = getComputedStyle(el).transform;
  a2.currentTime = 900; const fwd = getComputedStyle(el).transform;
  a2.currentTime = 200; const back = getComputedStyle(el).transform;
  a2.currentTime = 5000; const past = getComputedStyle(el).transform; const psPast = a2.playState;
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const afterFrames = { ct: a2.currentTime, ps: a2.playState, pending: a2.pending, startTime: a2.startTime, replaceState: a2.replaceState };
  // commitStyles on paused
  a2.currentTime = 250; a2.commitStyles(); const inline = el.style.transform; a2.cancel(); const afterCancel = getComputedStyle(el).transform; el.style.transform='';
  return { s1, s2, equalAcrossCreation: s1===s2, fwd, back, past, psPast, afterFrames, inline, afterCancel };
});
out.motionPath = await page.evaluate(() => {
  const r = {};
  for (const id of ['mp','sr']) {
    const el = document.getElementById(id);
    const a = el.animate([{offsetDistance:'0%'},{offsetDistance:'100%'}],{duration:1000,fill:'both'}); a.pause(); a.currentTime = 500;
    const cs = getComputedStyle(el);
    r[id] = { offsetPath: cs.offsetPath, offsetDistance: cs.offsetDistance, rectX: el.getBoundingClientRect().x };
    a.currentTime = 0; r[id].rectX0 = el.getBoundingClientRect().x;
  }
  return r;
});
out.svgAttrWaapi = await page.evaluate(() => {
  const c = document.getElementById('wc');
  const a = c.animate([{cx:'0px'},{cx:'100px'}],{duration:1000,fill:'both'}); a.pause(); a.currentTime = 500;
  return { cx: getComputedStyle(c).cx, bboxX: c.getBoundingClientRect().x };
});
out.smil = await page.evaluate(async () => {
  const s = document.getElementById('s'); const c = document.getElementById('c'); const mo = document.getElementById('mo');
  s.pauseAnimations();
  const res = [];
  for (const t of [1.5, 0.5, 3, 1.25, 1.5]) { s.setCurrentTime(t); res.push({ t, sync_animVal: c.cx.animVal.value, sync_bbox: c.getBoundingClientRect().x, getCurrentTime: s.getCurrentTime(), moX: mo.getBoundingClientRect().x }); }
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  res.push({ afterFrames: true, animVal: c.cx.animVal.value, bbox: c.getBoundingClientRect().x, getCurrentTime: s.getCurrentTime(), paused: s.animationsPaused() });
  return res;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
