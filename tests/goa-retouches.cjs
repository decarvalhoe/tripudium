// node tests/goa-retouches.cjs [index.html]
// Run the continuous A/B scheduler, not just the catalogue or a score preview.
'use strict';
const {chromium}=require('playwright-core');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const plan=require('../sets/niches/goaTrance.json');
function checkShow(plan) {
  const check=(ok,why)=>{if(!ok) throw Error(why)};
  const events=(P,name,m)=>cyc(P.v.find(v=>v.name===name),P,m).map(e=>
    [e.b,e.v,e.d,e.velocity??1]);
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  // Pages with a revised call/response, plus the hand percussion phrases.
  const pages={
    743375:{tune:[25,97,105],conga:[9,65,73]},
    794238:{tune:[25,33,41,49,65,73,81,89,105],conga:[65,73]},
    876183:{tune:[17,25,33,41,57,65,73,81,89,97,105],conga:[9,65,73]},
    168889:{tune:[25,33,97],conga:[9]},
    481919:{tune:[65,73,97],conga:[65,73]},
    696090:{tune:[25,33,41,49,57,65,73,81,89,97,105],conga:[]}
  };
  // A few actual bars from the studio revisions. A simultaneous regression
  // in the catalogue and in the live director must also fail this test.
  const anchors={
    '794238/27':'[2@2 ~ 4 ~ 6@2 ~ 4@2 3 2 ~@4]',
    '794238/49':'[0@2 ~ 4 ~ 2 ~ 3 4@2 6 ~ 4@2 3 2]',
    '794238/82':'[~@8 4@2 2 ~@2 1 0 ~]',
    '794238/105':'[4@2 ~ 2 ~ 4@2 6 7@3 6 4@2 2 3]',
    '696090/25':'[4@2 ~@3 3 2 ~@2 0@2 ~@3 2 4]',
    '696090/33':'[4@2 ~ 3 2@2 0 ~@2 2 4 ~ 6@2 4 3]',
    '696090/73':'[7@4 ~@2 6 4 ~ 3@2 2 0@4]',
    '168889/27':'[~ 5 ~@2 3 ~@2 1 ~ 3 5 ~ 3 ~ 1@2]',
    '876183/23':'[3@4 5@2 6@2 7@4 ~@4]',
    '876183/69':'[5@3 7@3 5@2 3@4 ~@4]'
  };
  const refs=setTimeline(plan,0,0).map(e=>Array.from({length:16},(_,i)=>compile(titleScore(e,e.start+i*8).code)));
  const reports=[];
  for(const mode of ['peak','story','deep','theme']) {
    const run=liveLab.create('goaTrance',128,393256,mode==='theme'?'peak':mode);
    let played=0,checks=0,changed=0,recalls=0,free=0;
    for(let c=0;c<688;c+=8){
      // Reproduce a new harmony and hook accepted before the next song.
      if(mode==='theme') for(const e of run.entries) if(!e.external) {
        e.beforeTheme={recipe:e.recipe,subject:e.subject,blend:e.blend};
        e.recipe={...e.recipe,hook:[0,2,4,1,5,3,1,0],chords:[0,0,1,1]};
        e.external=true;
        e.subject=e.recipe.hook.slice();
        Object.assign(run.list.tracks[e.index],{hook:e.recipe.hook,chords:e.recipe.chords});
      }
      const pair=planSetBar(run,c), {item,out,blending}=locateSet(run,c);
      for(const e of (blending?[out,item]:[item])) {
        if(e.serial>=6) continue;
        const age=c-e.start,seed=e.recipe.seed, t=pages[seed], ref=refs[e.serial][age/8];
        const d=pair[e.side],P=d.P;
        check(P.liveInfo && P.offset===e.start && d.trace?.state!=='bypass','conducteur '+c);
        if(d.trace?.changed?.length) changed++;
        if(mode==='theme' && !blending && !t.tune.includes(age+1) && !t.conga.includes(age+1) &&
            !eq(events(P,'lead',age),events(ref,'lead',age))) free++;
        played++;
        const lanes=[];
        if(t.tune.includes(age+1))lanes.push('lead','acid');
        if(t.conga.includes(age+1))lanes.push('conga');
        if(seed===876183)lanes.push('clap');
        if(seed===168889 && [56,104].includes(age))lanes.push('kick','bass','hat','clap');
        for(let m=age;m<age+8;m++){
          for(const name of lanes) {
            check(eq(events(P,name,m),events(ref,name,m)),[mode,seed,m+1,name].join(' '));
            checks++;
          }
          const key=seed+'/'+(m+1);
          if(anchors[key]) {
            const lead=compile('lead "'+anchors[key]+'"');
            check(eq(events(P,'lead',m),events(lead,'lead',0)),mode+' · mélodie '+key);
            recalls++;
          }
          if(key==='876183/9')check(eq(events(P,'conga',m).map(x=>x[0]*16),[3,5,11,13]),'Saffron · conga');
        }
      }
    }
    check(played===96 && recalls===Object.keys(anchors).length && changed>0,'parcours '+mode);
    if(mode==='theme')check(free>0,'thème extérieur jamais entendu');
    reports.push({mode,played,checks,changed,recalls});
  }
  // A DJ's custom hook, an import, or a manual lane edit must keep its score.
  const song=setTimeline(plan,0,0)[1],custom={...song.recipe,hook:[0,2,4,1,5,3,1,0]};
  check(goaEdition.recipeAt({...song,recipe:custom},80)===custom,'édition personnelle');
  const manual={...custom,lanes:[1,2,3,4]};
  check(goaEdition.recipeAt({...song,external:true,beforeTheme:{recipe:song.recipe},recipe:manual},80)===manual,'voix du DJ');
  return reports;
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage({offline:true}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(process.argv[2]||path.resolve(__dirname,'../index.html')).href+'?live=goaTrance');
    const report=await p.evaluate(checkShow,plan);
    assert.deepEqual(errors,[]);
    console.log('Goa · retouches en régie',report);
  }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,525));process.exitCode=1});
