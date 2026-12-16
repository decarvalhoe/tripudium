// node outils/matiere.cjs [all|style,style] [graines] [page.html]
// Ce que les doublures, la boucle jouée et les gestes changent au mix d'un titre : quatre mesures
// de plein rendues avec et sans eux. Écarts en dB : niveau perçu, grave, médium, aigu, crête,
// puis la part de la boucle seule.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
async function open(file) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  await page.route(/^https?:/, r => r.abort());
  // L'image animée prendrait tout le processeur pendant les rendus.
  await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => studioTones.ready);
  return { browser, page };
}
(async()=>{const {browser,page}=await open(path.resolve(process.argv[4] ?? path.join(__dirname, '..', 'index.html')));
const [only, n = 2] = process.argv.slice(2);
const styles=only&&only!=='all'?only.split(','):await page.evaluate(()=>Object.keys(window.styles??{}).length?Object.keys(styles):Object.values(matter.cupboards).flatMap(c=>c.styles.split(' ')));
console.log('style'.padEnd(12),'dLoud  dGrave dMed  dAigu  crete+  top  effets');const acc=[];
for(const s of styles){let row;try{row=await page.evaluate(async({s,n})=>{const R=[];let what='';for(let k=0;k<n;k++){let rec;if(studies[s])rec=liveLab.create(s,128,7001+k*173,'story').entries[0].recipe;else{rec={style:s,seed:7001+k*173,bpm:126,root:'a',mode:'minor',length:128,energy:3,variation:3,feel:30,swing:20};rec.chords=progression(rec);rec.hook=writeHook(rec)}
 const m=matter.choose(rec);what+=JSON.stringify(Object.values(m).slice(0,8).map(v=>v??'-')).replace(/"/g,'')+' ';
 const go=async(matter,strip)=>{let code=phraseCode({...rec,matter},rec.length*3/64);if(strip)code=code.replace(/\ntop .*/,'');const P=compile(code),bar=240/P.bpm,x=new OfflineAudioContext(2,Math.ceil(44100*4*bar),44100),u=mk(x,77);u.vol.gain.value=0;u.lpf.connect(x.destination);syncEcho(u,P.bpm,0);setGains(P,{},0,true,u);for(let c=0;c<4;c++)for(const v of P.v)for(const e of cyc(v,P,c))hit(u,P,v,e,.02+(c+e.b)*bar,bar,c+e.b,bus(v,u));const b=await x.startRendering();
  const a=b.getChannelData(0),d=b.getChannelData(1);let l=0,m=0,lo=0,mi=0,hi=0,pk=0,tot=earWeightedPower(a)+earWeightedPower(d);for(let i=0;i<a.length;i++){const v=(a[i]+d[i])/2;l+=(v-l)*.0211;m+=(v-m)*.36;lo+=l*l;mi+=(m-l)**2;hi+=(v-m)**2;pk=Math.max(pk,Math.abs(a[i]),Math.abs(d[i]))}return [tot,lo,mi,hi,pk*pk].map(v=>10*Math.log10(v+1e-12))};
 const A=await go(false),B=await go(undefined),C=await go(undefined,true);R.push([...B.map((v,i)=>v-A[i]),B[0]-C[0]])}
 return {d:R[0].map((_,i)=>R.reduce((q,r)=>q+r[i],0)/R.length),what}},{s,n:+n})}catch(e){console.log(s,'ERREUR',e.message.slice(0,200));continue}
 acc.push(row.d);console.log(s.padEnd(12),row.d.map(v=>v.toFixed(1).padStart(5)).join(' '),' ',row.what)}
console.log('MOYENNE     ',acc[0].map((_,i)=>(acc.reduce((q,r)=>q+r[i],0)/acc.length).toFixed(2)).join('  '));await browser.close()})()
