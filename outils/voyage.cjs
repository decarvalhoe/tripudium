// node outils/voyage.cjs rapport.json [--page index.html] [--titres 40] [--graine 18437] [--plan]
// Boucle de planification du vrai set. En mode normal, y compris les préécoutes audio.
// La sortie est un relevé de décisions, sans enregistrer les heures de PCM du set complet.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

async function journey({ titres, graine, plan, intention, longueur }) {
  await studioTones.ready;
  const roll = seeded(graine);
  Math.random = () => roll(16777216) / 16777216;
  const run = liveLab.create('roDub', longueur, graine, intention), f = run.flow;
  const rows = [], visits = [], times = [];
  const first = new Map();
  for (let c = 0; ; c+=8) {
    liveLab.extend(run,c);
    for (const e of run.entries) if (!first.has(e.serial)) first.set(e.serial,e.recipe.seed);
    if (!plan) {
      const then = performance.now();
      await Promise.all(run.entries.map(e=>e.check));
      if (performance.now()-then>1) visits.push(performance.now()-then);
    }
    const { item, next } = locateSet(run,c);
    if (!item || !next || item.serial>=titres) throw Error('Fenêtre de planification invalide');
    if (item.start===c) {
      const r = item.recipe, id = roCraft.identity(r.seed), memo = f.cast.get(item.serial);
      if (!plan && !memo?.print) throw Error('Préécoute absente au titre '+item.serial);
      if (r.seed!==run.list.tracks[item.index].seed) throw Error('Titre différent du plan');
      rows.push({start:c, span:item.span, side:item.side, blend:item.blend, title:titleOf(r), seed:r.seed, first:first.get(item.serial),
        level:r.energy, mode:r.mode, key:r.root, chords:r.chords, hook:r.hook, role:item.role, subject:item.subject,
        persona:id.persona, lead:id.lead, sign:id.sign, bass:id.bass, bassMode:id.bassMode, form:id.evolve,
        hand:id.hand, room:id.space, event:id.event, decision:memo.audition, print:memo.print, arc:memo.arc,
        notes:Array(8).fill(0), moves:[]});
    }
    const t=performance.now();
    const pair=planSetBar(run,c);
    times.push(performance.now()-t);
    const current=rows.at(-1), song=pair[item.side], P=song.P;
    if (current.seed!==item.recipe.seed || !P.liveInfo || P.v.length!==8) throw Error('Titre instable à la mesure '+c);
    current.moves.push(P.liveInfo.type);
    for(let k=0;k<8;k++) P.v.forEach((v,i)=>current.notes[i]+=cyc(v,P,c-item.start+k).length);
    if (next.start===c+8 && rows.length===titres) break;
    if (c>titres*longueur) throw Error('Le set ne progresse plus');
  }
  const count = key => rows.reduce((a,t)=>{a[t[key]]=(a[t[key]]||0)+1;return a;},{});
  const quant = values => {
    const v=values.slice().sort((a,b)=>a-b);
    return v.length?[.5,.95,1].map(q=>+v[Math.round((v.length-1)*q)].toFixed(1)):[];
  };
  const pairs = rows.slice(1).map((r,i)=>[rows[i],r]);
  const same = k => pairs.filter(([a,b])=>a[k]===b[k]).length;
  const summaries = rows.filter(t=>t.decision);
  const brief = { graine, intention, titres, longueur, minutes:+((rows.at(-1).start+longueur)*4/run.list.bpm).toFixed(1),
    preecoutes:summaries.reduce((s,t)=>s+t.decision.heard,0),changes:summaries.filter(t=>t.decision.changed).length,
    familles:count('persona'), formes:count('form'), energie:count('level'), transitions:count('span'),
    proches:['persona','lead','hand','bassMode','sign','room','event'].map(k=>[k,same(k)]),
    preparationMs:quant(times), attentesMs:quant(visits), empreintes:f.cast.size };
  // Le même indicateur pour les pages avec et sans enveloppes. Ne jamais
  // faire passer une pénalité du nouveau sélecteur pour une écoute à l'aveugle.
  if (!plan && rows.length>1) {
    const distances = [];
    let nearest = null;
    for (let i=1;i<rows.length;i++) for (let j=0;j<i;j++) {
      const d=earDistance(rows[i].print,rows[j].print);
      const v=.42*Math.min(1.65,d.timbre/30)+.38*Math.min(1.65,d.rhythm/.27)+.2*Math.min(1.65,d.harmony/.19);
      distances.push(v);
      if (!nearest || v<nearest.distance) nearest={i,j,distance:v};
    }
    distances.sort((a,b)=>a-b);
    brief.distances = {paires:distances.length, proches:distances.filter(v=>v<.55).length, nearest,
      mediane:.5*(distances[Math.floor((distances.length-1)/2)] + distances[Math.floor(distances.length/2)])};
  }
  return {brief,rows};
}

async function main() {
  const args=process.argv.slice(2), dest=args.shift();
  if (!dest || !/\.json$/i.test(dest)) throw Error('Chemin de rapport JSON requis');
  const option=(k,fallback)=>args.includes(k)?args[args.indexOf(k)+1]:fallback;
  const src=path.resolve(option('--page',path.join(__dirname,'../index.html')));
  const opt={titres:+option('--titres',40),graine:+option('--graine',18437),intention:option('--intention','story'),
    plan:args.includes('--plan'),longueur:+option('--longueur',128)};
  if (!Number.isInteger(opt.titres)||opt.titres<1||opt.titres>500) throw Error('Nombre de titres invalide');
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']});
  try {
    const p=await browser.newPage(), errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route(/^https?:/,r=>r.abort());
    await p.goto(pathToFileURL(src).href);
    const report=await p.evaluate(journey,opt);
    if (errors.length) throw Error(errors.join('\n'));
    fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify(report.brief));
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1});
