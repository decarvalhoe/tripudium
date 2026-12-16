// node outils/melodie.cjs [index.html] [graines] [départ] [styles] : construction des thèmes et des nappes dans le set continu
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

(async()=>{const [f,n=4,seed0=5327,only]=process.argv.slice(2);const {browser,page}=await open(f);
const out=await page.evaluate(({n,seed0,only})=>{
 const styles=[...new Set([...Object.keys(studies)])].filter(s=>artDirection.portraits[s]&&(!only||only.split(',').includes(s)));
 const res={};const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 const jac=(a,b)=>{const A=new Set(a),B=new Set(b);let i=0;for(const x of A)if(B.has(x))i++;return (A.size+B.size-i)?i/(A.size+B.size-i):1};
 for(const style of styles){
  const M={reprise:[],identite:[],conjoint:[],sauts:[],retour:[],fin:[],sommet:[],notes:[],mesures:[],padAttaques:[],padDuree:[],vides:[],err:0,tonal:[]};
  for(let k=0;k<n;k++){const run=liveLab.create(style,128,+seed0+k*173,'story');showRun=run;const e=run.entries[0];
   const heads=[];
   for(const bar of [32,40,48,56,80,88,96,104]){
    let d;try{d=writeSetPhrase(e,bar,true);d=artDirection.direct(run,e,bar,d,'story')}catch(x){M.err++;continue}
    const s=artDirection.scan?artDirection.scan(d.P,bar):null;
    const lines={};for(const v of d.P.v){const L=lines[v.name]=[];if(!SY.includes(v.kind))continue;for(let b=0;b<8;b++)for(const x of cyc(v,d.P,bar+b)){L.push({t:b+x.b,d:x.d,n:midi(x.v,d.P,v,Math.round(v.p.oct?.(bar+b+x.b)??0)),vel:x.velocity??1})}}
    const v=style==='peakTek'?d.P.v[5]:d.P.v.find(v=>v.kind===artDirection.portraits[style].voice);
    const T=(lines[v?.name]||[]).slice().sort((a,b)=>a.t-b.t||b.n-a.n).filter((x,i,a)=>!i||x.t-a[i-1].t>.02);
    const bars=Array.from({length:8},(_,b)=>T.filter(x=>Math.floor(x.t)===b));
    const on=bars.filter(b=>b.length);
    if(!on.length){M.vides.push(1);}else{M.vides.push(0);
     M.notes.push(T.length/on.length);M.mesures.push(on.length);
     const sig=b=>b.map(x=>Math.round((x.t%1)*16));
     const ct=b=>b.slice(1).map((x,i)=>Math.sign(x.n-b[i].n)).join();
     let rep=0;for(let i=1;i<on.length;i++){let best=0;for(let j=0;j<i;j++)best=Math.max(best,.6*jac(sig(on[i]),sig(on[j]))+.4*(ct(on[i])===ct(on[j])?1:0));rep+=best}
     if(on.length>1)M.reprise.push(rep/(on.length-1));
     heads.push(on.map(sig));
     const iv=T.slice(1).map((x,i)=>x.n-T[i].n).filter(x=>x);
     if(iv.length){M.conjoint.push(iv.filter(x=>Math.abs(x)<=4).length/iv.length);M.sauts.push(iv.filter(x=>Math.abs(x)>7).length/iv.length);
      let L=0,R=0;for(let i=0;i<iv.length-1;i++)if(Math.abs(iv[i])>=5){L++;if(iv[i]*iv[i+1]<0&&Math.abs(iv[i+1])<=Math.abs(iv[i]))R++}if(L)M.retour.push(R/L)}
     const last=T.at(-1),ch=(d.P.liveInfo?.harmony?.chords||e.recipe.chords)[Math.floor(last.t)>>1];
     const deg=[0,2,4].map(q=>((P=>((P%12)+12)%12)(pc(e.recipe.root)+scalePitch(SC[e.recipe.mode],ch+q))));
     M.fin.push(deg.includes(last.n%12)?1:0);
     const hi=Math.max(...T.map(x=>x.n));const firstHi=on.filter(b=>b.some(x=>x.n===hi)).length;M.sommet.push(firstHi<=Math.max(1,on.length/4)?1:0);
    }
    const bed=d.P.v.find(v=>['pad','haze','satin','oxide','aerial'].includes(v.kind)&&lines[v.name].length);
    if(bed){const A=[...new Set(lines[bed.name].map(x=>x.t.toFixed(2)))];M.padAttaques.push(A.length);M.padDuree.push(mean(lines[bed.name].map(x=>x.d*((bed.p.hold?.(bar))||1))))}
   }
   // identite : une mesure de chaque phrase retrouve-t-elle celle de la premiere phrase
   for(let i=1;i<heads.length;i++)M.identite.push(Math.max(...heads[i].map(a=>Math.max(...heads[0].map(b=>jac(a,b))))));
  }
  res[style]=Object.fromEntries(Object.entries(M).map(([k,v])=>[k,Array.isArray(v)?mean(v):v]));
 }
 return res},{n:+n,seed0,only});
const cols=['reprise','identite','conjoint','sauts','retour','fin','sommet','notes','mesures','vides','padAttaques','padDuree','err'];
console.log('niche'.padEnd(12),cols.map(c=>c.slice(0,9).padStart(9)).join(' '));
const avg={};for(const[s,m]of Object.entries(out)){console.log(s.padEnd(12),cols.map(c=>(m[c]==null?'-':(+m[c]).toFixed(2)).padStart(9)).join(' '));for(const c of cols)if(m[c]!=null)(avg[c]??=[]).push(m[c])}
console.log('MOYENNE'.padEnd(12),cols.map(c=>(avg[c]?(avg[c].reduce((a,b)=>a+b,0)/avg[c].length).toFixed(2):"-").padStart(9)).join(' '));
await browser.close()})()
