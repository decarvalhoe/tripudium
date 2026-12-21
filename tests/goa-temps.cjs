// node tests/goa-temps.cjs [index.html] [--long]
// Synthetic seeds only. No connection to the stage, local library or review book.
'use strict';
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

function timing({ plan, long }) {
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const stats = { bars:0, titles:0, changes:0, solos:0, syncopated:0, sends:0, phrases:0 };
  const signatures = new Set(), cases = new Set();
  const short = notes => compile('bpm 140\nscale g hijaz\nlead "' + notes + '"\nacid "[0 1 0 1 ~@4 ~@8]" avoid lead');
  const answer = short('[~@8 0@2 1@2 2@4]');
  const late = short('[~@9 0@2 1@2 2@3]');
  const sparse = short('[~@9 0 1 2 3 4 5 ~]');
  const off = compile('lead "[0@4 ~@12]" off 1/8 0 .36\nacid "~"');
  const overlap = compile('lead "[0@4 ~@12]"\nacid "[~@3 1 ~@12]" avoid lead');
  check(goaScore.fits(answer, 0) && goaScore.fits(sparse, 0), 'Réponse calée ou syncope supprimée');
  check(!goaScore.fits(late, 0) && !goaScore.fits(off, 0) && !goaScore.fits(overlap, 0), 'Entrée tardive, copie ou tenue ignorée');
  check(cyc(late.v[0],late,0)[0].b === 9/16, 'La saisie manuelle ne doit pas être quantifiée');
  check(musicalReply.audit(answer, late, ['lead'], 0, 'goaTrance').some(t=>t.includes('placement')), 'Proposition tardive non signalée');
  check(!musicalReply.audit(answer, late, ['lead'], 0, 'house').some(t=>t.includes('placement')), 'Filtre étendu à une autre niche');

  function inspect(P, age, key) {
    const by = name => P.v.find(v => v.name === name);
    const lead = by('lead'), acid = by('acid');
    check(lead && acid && acid.avoid === 'lead', key + ' · deux voix requises');
    for(let c = age; c < age+8; c++) {
      const notes = v => cyc(v,P,c,v,true).map(x=>[x.writtenBeat,x.d]).sort((a,b)=>a[0]-b[0]);
      const a = notes(lead), b = notes(acid);
      stats.bars++;
      if (!a.length) continue;
      stats.solos++;
      if (a.some(([t])=>Math.round(t*16)%2)) stats.syncopated++;
      const where = key + ' m.' + (c+1);
      for (const [i,[t,d]] of a.entries()) {
        if (i) check(t >= a[i-1][0]+a[i-1][1]-1e-6, where+' · copie ou recouvrement du solo');
        check(!b.some(([s,n]) => t<s+n-1e-6 && s<t+d-1e-6),where+' · acide et solo');
      }
    }
    check(goaScore.fits(P,age),key+' · articulation');
  }
  for (const item of plan.tracks) {
    const r=setRecipe(plan,item);
    for (let t=0;t<plan.length;t+=8) {
      const x=titleScore({recipe:r,start:0},t);
      inspect(compile(x.code),t,'set '+r.seed);
    }
  }
  // Exercise all six timbres, including both wind ensembles and the fast analogue figure.
  for(let i=0; i<6; i++) {
    const run=liveLab.create('goaTrance',128,18437,'story'), entry=run.entries[0];
    const r=setRecipe({...plan,length:128},{...plan.tracks[i%3],seed:989945+i});
    entry.recipe=r;
    const src=writeSetPhrase(entry,entry.start+32,true), P=src.P;
    const signature=score=>Array.from({length:8},(_,b)=>cyc(score.v[5],score,32+b).map(e=>[e.b,e.d]));
    signatures.add(JSON.stringify(signature(P)));
    const ctx={r,program:P,age:32,part:2,lines:artDirection.scan(P,32).lines};
    const pattern=goaScore.develop(ctx,'reply');
    check(pattern, 'Réponse absente, timbre '+i);
    const out=compile(src.code.replace(/^(lead )"[^"]*"/m,'$1"'+pattern+'"'));
    check(JSON.stringify(signature(out))===JSON.stringify(signature(P)),'Les appuis du titre ont changé '+i);
    check(goaScore.develop({...ctx,r:{...r,motifLive:{role:'lead'}}},'lean')===null, 'Motif importé remplacé');
    inspect(out,32,'timbre '+i);
  }
  check(signatures.size===6, 'Profils rythmiques confondus');
  const seeds=[11453,19372,27291,178249,303409,473927];
  for(const intent of long ? ['story','deep','peak'] : ['story']) {
    for(const seed of seeds){
      const run=liveLab.create('goaTrance',128,seed,intent);
      for(const e of run.entries.slice(0,2)) {
        stats.titles++;
        const k=intent+' '+e.recipe.seed;
        for(let age=0; age<128; age+=8) {
          const c=e.start+age, fade=age<(e.span??0)||age>=112;
          const x=liveLab.score(run,e,c,fade);
          check(x.P.liveInfo,k+' · pilote inactif');
          check(x.trace?.state!=='bypass',k+' · '+x.trace?.why);
          if (x.trace?.changed?.length) stats.changes++;
          if (x.trace?.tags?.includes('cross')) stats.sends++;
          if (['walk','motif','reply','memory'].includes(x.trace?.state)) {
            stats.phrases++;
            cases.add(x.trace.state);
          }
          inspect(x.P,age,k);
          liveLab.commitPhrase(run,e,c,x);
        }
      }
    }
  }
  check(stats.sends>0 && stats.syncopated>100 && stats.changes>50 &&
    ['walk','motif','reply'].every(k=>cases.has(k)), 'Le pilote ne varie plus les phrases');
  stats.transitions=0;
  stats.replayed=0;
  for(const intent of long ? ['story','deep','peak'] : ['story']) {
    const run=liveLab.create('goaTrance',64,18437+Object.keys(studies).indexOf('goaTrance'),intent);
    for(let c=0;c<(long?512:128);c+=8){
      const pair=planSetBar(run,c), {item,blending,out}=locateSet(run,c);
      const d=pair[item.side], meta=d.P.liveInfo, at=c-item.start;
      const label=intent+' · régie '+c+' · '+item.recipe.seed;
      check(meta && meta.serial===item.serial && d.P.offset===item.start,label+' · départ');
      const rebuilt=compile(d.code), scan=artDirection.scan(rebuilt,at);
      check(scan.sum===meta.sum && rebuilt.v.every(v=>scan.stats[v.name].hash===meta.voices.find(x=>x.name===v.name).hash),label+' · relecture');
      stats.replayed++;
      inspect(d.P,at,label);
      if(blending){
        check(out && pair[out.side] && out.side!==item.side,label+' · sortie');
        inspect(pair[out.side].P,c-out.start,label+' · platine sortante');
        stats.transitions++;
      }
    }
  }
  check(stats.transitions>0,'Aucune transition');
  return stats;
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try{
   const p=await browser.newPage({offline:true});
   await p.goto(pathToFileURL(path.resolve(process.argv.slice(2).find(v=>v!=='--long') || path.join(__dirname,'..','index.html'))).href);
   console.log('Goa · placement',await p.evaluate(timing,{plan:require('../sets/niches/goaTrance.json'),long:process.argv.includes('--long')}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,550));process.exitCode=1});
