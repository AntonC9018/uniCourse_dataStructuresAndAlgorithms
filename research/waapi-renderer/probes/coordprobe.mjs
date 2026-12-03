import { createRequire } from 'node:module';
const require = createRequire('/home/anton/coding/uniCourse_dataStructuresAndAlgorithms/visualizations/package.json');
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
const page = await browser.newPage();
await page.setContent(`<!doctype html><body style="margin:0"><svg id="s" width="600" height="200" style="display:block">
<rect id="sm" width="4" height="4" transform="scale(2)"><animateMotion path="M0 0 L100 0" begin="0s" dur="1s" fill="freeze" rotate="auto"/></rect>
<rect id="op" y="50" width="4" height="4" transform="scale(2)" style="offset-path:path('M0 0 L100 0')"/>
<rect id="opc" y="100" width="4" height="4" style="transform:scale(2);offset-path:path('M0 0 L100 0')"/>
</svg></body>`);
const r = await page.evaluate(async () => {
  const s = document.getElementById('s'); s.pauseAnimations(); s.setCurrentTime(1);
  const out = {};
  for (const id of ['op','opc']) { const a = document.getElementById(id).animate([{offsetDistance:'0%'},{offsetDistance:'100%'}],{duration:1000,fill:'both'}); a.pause(); a.currentTime = 1000; }
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  for (const id of ['sm','op','opc']) { const b = document.getElementById(id).getBoundingClientRect(); out[id] = { x: b.x, w: b.width }; }
  return out;
});
console.log(JSON.stringify(r)); await browser.close();
