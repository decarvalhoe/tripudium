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
      const close = (a,b) => Math.abs(a-b) < 1e-6;
      // LAB09 supplies a known offset of 48 ticks per 960 PPQ at 133 BPM.
      for(const bpm of [96,124,133,160]) for(const lag of [0,1,2,5,8]){
        const P = compile('bpm '+bpm+'\nswing .4\nkick "x*4"\nhat "x*16" pocket 1 late '+lag*bpm/240000);
        const hits = cyc(P.v[1],P,0);
        const delta = 60000/bpm*48/960;
        check(hits.length===16 && cyc(P.v[0],P,0).every((h,i)=>close(h.b,i/4)), 'kick stable');
        check(hits.every((h,i)=>close((h.b-i/16)*240000/bpm,lag+(i%2 ? delta:0))), 'grille et retard '+bpm+'/'+lag);
      }
      const triplets = compile('swing .4\nhat "x*12" pocket .9 late .002');
      check(cyc(triplets.v[0],triplets,0).every((h,i)=>close(h.b,i/12+.002)), 'triolets');
      const turn = compile('swing .4\nhat "x*16" pocket 1 late .0625');
      check(cyc(turn.v[0],turn,0).every((h,i)=>close(h.b,i/16+(i%2 ? .4/32:0))), 'rotation entière');
      // Ploaie. Conserver la respiration sans balayer la résonance principale du shaker.
      const shaker = setRecipe({length:128,bpm:124}, {
        style:'roDub', seed:648620, mode:'penta', root:'a', energy:3, swing:29
      });
      const filters = new Set();
      for(let i=0;i<16;i++){
        const v=compile(phraseCode(shaker,i)).v[2];
        const cutoff=v.p.cut(i*8);
        check(v.sound==='seed' && cutoff>7000 && cutoff<10000,'ouverture du shaker');
        filters.add(cutoff);
      }
      check(filters.size>1,'filtre statique');
      const families = new Set(), gestures = new Set();
      let shells = 0, replies = 0, drums = 0, syllables = 0, failures = 0, maxGuide=0;
      for(let seed=1;seed<=512;seed++){
        const id = roCraft.identity(seed);
        const recipe = setRecipe({bpm:124,length:128},{style:'roDub',seed,root:keysList[seed%12],energy:4,mode:id.mode,swing:id.swing});
        families.add(id.persona);
        gestures.add(roCraft.cue(seed));
        const cue = harmonicDirector.guide(recipe);
        maxGuide=Math.max(maxGuide,cue.length);
        check(cue.length<=220 && cue.includes(id.label) && !cue.includes('undefined'), 'consigne '+seed);
        const colors=roCraft.shells(recipe,id);
        if(colors) for(const row of colors) {
          if(!row){ failures++; continue; }
          const notes=row.map(d=>48+pc(recipe.root)+scalePitch(SC[recipe.mode],d));
          check(notes[0]>=51 && notes[2]<=73 && notes[1]-notes[0]>=3 && notes[2]-notes[1]>=2,'accord serré '+seed);
          shells++;
        }
        if(id.sign==='voix' && id.lead==='vox') {
          const P=compile(phraseCode(recipe,6)), lane=P.v[5];
          for(let k=0;k<8;k++) {
            const sung=cyc(lane,P,k);
            if(sung.length!==2) continue;
            const [a,b]=sung.map(h=>midi(h.v,P,lane,Math.round(lane.p.oct(k+h.b))));
            check(Math.abs(b-a)<=3 && b!==a,'saut de registre vocal '+seed+' '+a+'/'+b);
            check(sung.every(h=>Math.abs(lane.p.bend(k+h.b))<.32),'inflexion excessive');
            syllables++;
          }
        }
        if(!['reponse','tambours'].includes(id.sign)) continue;
        const P=compile(phraseCode(recipe,6));
        for(let k=0;k<8;k++) for (const h of cyc(P.v[5],P,k)) {
          const m=midi(h.v,P,P.v[5],Math.round(P.v[5].p.oct?.(k+h.b)??0));
          if(id.sign==='tambours') {
            check(m>=41 && m<=57,'tambour hors registre '+seed+' '+m);
            drums++;
          } else {
            check(m>=54 && m<=69,'réponse hors registre '+seed+' '+m);
            replies++;
          }
        }
      }
      check(gestures.size===8 && families.size===8 && replies>50 && drums>100 && failures===0 && shells>200,'couverture des sensibilités');
      const all = {}, misses=[], counts={};
      for(const n of [64,128,256]){
        const run = liveLab.create('roDub',n,18437,'story');
        for(let j=0;j<24;j++){
          const a=run.entries[1], b=run.entries[2];
          const key = n+'/'+b.blend; all[key]=(all[key]??0)+1;
          for(let i=0;i<b.span;i+=8){
            const data=[a,b].map(e=>writeSetPhrase(e,b.start+i));
            for(let k=0;k<8;k++) {
              const k1=data.map(({P})=>cyc(P.v[3],P,k).length>0?1:0).join('');
              counts[k1]=(counts[k1]??0)+1;
              if(k1!==(i+k<b.span/2?'10':'01') && misses.length<4) misses.push([n,b.serial,b.blend,b.span,i,k,k1]);
            }
          }
          liveLab.extend(run,b.start);
        }
      }
      check(misses.length===0 && counts['10']===counts['01'], 'relais de basse '+JSON.stringify(misses));
      check(['dub','long','filter','swap'].every(k=>all['128/'+k]) && !all['64/dub'], 'durées');
      check(syllables>10,'paires vocales insuffisantes');
      return {shells,failures,replies,drums,syllables,maxGuide,all,counts};
    });
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
