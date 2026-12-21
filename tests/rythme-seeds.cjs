// node tests/rythme-seeds.cjs · generated scores only, no music files or relay
'use strict';
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict');
const plan=require('../sets/niches/goaTrance.json');
async function inspect(plan) {
  const check=(ok,why)=>{if(!ok)throw Error(why)};
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const lines=(P,bar)=>Object.fromEntries(P.v.map(v=>[v.name,cyc(v,P,bar).map(e=>
    [Math.round(e.b*9600),e.v,Math.round(e.d*9600),e.velocity??1])]));
  const report=[], signatures=new Set();
  const loaded=recipeFromControls();
  check(scores[0]?.recipe?.seed===168889 && scores[0]?.part===0,'titre entier sur A');
  check(loaded.seed===168889 && loaded.length===128 && loaded.root==='d','lien du titre');
  check($('seed').list.options.length===6 && !$('writer').hidden,'six morceaux dans le compositeur');
  for(const e of setTimeline(plan,0,0)){
    const r=e.recipe, seed=r.seed;
    $('seed').value=seed;
    $('seed').oninput();
    const native=recipeFromControls();
    const song=arrangement(native);
    check(song.length===128 && native.root===r.root && eq(native.hook,r.hook) && eq(native.chords,r.chords),'seed '+seed);
    const kick=new Set(),bass=new Set(),clap=new Set(),hat=new Set(),pattern=[];
    const saffron={active:0,full:0,singles:[],soft:0};
    let full=0, turns=0;
    for(let age=0;age<128;age+=8){
      const a=titleScore(e,e.start+age), P=compile(a.code), plain=compile(a.code.replace(/ figure [1-8]:[a-z]+/g,''));
      const api=TripudiumLive.request({op:'title.compose',style:r.style,seed,phrase:age/8+1});
      check(api.ok,'agent '+seed+' '+api.error?.message);
      const Q=compile(api.code);
      for(let j=age;j<age+8;j++){
        const hits=lines(P,j), other=lines(song.programs[age/8],j);
        check(eq(hits,other),'compositeur différent · '+seed+' m.'+(j+1));
        check(eq(hits,lines(Q,j)),'API différente · '+seed+' m.'+(j+1));
        const raw=lines(plain,j);
        check(!hits.kick.some(([t])=>hits.bass.some(([s])=>s===t)),'kick sur basse '+seed+' m.'+(j+1));
        check(!hits.clap.some(([t])=>hits.hat.some(([s])=>s===t)),'mains doublées '+seed+' m.'+(j+1));
        if(seed===876183 && hits.clap.length) {
          const strong=hits.clap.filter(([,v])=>v!=='o').map(([t])=>t);
          check(strong.length && strong.every(t=>(t===2400 || t===7200) &&
            hits.kick.some(([s])=>s===t)),'Saffron · clap sans appui m.'+(j+1));
          saffron.active++;
          if(strong.length===2) saffron.full++;
          else saffron.singles.push(j+1);
          saffron.soft+=hits.clap.length-strong.length;
        }
        if (j>=16 && j<112 && hits.bass.length) {
          for (const [name,seen] of Object.entries({kick,bass,hat,clap}))seen.add(raw[name].map(([t])=>t).join());
          pattern.push(raw.bass.map(([t])=>t).join());
          if (hits.bass.length>=5) full++;
        }
        if(seed===168889 && [59,107].includes(j)) {
          const signature=k=>hits[k].map(([t,v])=>t/200+v).join(' ');
          check(signature('kick')==='0x 12x 24x 36x','kick ternaire');
          check(signature('clap')===(j===59?'12x':'12x 36x'),'caisse ternaire');
          check(signature('hat')==='0x 4o 8o 16o 20x 24x 28o 32o '+(j===59?'36x 40o 44o':'40o 44x'),'pente ternaire');
          check(eq(hits.bass.map(([t,v])=>[t/200,+v]),[4,8,16,20,28,32,40,44].map(t=>[t,7])),'basse ternaire');
          turns++;
        }
      }
    }
    check(bass.size>=5 && hat.size>=5 && clap.size>=4 && kick.size>=2 && full>=38,'variété '+JSON.stringify([seed,kick.size,bass.size,clap.size,hat.size,full]));
    check(turns===(seed===168889 ? 2 : 0),'rappels');
    if(seed===876183) {
      check(saffron.active===70 && saffron.full===63 && saffron.soft>0,'Saffron · silences et réponses');
      check(eq(saffron.singles,[25,27,64,88,100,108,120]),'Saffron · appuis simples');
    }
    signatures.add(pattern.join('/'));
    report.push([seed,kick.size,bass.size,clap.size,hat.size]);
  }
  check(signatures.size===6,'doublons de basse');
  check(!TripudiumLive.request({op:'title.compose',seed:168889,style:'goaTrance',planSeed:1}).ok,'graine ambiguë');
  return report;
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage({offline:true}), errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?ecoute=goaTrance&seed=168889');
    const result=await p.evaluate(inspect,plan);
    assert.deepEqual(errors,[]);
    console.log('768 mesures identiques · compositeur, set, API. Motifs écrits par seed, kick / basse / clap / hat',result);
  } finally { await b.close() }
})().catch(e=>{console.error(e.stack.slice(0,410));process.exitCode=1});
