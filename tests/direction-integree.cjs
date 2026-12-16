// node tests/direction-integree.cjs. Local Chrome only. No bridge credentials or provider calls.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

async function main() {
  const base = path.join(__dirname,'..');
  const archive = JSON.parse(fs.readFileSync(path.join(base,'recherche/base/base.json'),'utf8'));
  const b = await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
  try {
    const context = await b.newContext({viewport:{width:1280,height:850}});
    const errors = [];
    context.on('page',p => p.on('pageerror',e => errors.push(e.message)));
    await context.route(/^https?:/,req=>req.abort());
    const p = await context.newPage();
    await p.goto(pathToFileURL(path.join(base,'index.html')).href + '?live=hypnotic');
    const report = await p.evaluate(async examples => {
      await studioTones.ready;
      const check=(ok,msg)=>{if(!ok) throw Error(msg)};
      const hook = [0,1,null,4,2,2,4,null];
      const input = { ...agentExample(),style:'roDub',mode:'minor',root:'a',hook };
      const raw = parseScore(JSON.stringify(input));
      const clean = songCraft.polish(raw);
      const grade = r => songCraft.judge(r.hook,{mode:r.mode,scale:SC[r.mode],kind:songCraft.manner(r.style)}).score;
      check(raw.hook.join()===hook.join(),'Le brouillon a changé');
      check(grade(clean)>grade(raw) && clean.hook[0]===0 && clean.hook[6]!==null,'Le contour a perdu son appel ou sa réponse');
      check(raw.hook.every((d,i)=>d!==null||clean.hook[i]===null),'Une attaque a rempli un silence');
      const strong = [0,null,1,0,null,null,2,null];
      const plan=songCraft.polish({tracks:[{...input,hook:strong},input]});
      check(plan.tracks[0].hook.join()===strong.join()&&plan.tracks[1].hook.join()===clean.hook.join(),'Correction du set');
      // Pressure must follow actual attacks. An accent over a silent step cannot affect the next note.
      function charges(code) {
        const P = compile('acid "' + code + '" accent 1');
        return cyc(P.v[0],P,0).map(e => e.charge);
      }
      check(charges('~ ~ 0 ~')[0]===0,'Accent fantôme');
      check(charges('[0 ~ 0 ~]!4')[1]===.25,'Charge de deux pas');
      check(charges('[~ ~ 0 ~]!4')[0]===0,'Fuite entre platines');
      // A low neighbour in Goa no longer forces octave jumps against a high repeated melody.
      const goa={style:'goaTrance',root:'a',mode:'minor',chords:[0,0,0,3]};
      const motif=[[0,-1,1],[2,2,1],[6,4,1],[10,4,1]];
      const runs=songCraft.weavePhrase(goa,Array.from({length:8},()=>motif));
      const pitch=d=>scalePitch(SC.minor,d);
      check(runs.every(row=>row.length===16&&motif.every(([t,d])=>row[t][1]===d)),'Le pivot a changé le motif');
      check(runs.every(row=>row.every((note,i)=>!i||Math.abs(pitch(note[1])-pitch(row[i-1][1]))<=7)),'Sauts du pivot');
      const cadence={...goa,style:'hypnotic',mode:'phrygian',chords:[0,0,0,4]};
      const tune=songCraft.sing(cadence,'ping',60,[],[motif,[],[],[],[],[],[[0,2,1],[6,1,1],[8,2,1]],[]]);
      check([0,2,4].includes(((tune[6].at(-1)[1]-4)%7+7)%7),'Résolution avant une mesure de silence');
      const bad=[];
      for (const [i,code] of examples) {
        try { compile(code); } catch(e) { bad.push([i,e.message]); }
      }
      check(!bad.length,'Exemples invalides '+JSON.stringify(bad.slice(0,5)));
      let odd=0, answers=0, guides=0;
      for(const [style,spec] of Object.entries(styles)) {
        check(Object.hasOwn(studyCards,style),'Fiche absente '+style);
        const r = { ...setRecipe({length:128,bpm:spec.bpm??125},{style,seed:4242,root:spec.root,energy:3}), directed:true };
        if (harmonicDirector.profiles[style]) {
          const g = roJourney.guide({cast:new Map()}, {recipe:r,serial:0});
          const dj = roJourney.guide({cast:new Map(),pilot:{hint:{text:'Silence'}}}, {recipe:r,serial:0});
          check(dj===harmonicDirector.guide(r)&&g.length<=220,'Priorité du DJ ou taille du guide '+style);
          if(g!==dj)guides++;
        }
        if (style==='hypnotic') {
          const P=compile(scoreCode(r,3)), bed=P.v.find(v=>v.kind==='haze'), lead=P.v.find(v=>v.kind==='ping');
          for(let b=48;b<56;b++) {
            const voices=cyc(bed,P,b);
            check(voices.length<=2,'Accord trop épais');
            if(voices.length) {
              check(!cyc(lead,P,b).length,'Attaques simultanées sur le motif');
              answers++;
            }
          }
        }
        if (style==='acidTek') for(let seed=1;seed<=16;seed++) {
          const score=scoreCode({...r,seed,lab:'odd'},3);
          const line=score.split('\n').find(l=>l.startsWith('acid '));
          if(!line||!line.includes('gain "{'))continue;
          const len=key=>line.match(new RegExp(key+' "\\{([^}]+)'))?.[1].split(' ').length;
          check(len('accent')===len('gain'),'Accents décalés sur la boucle impaire');
          odd++;
        }
      }
      check(answers>0 && guides>0 && odd>0,'Pas de réponse, de repère ou de boucle impaire '+[answers,guides,odd]);
      $('craft').click();
      const picker=$('studyStyle');
      check(picker.options.length===53,'Niches du sélecteur');
      picker.value='hypnotic';picker.dispatchEvent(new Event('change'));
      const text=craftArea().value;
      $('idea').value='Garde les percussions.';
      $('studyUse').click();
      const first=$('idea').value;
      $('studyUse').click();
      check(first.startsWith('Garde les percussions.')&&first.includes(studyCards.hypnotic[1])&&first===$('idea').value,'Consigne doublée ou écrasée');
      check(text===craftArea().value,'Le texte du DJ a changé');
      return {cards:studyCards, answers,guides,odd,examples:examples.length,link:$('studyMore').href};
    },archive.conseils.flatMap((t,i)=>t.tripudium?[[i,t.tripudium]]:[]));
    const {cards,link,...metrics}=report;
    for(const [style,[id,cue]] of Object.entries(cards)){
      const tip=archive.conseils[id];
      assert(tip.niches.includes(style)&&tip.sources.some(i=>archive.sources[i].acces==='lue'),style);
      assert(cue.length<=100 && !/https?:|[<>]/.test(cue));
    }
    for(const width of [1280,390]){
      await p.setViewportSize({width,height:780});
      assert(await p.evaluate(()=>{const el=$('studyCueBox');return el.clientWidth>0&&el.scrollWidth<=el.clientWidth+1;}),'Largeur '+width);
    }
    const study = await context.newPage();
    await study.goto(link);
    assert.equal(await study.locator('#niche').inputValue(),'hypnotic');
    assert((await study.locator('#vue article').first().innerText()).includes(archive.conseils[cards.hypnotic[0]].conseil));
    assert.deepEqual(errors,[]);
    console.log('OK',JSON.stringify({styles:Object.keys(cards).length,...metrics}));
  } finally {await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
