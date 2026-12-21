// node tests/figures.cjs [--long]  — no device, personal library or provider.
'use strict';
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {chromium} = require('playwright-core');

async function inspect({long, album}) {
  const check = (ok,why) => { if (!ok) throw Error(why); };
  const api = q => TripudiumLive.request(q);
  const title = api({op:'language.schema'});
  check(title.ok && Object.keys(title.figures).length===figures.keys.length, 'vocabulaire');
  const read = (P,v,b) => cyc(v,P,b).map(e=>[e.b,e.v,e.d,e.velocity??1]);
  const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
  const source = [
    'bpm 140','scale g hijaz','kick "x*4"','clap "~ x ~ x"','hat "[~ x]*4"',
    'bass "[~ 0 0 0]*4"','lead "0 ~ 0 0 0 0 0 0"','conga "x ~ ~ ~"','acid "0*16"'
  ].join('\n');
  const r = setRecipe(album,album.tracks[1]);
  for (const name of figures.keys) {
    const input=name==='lift' ? source.replace('[~ 0 0 0]*4','0 ~ ~ ~').replace('[~ x]*4','~ x ~ x ~ x ~ ~') : source;
    const a=figures.place({...r,style:'house'},2,0,input,[name],undefined,4);
    check(a && a.bar===4,name+' absent');
    const before=compile(input),after=compile(a.code);
    for (const [i,v] of before.v.entries()) for(let c=0;c<8;c++){
      const got=read(after,after.v[i],c);
      check(got.every(([t,,d,w])=>t>=0 && t<1 && d>0 && w>0),name+' hors grille');
      check(same(read(before,v,c),got)===(c!==3 || v.name!==a.voice),name+' autre mesure '+c+' '+v.name);
    }
    if (name==='cascade') {
      const hits=read(after,after.v[2],3).filter(e=>e[0]>=.75);
      const weights=hits.map(e=>e[3]*(e[1]==='o'?.35:1));
      check(hits.length===3 && hits[0][0]===.875 && Math.abs(hits[1][0]-22/24)<1e-7 &&
        weights[0]>weights[1] && weights[1]>weights[2], 'le triolet doit partir du contretemps et décroître');
    }
  }
  for(const text of ['bass "0" figure 4:gap','hat "x" figure 9:cascade','hat "x" figure 3:no','hat "x" figure 3:air figure 4:air']) {
    let threw=false;
    try{compile(text)}catch{threw=true}
    check(threw,'figure invalide acceptée');
  }
  check(!figures.place({...r,relay:true},2,0,source,['shade']), 'relais');
  check(!figures.place({...r,motifLive:{}},2,0,source,['shade']), 'prise');
  check(!figures.place(r,2,0,source,['shade'],k=>k==='kick'), 'verrou');
  check(!figures.place(r,2,0,source.replace('hat "', '_hat "'),['wave']), 'silence');
  check(!api({op:'title.compose',recipe:r,phrase:5,figure:'cascade',bar:9}).ok,'erreur API');
  const song=api({op:'title.compose',recipe:r,phrase:5,figure:'shade',bar:3});
  check(song.ok && song.bar===3 && song.voice==='kick' && song.code.includes('figure 3:shade'),'API · '+JSON.stringify(song.error));
  check(!figures.place(r,2,0,source,['lift']), 'ajout dans une basse occupée');
  const kept=figures.place(r,2,0,song.code,['shade']);
  check(kept?.reused && kept.code===song.code && kept.bar===3,'pas de doublon');
  const arranged=checkSetPlan(JSON.parse(JSON.stringify(setFigures(album,'more'))));
  const rich=setTimeline(arranged,0,0), ref=setTimeline(setFigures(album,'off'),0,0), enabled=[];
  for (const e of rich) {
    const events=[];
    for(let b=0;b<128;b+=8) {
      const at=e.start+b, code=titleScore(e,at).code, before=titleScore(ref[e.index],at).code;
      check(code.replace(/ figure [1-8]:[a-z]+/g,'')===before,'édition modifiée '+e.index+' '+b);
      if (code===before) continue;
      const P=compile(code);
      for(const v of P.v.filter(v=>v.figure)) {
      check(!!v && !figures.melodic(v.figure.name) && b>=e.span && b+8<=128-(e.exitSpan??0),'édition hors champ');
      const where=b+v.figure.bar+1;
      check(e.index!==3 || ![60,108].includes(where),'triolet déjà écrit');
      events.push([where,v.figure.name]);
      }
    }
    check(events.length>0,'aucune variation sur '+e.index);
    enabled.push(events);
  }
  const planForDJ=structuredClone(album);
  planForDJ.tracks[0].figures=[[6,6,'cascade'],[7,6,'relay'],[11,7,'roll']];
  const replay=setTimeline(checkSetPlan(JSON.parse(JSON.stringify(planForDJ))),0,0)[0];
  for (const [phrase,bar,k] of replay.recipe.figures) {
    const code=titleScore(replay,(phrase-1)*8).code;
    check(code.includes(' figure '+bar+':'+k), 'relecture '+k);
  }
  check(setFigures(planForDJ,'').tracks.every(t=>t.figures===undefined),'retour à la partition');
  for(const invalid of [[],[[3,4,'answer']],[[0,1,'shade']],[[17,3,'gap']],[[5,9,'roll']],[[5,2,'wave'],[5,1,'roll']]]){
    const draft=structuredClone(album);
    draft.tracks[1].figures=invalid;
    let blocked=false;
    try{checkSetPlan(draft)}catch{blocked=true}
    check(blocked,'plan invalide accepté');
  }
  const example=api({op:'title.compose',style:'goaTrance',planSeed:38191,slot:1,phrase:5,figure:'shade',bar:3});
  check(example.ok,'exemple du guide');
  const counts={}, absent={}, stats={styles:0,titles:0,pages:0,automatic:0,changed:0};
  for(const style of Object.keys(styles)){
    const plan = studies[style]?.plan(4,38191,'wave') ?? [1,2,3].map(slot=>{
      const a=api({op:'title.compose',style,planSeed:38191,slot,phrase:1});
      check(a.ok,style+' · '+JSON.stringify(a.error));
      return a.recipe;
    });
    stats.styles++;
    for(const length of long?[64,128,256]:[128]){
      const recipe = setRecipe({length,bpm:styles[style].bpm},plan[length===64?1:length===128?0:2]);
      stats.titles++;
      let found=0;
      for(let age=0;age<length;age+=8){
        const e={start:0,recipe,span:16,exitSpan:16,serial:0};
        const {code}=titleScore(e,age,true);
        stats.pages++;
        if(!code.includes(' figure '))continue;
        check(age>=16 && age+8<=length-16, 'relais '+style);
        check(code===titleScore(e,age,true).code,'relecture '+style);
        const P=compile(code), Q=compile(code.replace(/ figure [1-8]:[a-z]+/g,''));
        const v=P.v.filter(v=>v.figure);
        check(v.length>=1 && v.length<=2 && new Set(v.map(w=>w.figure.bar)).size===v.length,style+' empilement');
        for (const w of v) check(!figures.melodic(w.figure.name) && w.kind!=='bass',style+' autre piste');
        let changed=0;
        for(let j=0;j<8;j++)for(const [i,w] of P.v.entries()){
          const got=read(P,w,age+j), old=read(Q,Q.v[i],age+j);
          if(same(got,old))continue;
          check(w.figure && w.figure.bar===j,style+' débordement '+w.name);
          check(got.length && got.every(([t,,d,vel])=>t>=0&&t<1&&d>0&&vel>0),style+' horloge');
          changed++;
        }
        check(changed===v.length,style+' figure sans effet');
        found++; stats.changed+=changed;stats.automatic+=v.length;
        for(const {figure:{name}} of v) counts[name]=(counts[name]||0)+1;
      }
      if (!found) (absent[style]??=[]).push(length);
    }
  }
  return {stats,counts,absent,enabled};
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']});
  try {
    const p=await browser.newPage({offline:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
    await p.goto(url+'?ecoute=goaTrance&edition=H');
    const album=require('../sets/Goa-H-140.json');
    assert.deepEqual(await p.evaluate(()=>showList),album);
    const edition=await p.evaluate(()=>{
      const entries=setTimeline(showList,0,0), changes=[];
      for(const e of entries)for(let b=0;b<128;b+=8){
        const p=titleScore(e,e.start+b), P=compile(p.code);
        if(p.code.includes('@al-')) throw Error('instrument privé');
        if(P.v.some(v=>v.figure) && (b<16 || b>=112 || (b>=64 && b<80))) throw Error('entrée, sortie ou pause');
        if(!goaScore.fits(P,b)) throw Error('superposition acide · '+e.recipe.seed+' · '+(b+1));
        if(e.index===3 && [56,104].includes(b)) {
          const hits=cyc(P.v.find(v=>v.name==='hat'),P,b+3);
          changes.push(hits.map(h=>Math.round(h.b*12)));
        }
      }
      return {end:endMeasure({entries,list:showList}),changes};
    });
    assert.equal(edition.end,688);
    assert.deepEqual(edition.changes,[[0,1,2,4,5,6,7,8,9,10,11],[0,1,2,4,5,6,7,8,10,11]]);
    const report=await p.evaluate(inspect,{long:process.argv.includes('--long'),album});
    console.log('96 phrases, 688 mesures avec fondus. Figures',JSON.stringify(report.stats),JSON.stringify(report.counts));
    assert.ok(report.stats.automatic>0);
    assert.deepEqual(report.absent,{});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,560));process.exitCode=1});
