// node outils/tenue.cjs [index.html] [réglages] : combien de temps chaque timbre porte une note de huit secondes
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'), { pathToFileURL } = require('node:url');
async function open(file) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  await page.route(/^https?:/, r => r.abort());
  await page.goto(pathToFileURL(path.resolve(file || path.join(__dirname, '..', 'index.html'))).href);
  await page.evaluate(() => studioTones.ready);
  return { browser, page };
}
(async()=>{const [f,fx='']=process.argv.slice(2);const {browser,page}=await open(f);
const out=await page.evaluate(async fx=>{const L=[];const jobs=[...SY.map(k=>[k,'']),...studioTones.options('pad').map(s=>['pad',s]),...studioTones.options('bass').map(s=>['bass',s])];
for(const [k,s] of jobs){try{const P=compile('bpm 120\nscale a minor\nduck 0\n'+k+' "0" slow 4 '+(s?'sound '+s+' ':'')+fx);
const x=new OfflineAudioContext(2,44100*11,44100);const u=mk(x,341);u.vol.gain.value=.7;setGains(P,{},0,true,u);const part=P.v[0];const e=cyc(part,P,0)[0];
hit(u,P,part,e,.05,2,0,bus(part,u));const b=await x.startRendering();const d=b.getChannelData(0),r=b.getChannelData(1);const rms=t=>{let z=0;const a=Math.floor(t*44100);for(let i=a;i<a+8820;i++)z+=d[i]*d[i]+r[i]*r[i];return 10*Math.log10(z/17640+1e-12)};
const ref=Math.max(rms(.15),rms(.4));let t=.4;while(t<10&&rms(t)>ref-12)t+=.1;let pk=-99;for(let q=0.1;q<9;q+=.2)pk=Math.max(pk,rms(q));L.push([k,s,+t.toFixed(1),+ref.toFixed(1),+pk.toFixed(1),+rms(4).toFixed(1),+rms(7.5).toFixed(1)])}catch(e){L.push([k,s,String(e.message).slice(0,60)])}}return L},fx);
for(const l of out)console.log(l.join('\t'));await browser.close()})()
