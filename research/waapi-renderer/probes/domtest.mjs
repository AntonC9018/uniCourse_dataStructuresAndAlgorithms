import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(process.argv[2] + '/package.json');
const { JSDOM } = require('jsdom');
const out = {};
{
  const dom = new JSDOM('<div id=d></div>', { pretendToBeVisual: true, runScripts: 'outside-only' });
  const w = dom.window; const el = w.document.getElementById('d');
  out.jsdom_native = { animate: typeof el.animate, setCurrentTime: typeof w.document.createElementNS('http://www.w3.org/2000/svg','svg').setCurrentTime };
  w.eval(readFileSync(process.argv[2] + '/node_modules/web-animations-js/web-animations.min.js', 'utf8'));
  try {
    const a = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, fill: 'both' });
    a.pause(); a.currentTime = 250;
    await new Promise(r => setTimeout(r, 100));
    out.jsdom_polyfill = { animate: typeof el.animate, inlineOpacity: el.style.opacity, computed: w.getComputedStyle(el).opacity, currentTime: a.currentTime, playState: a.playState };
  } catch (e) { out.jsdom_polyfill = 'ERR ' + e.message; }
}
{
  const { Window } = require('happy-dom');
  const w = new Window(); w.document.body.innerHTML = '<div id=d></div>'; const el = w.document.getElementById('d');
  try {
    const a = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, fill: 'both' });
    a.pause(); a.currentTime = 250;
    out.happydom = { currentTime: a.currentTime, playState: a.playState, inline: el.style.opacity, computed: w.getComputedStyle(el).opacity, commitStyles: typeof a.commitStyles };
  } catch (e) { out.happydom = 'ERR ' + e.message; }
  await w.happyDOM.close();
}
console.log(JSON.stringify(out, null, 1));
process.exit(0);
