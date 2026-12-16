// node tests/voyage.cjs [index.html]
// Les contrôles musicaux ne se servent ni d'une horloge réelle ni d'une API.
'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'))).href);
    const result = await page.evaluate(async () => {
      function check(valid, description) {
        if (!valid) throw Error(description);
      }
      await studioTones.ready;
      // Comparer la mesure déportée à celle des deux filtres d'origine.
      const x = new OfflineAudioContext(1,48000,48000);
      const b = x.createBuffer(1,48000,48000), v = b.getChannelData(0), rand = seeded(18437);
      for(let j=0;j<v.length;j++) {
        v[j] = 0.35*Math.cos(j*2*Math.PI*57/48000) + 0.16*(rand(10001)-5000)/5000;
      }
      const raw = v.slice(), shaped = v.slice(), source=x.createBufferSource();
      source.buffer=b;
      const shelf=x.createIIRFilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,0.73248077421585]);
      const low=x.createIIRFilter([1,-2,1],[1,-1.99004745483398,0.99007225036621]);
      source.connect(shelf).connect(low).connect(x.destination);
      source.start();
      const rendered = (await x.startRendering()).getChannelData(0);
      const native = rendered.reduce((s,v)=>s+v*v,0)/rendered.length;
      const power=earWeightedPower(shaped,true);
      const delta=Math.abs(10*Math.log10(power/native));
      check(delta<0.0001 && earWeightedPower(raw)===power && raw[0]!==shaped[0], 'pondération K');
      check(earWeightedPower(new Float32Array(512), true)===0,'silence');
      // La basse d'une mesure sur deux doit se distinguer après translation.
      async function pattern(gain, bar, duration=64) {
        const data = new Float32Array(32768), silence=new Float32Array(data.length);
        for(const cycle of [0,2]) data.fill(gain,(cycle+bar)*8192,(cycle+bar)*8192+duration);
        const shaped = await roEnvelope({sampleRate:8192,getChannelData:c=>c===8?data:silence},0,1);
        check(shaped.length===256 && shaped.every(Number.isFinite),'empreinte finie');
        return shaped;
      }
      const [a,c,shift,tail,silence]=await Promise.all([pattern(1,0),pattern(0.01,0),pattern(1,1),pattern(1,0,1024),pattern(0,0)]);
      check(roEnvelopeDistance(a,c)<1e-8 && roEnvelopeDistance(silence,silence)===0,'gain et silence');
      check(roEnvelopeDistance(a,shift)>.99 && roEnvelopeDistance(a,tail)>.45,'placement et durée');
      check(roEnvelopeDistance(tail,a)===roEnvelopeDistance(a,tail) && roEnvelopeDistance(a,silence)>.99,'symétrie');
      const print = {mfcc:Array(13).fill(1),dev:Array(13).fill(0),grid:[1,0,1,1],
        chroma:Array.from({length:12},(_,i)=>Number([0,3,7].includes(i))),envelope:a};
      const fifth = {...print, chroma:print.chroma.slice(5).concat(print.chroma.slice(0,5))};
      check(Math.abs(roAudioDistance(print,fifth))<1e-8,'invariant à la quinte');
      check(roAudioDistance(print,{...fifth,envelope:shift})>0.3,'une autre réponse de basse');
      function list(seed, intent, count, style='roDub') {
        const run = liveLab.create(style,128,seed,intent), f=run.flow, entries=[];
        for(let n=0;n<count;n++) {
          if (n>=2) liveLab.extend(run,run.entries[2].start);
          const e = run.entries.find(item=>item.serial===n);
          const note=f.cast.get(n), id=note.identity.id, chapter=note.arc;
          check(f.cast.size<= (style==='roDub'?36:9) && run.entries.length===4 && f.arrangements.length<=4,'mémoire bornée');
          if(style!=='roDub') {check(!chapter,'hors niche');continue;}
          if(n) {
            const prior=entries.at(-1);
            check(Math.abs(prior.energy-e.recipe.energy)<=1,'saut d’énergie');
            check(chapter.index ? chapter.name===prior.chapter.name && chapter.index===prior.chapter.index+1 :
              chapter.name!==prior.chapter.name && prior.chapter.index===prior.chapter.size-1,'chapitre');
            check(e.span<=8 || !roCraft.longConflict(prior.recipe,e.recipe),'recouvrement risqué');
          }
          check(chapter.size>=3 && chapter.size<=6,'durée de séquence');
          entries.push({chapter, seed:e.recipe.seed,recipe:e.recipe,hand:id.hand,lead:id.lead,energy:e.recipe.energy});
        }
        return entries;
      }
      const series=list(18437,'story',128);
      check(JSON.stringify(series)===JSON.stringify(list(18437,'story',128)),'tirage déterministe');
      check(new Set(series.map(t=>t.chapter.size)).size>=3,'séquences de longueurs variées');
      check(new Set(series.map(t=>t.chapter.name)).size===6,'registres');
      const repeats=k=>series.slice(1).filter((t,i)=>t[k]===series[i][k]).length;
      check(repeats('hand')<10 && repeats('lead')<5,'récurrence d’un timbre');
      const mean=ts=>ts.reduce((n,t)=>n+t.energy,0)/ts.length;
      check(mean(list(88551,'deep',64))+1.25<mean(list(88551,'peak',64)), 'pression distincte');
      list(9051,'story',40,'deepTek');
      return {titres:series.length, mains:repeats('hand'), solistes:repeats('lead'), delta};
    });
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
