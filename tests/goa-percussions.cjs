// node tests/goa-percussions.cjs [index.html]
// Original synthetic seeds, built-in drum kit, offline Web Audio.
'use strict';
// The original synthetic fixtures exercise six separate kit profiles.
// The active repertoire is checked independently in rythme-seeds and repertoire-goa.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

async function checkHands(plan) {
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const line = (P, name) => P.v.find(v => v.name === name);
  const hits = (P, name, b) => {
    const v = line(P, name);
    return cyc(v, P, b, v, true).map(e => [Math.round(e.writtenBeat * 16), e.v]);
  };
  const shape = row => row.map(([step]) => step.toString(16)).join('');
  const scores = Array.from({length: 6}, () => new Set());
  const stats = { bars: 0, ghost: 0, singles: 0, native: {}, live: 0 };
  for (let i = 0; i < 30; i++) {
    const r = setRecipe({...plan, length: 128}, {...plan.tracks[0], seed: 63005 + i});
    const sig = [], backbeats = new Set(), hats = new Set();
    for (let bar = 0; bar < 128; bar += 8) {
      const {part, round, second} = phraseAt(r, bar / 8);
      const code = nichePhrase(r, part, round, second);
      check(code === nichePhrase(r, part, round, second), 'Relecture ' + r.seed);
      const P = compile(code), hat = line(P, 'hat'), clap = line(P, 'clap');
      check(!code.includes('undefined') && hat && clap, 'Partition incomplète');
      const dynamics = new Set(), filters = new Set(), lengths = new Set();
      for (let b = bar; b < bar + 8; b++) {
        const a = hits(P, 'clap', b), h = hits(P, 'hat', b), both = a.concat(h);
        const label = r.seed + ' m.' + (b + 1);
        check(new Set(both.map(t => t[0])).size === both.length, label + ' mains superposées');
        check(both.every(([t]) => t >= 0 && t < 16), label + ' grille');
        check(a.length <= 5 && h.length <= 8, label + ' remplissage');
        if (a.length) backbeats.add(shape(a));
        if (h.length) hats.add(shape(h));
        if (part === 6) {
          sig.push([shape(a), shape(h)]);
          // A cut on beat four can remove the only clap in the eighth bar.
          check(h.length && (a.length || b % 8 === 7), label + ' sommet vide');
        }
        if (a.filter(t => t[1] === 'x').length === 1) stats.singles++;
        stats.ghost += both.filter(t => t[1] === 'o').length;
        for (const e of cyc(hat, P, b, hat, true)) {
          check(Math.abs(e.b - e.writtenBeat) < 1e-7, label + ' décalage du charleston');
        }
        const main = h.filter(([,v]) => v === 'x').map(([t]) => t);
        const ghost = h.filter(([,v]) => v === 'o').map(([t]) => t);
        check(main.every(t => t % 4 === 2), label + ' faux contretemps');
        for (const t of ghost) {
          const anchor = Math.floor(t / 4) * 4 + 2;
          check(main.includes(anchor) && Math.abs(anchor - t) === 1, label + ' frappe sans appui');
          check(t > anchor || main.includes(anchor - 4), label + ' anticipation après un vide');
          check(!ghost.includes(2 * anchor - t), label + ' ornement doublé');
        }
        for (const [t] of h) {
          const at = b + t / 16, cut = hat.p.cut(at);
          check(cut >= 3000 && cut <= 10000 && hat.p.tune(at) < 0, label + ' brillance');
          check(hat.p.decay(at) < .12 && hat.p.gain(at) <= .81, label + ' accent');
          filters.add(cut); lengths.add(hat.p.decay(at)); dynamics.add(hat.p.gain(at));
        }
        stats.bars++;
      }
      if (part === 6) check([dynamics, lengths, filters].every(s => s.size >= 3), 'Articulation ' + r.seed);
    }
    const slot = goaScore.index(r.seed);
    scores[slot].add(JSON.stringify(sig));
    check(backbeats.size >= 5 && hats.size >= 8, r.seed + ' vocabulaire ' + backbeats.size + '/' + hats.size);
    if (i >= 6) continue;
    const entry = {recipe:r, start:0, serial:0};
    const code = titleScore(entry, 96, true).code;
    check(!/^top (?:roulis|orient)\b|^hat .* layer serre /m.test(code), 'Doublure ' + slot);
    check(!/^hat .* late /m.test(code), 'Retard de régie ' + slot);
    const picked = titleScore({...entry, instruments: {hat:'dust', clap:'palm'}}, 96, true).code;
    check(line(compile(picked), 'hat').sound === 'dust' && line(compile(picked), 'clap').sound === 'palm', 'Choix DJ');
    const strip = code.split('\n').find(l => l.startsWith('hat '));
    const P = compile('bpm 140\n' + strip);
    const id = line(P,'hat').sound;
    check(!stats.native[id] && studioTones.options('hat').includes(id), 'Timbre ' + id);
    const buf = await renderSong({recipe:r, length:4, seconds:240/140, previewStart:96, programs:[P]}, {});
    const data = buf.getChannelData(0);
    let power = 0;
    for (const sample of data) power += sample * sample;
    const db = 10 * Math.log10(power / data.length);
    check(db > -70 && db < -8, id + ' niveau ' + db);
    stats.native[id] = Math.round(db);
  }
  check(stats.ghost > 1000 && stats.singles > 100, 'Pas de réponses légères');
  check(scores.every(s => s.size === 5), 'Même motif pour deux titres du même kit');
  // A lighter hat used to turn a three-step accent into a new melody.
  for (const [seed, idea] of [[63012,'three'],[63033,'three'],[63034,'comet']]) {
    const r = setRecipe({...plan,length:128}, {...plan.tracks[0], seed});
    check(labCraft.choose(r).idea?.name === idea, 'Geste du titre ' + seed);
  }
  for (const seed of [63007,63013,63025,63031]) {
    const r = setRecipe({...plan,length:128}, {...plan.tracks[0], seed});
    const code = titleScore({recipe:r, start:0, serial:1, span:16, exitSpan:16}, 56, true).code;
    const P = compile(code);
    check(hits(P,'bass',59).length === 8, 'Retour ternaire perdu ' + seed);
    const ticks = name => {
      const v = line(P, name);
      return cyc(v, P, 59, v, true).map(e => Math.round(e.writtenBeat * 48));
    };
    const hat = ticks('hat'), clap = ticks('clap');
    check(hat.some(t => t % 3) && !hat.some(t => clap.includes(t)), 'Dialogue ternaire ' + seed);
  }
  const run = liveLab.create('goaTrance', 64, 811737, 'story');
  for (let c = 0; c < 256; c += 8) {
    const pair = planSetBar(run,c), {item} = locateSet(run,c);
    const d = pair[item.side], P = compile(d.code);
    check(d.P.liveInfo && line(P, 'hat') && line(P, 'clap'), 'Pilote ' + c);
    const hat = line(P, 'hat'), bass = line(P,'bass');
    for (let b = c-item.start; b < c-item.start+8; b++) {
      const tri = cyc(bass,P,b,bass,true).some(e => Math.abs(e.writtenBeat*16-Math.round(e.writtenBeat*16)) > 1e-5);
      if (tri) continue;
      for (const e of cyc(hat,P,b,hat,true)) if (e.v === 'x') {
        check(Math.abs(e.b*16%4-2) < .001, 'Contretemps du pilote ' + item.recipe.seed + ' m.' + (b+1) + ' ' + e.b);
      }
    }
    check(!/^top roulis\b|^hat .* layer serre /m.test(d.code), 'Boucle parasite ' + c);
    stats.live++;
  }
  return stats;
}

(async () => {
  const browser = await chromium.launch({channel:'chrome', headless:true, args:['--mute-audio']});
  try {
    const page = await browser.newPage({offline:true});
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'..','index.html'))).href);
    console.log('Goa · percussions', await page.evaluate(checkHands, require('../docs/archives/goa/catalogue.json')));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.stack?.slice(0,640)); process.exitCode = 1; });
