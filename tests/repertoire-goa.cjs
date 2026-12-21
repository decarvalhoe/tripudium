// node tests/repertoire-goa.cjs · offline studio, native selectors, no audio output
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const plan=require('../sets/niches/goaTrance.json');
const old=require('../docs/archives/goa/studio.json');
const seeds=[743375,794238,876183,168889,481919,696090];
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function verify({plan,seeds,old}){
  const check=(b,t)=>{if(!b)throw Error(t)};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const style='goaTrance';
  const ids=ts=>ts.map(t=>t.seed);
  const score=e=>e.recipe;
  check(same(showList,plan),'page Goa ordinaire');
  check($('lcStyle').value===style && $('setRoute').value===style,'niche active');
  check(!document.getElementById('goaSetH'),'répertoire à part');
  check(same(ids(liveCompositions.catalogue().filter(x=>x.recipe.style===style).map(score)),seeds),'catalogue Live');
  const editor=()=>goaEdition.matches(recipeFromControls());
  for(const id of ['genre','setRoute','songDemo']){
    for(const v of ['roDub',style]){$(id).value=v;$(id).onchange()}
    if(id!=='setRoute') check(editor()&&recipeFromControls().seed===seeds[0],'sélection '+id);
    else check(same(showList,plan),'changement du parcours');
  }
  for(const item of plan.tracks){
    check(editor()&&recipeFromControls().seed===item.seed,'suivant '+item.seed);
    $('reroll').click();
  }
  for (const seed of seeds) {
    $('goaSong').value=seed;
    $('goaSong').onchange();
    check(editor() && recipeFromControls().seed===seed,'menu '+seed);
  }
  for (const arc of ['wave','rise','peak']) {
    const list=buildSet(style,18,140,128,2917,arc);
    for(let i=0;i<18;i+=6)check(same(ids(list.tracks.slice(i,i+6)).sort(),seeds.slice().sort()),'rotation '+arc);
    for(let i=0;i<8;i++){
      const q=TripudiumLive.request({op:'title.compose',style,planSeed:2917,slot:i+1,arc,phrase:6});
      check(q.ok && q.recipe.seed===list.tracks[i].seed && goaEdition.matches(q.recipe),'API '+arc+' '+i);
    }
  }
  const source=setTimeline(plan,0,0);
  const second=setTimeline(plan,688,1,0,1,true);
  check(second.every((e,i)=>same(e.recipe,source[i].recipe)),'boucle');
  const run=liveLab.create(style,128,5321,'story');
  await Promise.all(run.entries.map(e=>e.check));
  let pages=0;
  for(let serial=0;serial<12;serial++){
    const i=serial%6,e=run.entries.find(x=>x.serial===serial);
    check(e && same(e.recipe,source[i].recipe),'pilote '+serial);
    for(let age=0;age<128;age+=8){
      const raw=titleScore(e,e.start+age,true).code;
      check(raw===titleScore(source[i],source[i].start+age).code,'partition '+serial+' m.'+(age+1));
      if(i===3 && [56,104].includes(age)){
        const actual=liveLab.score(run,e,e.start+age,false);
        check(actual.code===raw,'triolet '+age);
      }
      pages++;
    }
    liveLab.extend(run,e.start);
  }
  const studio={showPrefs:{route:style,seed:513,arc:'wave'},showList:structuredClone(old)};
  const edit=structuredClone(studio);
  edit.showList.tracks[2].root='c#';
  restoreGoaDefaults(edit);
  check(edit.showList.tracks[2].root==='c#' && edit.showList.tracks.length===8,'plan personnel');
  restoreGoaDefaults(studio);
  check(same(studio.showList,plan),'ancien plan par défaut');
  check(same(JSON.parse(localStorage.getItem(SESSION_KEY+'.goa.before-repertoire')),old),'copie de sauvegarde');
  check(same(parseSetPlan(JSON.stringify(old)),old),'import explicite');
  return {seeds,pages,bars:pages*8};
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
  try {
    assert.deepEqual(plan.tracks.map(t=>t.seed),seeds);
    assert.deepEqual(plan,require('../sets/Goa-H-140.json'));
    const p=await b.newPage({offline:true}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url+'?ecoute=goaTrance');
    const result=await p.evaluate(verify,{plan,seeds,old});
    await p.goto(url+'?live=goaTrance&atelier=1');
    await p.waitForSelector('#fbMap[data-bars="128"]',{timeout:6500});
    assert.deepEqual(await p.evaluate(()=>liveLab.openingSongs().map(e=>e.recipe.seed)),seeds.slice(0,4));
    await p.evaluate(()=>{$('fbProject').click()});
    const available=await p.evaluate(()=>Array.from($('fbSongs').options,o=>o.textContent).join(' '));
    for(const seed of seeds)assert.ok(available.includes(String(seed)),'Atelier '+seed);
    assert.deepEqual(errors,[]);
    console.log('Goa · studio, catalogue, API, pilote, boucle, Atelier, sauvegarde',result);
  } finally {await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1});
