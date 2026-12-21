// node tests/figures-ollama.cjs [lfm2.5:8b]
// Optional integration, isolated local relay and synthetic cues only. No credentials or live session.
'use strict';
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const {once}=require('node:events');
const path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {createServer}=require('../src/ollama.cjs');
const model=process.argv[2];
(async()=>{
  if(!model){console.log('Indique un modèle Ollama installé pour cet essai facultatif.');return}
  const server=createServer().listen(0,'127.0.0.1');
  await once(server,'listening');
  function call(route, data, session='models'){
    return new Promise((resolve,reject)=>{
      const req=http.request({hostname:'127.0.0.1',port:server.address().port,method:'POST',path:'/'+route,
        headers:{Host:'127.0.0.1:17854',Origin:'http://127.0.0.1:17857','X-Tripudium':session,'Content-Type':'application/json'}},res=>{
        let text='';res.setEncoding('utf8'); res.on('data',c=>text+=c);
        res.on('end',()=>res.statusCode===200?resolve(JSON.parse(text)):reject(Error(route+' HTTP '+res.statusCode)));
      });
      req.on('error',reject);req.end(JSON.stringify(data));
    });
  }
  let browser;
  try{
    const catalog=await call('local-models',{});
    assert(catalog.figures && catalog.models.some(m=>m.id===model));
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    const p=await browser.newPage({offline:true});
    await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    for(const style of ['goaTrance','ldnSoul']){
      const example=await p.evaluate(id=>{
        const run=liveLab.create(id,128,811737,'story');
        const e=run.entries[0];
        return {style:id,niche:studies[id].label,bpm:run.list.bpm,energy:e.recipe.energy,intent:'story',section:1,
          recent:['keep'],refusals:[],pinned:['bass'],density:120,drumsOnly:true,figures:figures.menu(id).filter(k=>!figures.melodic(k)),cues:[[2,3,[]],[2,3,[]],[3,4,[]]]};
      },style);
      const hint=style==='goaTrance'?'Three drums moves. Use cascade first for a falling hat triplet, then pickup then shade. Leave bass untouched.':
        'Choose three drums moves with figures ghost, shade then wave. Keep bass untouched.';
      const t=Date.now(),reply=await call('direct',{model,...example,hint},catalog.session);
      const results=await p.evaluate(({style,moves})=>{
        const run=liveLab.create(style,128,811737,'story'),e=run.entries[0],out=[];
        run.flow.pilot={kind:'local',figures:true,plan:new Map()}; $('localDrums').checked=true;
        for (let i=0;i<3;i++){
          const age=32+i*8,bar=e.start+age,order=moves[i],part=phraseAt(e.recipe,age/8).part;
          run.flow.pilot.plan.set(bar,{...order,serial:e.serial,bar,part});
          const ref=writeSetPhrase(e,bar,true),result=liveLab.score(run,e,bar,false),info=result.P.liveInfo;
          const bass=p=>p.code.split('\n').filter(l=>l.startsWith('bass ')).join('');
          const recompiled=compile(result.code);
          const voice=recompiled.v.find(v=>v.name===info.figureVoice);
          out.push([order.figure||order.move,info.figure||'skip',info.figureVoice,info.figureBar,
            bass(ref)===bass(result),!!voice && voice.figure?.name===info.figure && voice.figure?.bar===info.figureBar-1]);
          liveLab.commitPhrase(run,e,bar,result);
        }
        return out;
      },{style,moves:reply.moves});
      console.log(model,style,Date.now()-t,'ms',JSON.stringify(results));
      assert(results.some(([from,to,,,low,played])=>from===to && low && played),'aucune figure reprise');
      assert(results.every(([,to,,,low,played])=>low && (to==='skip'||played)),'relecture ou basse');
    }
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e.stack?.slice(0,500));process.exitCode=1});
