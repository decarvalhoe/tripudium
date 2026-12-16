// node tests/algorave.cjs [page.html] — gestes repris des live codeurs : mots du langage, couvercle et noyade
// mesurés sur le signal, reprise au deuxième temps, marches de filtre, silences propres à chaque voix,
// vides de fin de phrase, et chaque exemple de docs/algorave.md compilé. Second lot : creux sans kick, glissando
// lu dans la partition, hauteur en mouvement, verrous par pas, table de degrés, passage d'un motif à l'autre,
// absence, coup unique, fin bégayée, couleurs, écriture de ce qu'on entend, état des lignes et usure en lecture.
// Sans réseau, sortie muette.
'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const guide = fs.readFileSync(path.join(__dirname, '..', 'docs', 'algorave.md'), 'utf8');
const blocks = [...guide.matchAll(/```text\n([\s\S]*?)```/g)].map(m => m[1]);
// In the tables, a piece of code with at least one space or a quote is meant to be typed.
const typed = guide
  .split('\n')
  .filter(l => l.startsWith('|'))
  .flatMap(l => [...l.matchAll(/`([^`]+)`/g)].map(m => m[1].replaceAll('\\|', '|')))
  .filter(c => /[\s"]/.test(c));

async function engine({ blocks, typed }) {
  await studioTones.ready;
  const check = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const refuses = code => {
    try {
      compile(code);
      return false;
    } catch {
      return true;
    }
  };
  const steps = (code, c = 0, i = 0) => {
    const P = compile(code);
    return cyc(P.v[i], P, c).map(e => ({ s: Math.round(e.b * 1600) / 100, d: Math.round(e.d * 1600) / 100, g: +(e.velocity ?? 1).toFixed(3), v: e.v }));
  };
  const at = list => list.map(e => e.s).join();

  const count_ = {};
  // --- mots du langage
  check(at(steps('hat "x*4" every 1 press')) === '2,6,10,14', 'press');
  const brak = 'rim "x ~ x x" every 2 brak';
  check(at(steps(brak, 0)) === '0,8,12' && at(steps(brak, 1)) === '4,8,10', 'brak');
  const line = 'rim "x ~ ~ x ~ ~ x ~ x x ~ ~ x ~ x ~" every 1 scram';
  let changed = 0;
  for (let c = 0; c < 24; c++) {
    const now = at(steps(line, c));
    check(now.startsWith('0,3,'), 'scram doit garder le premier temps · ' + now);
    check(now === at(steps(line, c)), 'scram doit être reproductible');
    if (now !== '0,3,6,8,9,12,14') changed++;
  }
  check(changed > 16, 'scram ne rebat rien');
  const gate = 'pad "0" struct "x?.35*16" fill .7 loop 2 8';
  for (const c of [0, 1]) {
    const now = steps(gate, c);
    check(JSON.stringify(now) === JSON.stringify(steps(gate, c + 2)), 'La porte doit revenir à l’identique');
    for (const [i, e] of now.entries()) if (now[i + 1]) check(Math.abs(e.d - 0.7 * (now[i + 1].s - e.s)) < 0.02, 'fill · ' + e.d);
  }
  const rhythm = 'rim "x ~ ~ x ~ ~ x ~ ~ ~ x ~ x ~ ~ ~"';
  let before = [];
  for (let k = 0; k <= 20; k++) {
    const now = steps(rhythm + ' dense ' + k / 20, 7).map(e => e.s);
    check(before.every(s => now.includes(s)), 'Une densité contient la précédente · ' + k);
    before = now;
  }
  check(before.length === 16 && at(steps(rhythm + ' dense 0')) === '0', 'Bornes de la densité');
  check(at(steps(rhythm + ' dense .5')) === at(steps(rhythm)), 'À .5, la ligne reste comme écrite');
  check(steps('stab "[0,2,4] ~ ~ ~" dense 1').length === 48, 'Un accord se densifie d’un bloc');
  for (const bad of ['pad "0" fill', 'pad "0" fill 0', 'pad "0" fill 2', 'pad "0" dense', 'rim "x" every 2 braks', 'pad "0" veil grave'])
    check(refuses(bad), 'Accepté à tort · ' + bad);
  const tidy = 'bpm 130\npad "[0,2,4]" veil "<500 1000 2500 5000>/4" flood .3 struct "x?.35*16" fill .7 dense .4 loop 2 8';
  const again = compile(pretty(tidy)),
    plain = compile(tidy);
  for (let c = 0; c < 9; c++)
    check(JSON.stringify(cyc(again.v[0], again, c).map(e => [e.b, e.d, e.v])) === JSON.stringify(cyc(plain.v[0], plain, c).map(e => [e.b, e.d, e.v])), 'Le rangement du code change la musique');

  // --- second lot, sur les notes
  const locks = compile('rim "x" sound tok pas "1 .5:steel ~ .7::.4 x ~ :tick ~"');
  const locked = cyc(locks.v[0], locks, 0);
  check(locked.map(e => Math.round(e.b * 16)).join() === '0,2,6,8,12', 'pas donne le rythme');
  check(locked[1].lock.sound === 'steel' && locked[1].velocity === 0.5 && locked[2].lock.room === 0.4 && !locked[0].lock && !locked[2].lock.sound, 'Un champ vide garde la voix');
  const chain = 'lead "x*8" markov "0>2|4 2>4|0|0 4>0"',
    allowed = { 0: '24', 2: '40', 4: '0' };
  let state = null;
  for (let c = 0; c < 8; c++) {
    const now = steps(chain, c).map(e => e.v);
    check(now.join() === steps(chain, c).map(e => e.v).join(), 'La table doit être reproductible');
    if (c % 4 === 0) check(now[0] === '0', 'La phrase recommence toutes les quatre mesures');
    for (const v of now) {
      if (state != null && !(c % 4 === 0 && v === now[0])) check(allowed[state].includes(v), 'Suite interdite · ' + state + ' ' + v);
      state = v;
    }
  }
  const A = 'x ~ ~ x ~ ~ x ~', B = '~ x ~ x x ~ ~ x';
  let gone = [], come = [];
  for (let k = 0; k <= 10; k++) {
    const now = steps('rim "' + A + '" morph "' + B + '" ' + k / 10, 3).map(e => e.s),
      left = [0, 6, 12].filter(s => !now.includes(s)),
      new_ = [2, 8, 14].filter(s => now.includes(s));
    check(gone.every(s => left.includes(s)) && come.every(s => new_.includes(s)), 'Un coup parti ne revient pas');
    check(now.includes(6), 'Un coup commun aux deux motifs reste en place');
    gone = left.filter(s => s !== 6);
    come = new_;
    if (!k) check(now.join() === '0,6,12', 'À 0, le premier motif');
    if (k === 10) check(now.join() === '2,6,8,14', 'À 1, le second motif');
  }
  const slide = compile('bpm 120\nscale a minor\npad "<[0,2,4] [3,5,7]>" glide .4'),
    arrive = cyc(slide.v[0], slide, 1).map(e => Math.round(e.from));
  check(cyc(slide.v[0], slide, 0).every(e => !e.from), 'Rien à glisser sur le premier accord');
  check(arrive.join() === '-2,-1,-5', 'Chaque note part de la hauteur la plus proche · ' + arrive);
  const far = compile('bpm 120\nscale a minor\nlead "0 7 0 7" glide 1');
  check(cyc(far.v[0], far, 1).every(e => Math.abs(e.from) > 6 && Math.abs(e.from) < 10), 'Un long glissé reprend d’où il en était');
  check(JSON.stringify(cyc(far.v[0], far, 5)) === JSON.stringify(cyc(far.v[0], far, 5)), 'Le glissé ne dépend d’aucune lecture');
  const gap = compile('hat "x*4" away 2');
  check([0, 1, 2].map(c => cyc(gap.v[0], gap, c).length).join() === '0,0,4', 'away');
  gap.v[0].born = 4;
  check([3, 4, 5, 6].map(c => cyc(gap.v[0], gap, c).length).join() === '4,0,0,4', 'away compte depuis l’envoi');
  const single = compile('rim "x" once 4');
  single.v[0].born = 5;
  check(Array.from({ length: 16 }, (_, c) => cyc(single.v[0], single, c).length).join('') === '0000000010000000', 'once attend le prochain multiple');
  const fall = compile('stall 4\nkick "x*4"\nhat "x*8"');
  const hits = [0, 1, 2, 3, 4, 9].map(c => cyc(fall.v[0], fall, c).length);
  check(hits[0] === 4 && hits[3] > 16 && hits[3] <= 32 && !hits[4] && !hits[5], 'La fin bégaie puis se tait · ' + hits);
  for (const bad of ['rim "x" pas "1:tok:2:3"', 'rim "x" pas "grave"', 'lead "x" markov "0>2"', 'lead "x" markov 3', 'rim "x" markov "0>0"', 'rim "x" morph "x*2"', 'rim "x" pitch "0 2"', 'pad "0" pump "0 2"', 'hat "x" away', 'hat "x" once 0', 'stall 0'])
    check(refuses(bad), 'Accepté à tort · ' + bad);
  const busyLine = 'bpm 130\npad "[0,2,4]" sound silk glide .2 pump "x*4" .8 pitch "0 ~ 3 0" .1 .3 comb .2 disperse .3 neuro .1 hyper .1 glitch .2 morph "0 2" 0..1/16:up away 2\nrim "x" pas "1 .5:steel ~ .7::.4"\nlead "x*4" markov "0>2|4 2>4 4>0"';
  const twice = compile(pretty(busyLine)), once_ = compile(busyLine);
  for (const [i, v] of once_.v.entries()) {
    const w = twice.v.find(z => z.name === v.name);
    for (let c = 0; c < 6; c++) check(JSON.stringify(cyc(w, twice, c).map(e => [e.b, e.v])) === JSON.stringify(cyc(v, once_, c).map(e => [e.b, e.v])), 'Le rangement change la voix ' + i);
    check(!!w.pump === !!v.pump && !!w.pitch === !!v.pitch && Object.keys(v.p).every(k => w.p[k]), 'Le rangement perd un réglage');
  }
  // What is written out plays the same notes as what was heard.
  const drawn = 'bpm 120\nscale d minor\nchords "<0 5 2 6>"\nlead "x?.3*16" alea 0..6 sometimes ply gain .5 cut 900\npad "x*2" follow arp updown 8 gain .3\nhat "x?.4*16" every 4 roll gain .4\nrim "x(5,12)" dense .7 gain .3';
  for (const name of ['lead', 'pad', 'hat', 'rim']) {
    const line = written(drawn, name, 10),
      before_ = compile(drawn),
      after_ = compile(drawn.split('\n').map(l => (l.startsWith(name + ' ') ? line : l)).join('\n')),
      told = P => [8, 9, 10, 11].map(c => notesOf(P.v.find(v => v.name === name), P, c).map(e => Math.round(e.b * 48) + ':' + (name === 'lead' || name === 'pad' ? midi(e.v, P, P.v.find(v => v.name === name), 0) : 'x')).sort().join());
    if (name !== 'rim') check(JSON.stringify(told(before_)) === JSON.stringify(told(after_)), 'Motif écrit différent · ' + name + ' · ' + line);
    check(!/sometimes|alea|\?|arp|roll|dense/.test(line) && / gain /.test(line), 'Le texte doit garder le son et perdre le hasard · ' + line);
  }

  // --- son
  const rate = 48000;
  async function play(code, bars = 1) {
    const P = compile('bpm 120\nscale a minor\nduck 0\n' + code),
      x = new OfflineAudioContext(2, Math.ceil(rate * (2 * bars + 0.2)), rate),
      u = mk(x, 4021);
    u.vol.gain.value = 0;
    setGains(P, {}, 0, true, u);
    u.program.connect(x.destination);
    for (let c = 0; c < bars; c++) for (const v of P.v) for (const e of cyc(v, P, c)) hit(u, P, v, e, (c + e.b) * 2, 2, c + e.b, bus(v, u));
    return (await x.startRendering()).getChannelData(0);
  }
  const energy = (d, a, z, step = 0) => {
    // step 1 reads the differences between samples: an easy way to weigh the top of the spectrum.
    let s = 0;
    for (let i = Math.round(a * rate) + 1; i < z * rate; i++) s += (step ? d[i] - d[i - 1] : d[i]) ** 2;
    return s;
  };
  const bright = (d, a, z) => energy(d, a, z, 1) / energy(d, a, z);
  const open = await play('hat "x*8" gain .8 decay .08'),
    shut = await play('hat "x*8" gain .8 decay .08 veil 800');
  check(energy(open, 0, 2) > 20 * energy(shut, 0, 2) && bright(shut, 0, 2) < bright(open, 0, 2) / 3, 'Le couvercle doit fermer une percussion');
  const free = await play('hat "x*8" gain .8 decay .08 veil 16000');
  check(Math.abs(10 * Math.log10(energy(free, 0, 2) / energy(open, 0, 2))) < 0.2, 'Un couvercle ouvert ne change rien');
  const held = await play('stab "0" hold 1 slow 2 gain .6 cut 6000 veil "<200 200 6000 6000>"', 2),
    moving = await play('haze "0" slow 4 gain .6 cut 6000 veil "<200 6000>"', 2);
  check(bright(moving, 2.6, 3.8) > 1.6 * bright(moving, 0.8, 1.8) && bright(held, 0.5, 1.8) < 0.01, 'Une note tenue doit entendre le couvercle bouger');
  const struck = 'rim "x ~ ~ ~" decay .04 gain .8',
    dry = await play(struck),
    half = await play(struck + ' flood .5'),
    drowned = await play(struck + ' flood 1');
  check(energy(drowned, 0, 0.004) < energy(dry, 0, 0.004) / 50, 'Noyée, la frappe directe doit disparaître');
  check(Math.abs(10 * Math.log10(energy(half, 0, 0.004) / energy(dry, 0, 0.004))) < 1, 'À .5, le son direct reste entier');
  check(energy(drowned, 0.15, 1) > 20 * energy(dry, 0.15, 1), 'Noyée, il doit rester la pièce');

  const level = (d, a, z) => 10 * Math.log10(energy(d, a, z) / ((z - a) * rate) + 1e-14);
  const nap = 'haze "0" slow 2 gain .6',
    still = await play(nap, 2),
    pumpedNap = await play(nap + ' pump "x*4"', 2),
    dipAt = t => level(pumpedNap, t, t + 0.02) - level(still, t, t + 0.02);
  check(dipAt(1.02) < -12 && dipAt(1.45) > -1 && dipAt(1.1) < dipAt(1.2) && dipAt(1.2) < dipAt(1.3), 'Le creux doit revenir en 0,3 s sans aucun kick');
  const tune = (d, a) => {
    const n = 4096, s = Math.round(a * rate);
    let best = 0, lag = 0;
    for (let l = 40; l < 1200; l++) {
      let c = 0;
      for (let i = 0; i < n; i++) c += d[s + i] * d[s + i + l];
      if (c > best * 1.02) [best, lag] = [c, l];
    }
    return rate / lag;
  };
  const travel = await play('lead "0 7" oct -1 hold 1 glide .6 cut 900');
  check(tune(travel, 1.02) < 270 && tune(travel, 1.3) > 290 && tune(travel, 1.3) < 380 && tune(travel, 1.8) > 430, 'Glissé entendu · ' + [1.02, 1.3, 1.8].map(s => Math.round(tune(travel, s))));
  const bent = await play('lead "0" oct -1 hold 1 cut 900 pitch "0 12 0 ~" .05 .05');
  check(tune(bent, 0.2) < 235 && tune(bent, 0.8) > 430 && tune(bent, 1.4) < 235, 'La hauteur doit bouger pendant la note');
  async function wide(code) {
    const P = compile('bpm 120\nscale a minor\nduck 0\n' + code), x = new OfflineAudioContext(2, rate * 2.2, rate), u = mk(x, 4021);
    u.vol.gain.value = 0;
    setGains(P, {}, 0, true, u);
    u.program.connect(x.destination);
    for (const v of P.v) for (const e of cyc(v, P, 0)) hit(u, P, v, e, e.b * 2, 2, e.b, bus(v, u));
    const b = await x.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), m = l.map((v, i) => (v + r[i]) / 2);
    return { all: 10 * Math.log10((energy(l, 0, 2) + energy(r, 0, 2)) / 2), mono: 10 * Math.log10(energy(m, 0, 2)), strip: bus(P.v[0], u) };
  }
  const chord = 'stab "[0,2,4]*4" gain .6 decay .2 cut 3000',
    plain_ = await wide(chord);
  check(!plain_.strip.colors, 'Une couleur non demandée ne coûte rien');
  for (const k of ['comb', 'disperse', 'neuro', 'hyper']) {
    const c = await wide(chord + ' ' + k + ' 1');
    count_[k] = [+(c.all - plain_.all).toFixed(1), +(c.mono - c.all).toFixed(1)];
    check(Math.abs(c.all - plain_.all) < 3, k + ' change trop le niveau · ' + count_[k]);
    check(c.mono - c.all > -2.5, k + ' se vide en mono · ' + count_[k]);
  }
  const slipped = await play('stab "0*8" gain .6 decay .2 glitch .8'), straight = await play('stab "0*8" gain .6 decay .2');
  check(energy(slipped, 0, 2) < 1.2 * energy(straight, 0, 2) && energy(slipped, 0, 2) > 0.2 * energy(straight, 0, 2), 'Le dérèglement reste sous le niveau écrit');

  // --- le directeur
  const count = { titles: 0, late: 0, ladder: 0, rests: 0, gaps: 0, same: 0 };
  const sounding = (P, bar) => P.v.filter(v => cyc(v, P, bar).some(e => e.b < 0.249 && (e.velocity ?? 1) > 0));
  for (const [n, style] of Object.keys(studies).entries())
    for (const seed of [10431, 33619 + n])
      for (const e of liveLab.create(style, 128, seed, 'story').entries.slice(0, 3)) {
        const r = e.recipe,
          name = labCraft.choose(r)?.ending?.name,
          P = Array.from({ length: 16 }, (_, i) => compile(phraseCode(r, i))),
          solo = (titleArt.book[style]?.slots ?? [4, 5, 6])[1];
        count.titles++;
        if (name === 'late') {
          count.late++;
          const back = P[10],
            kick = back.v.find(v => v.kind === 'kick');
          // One voice with notes speaks. At most one held bed stays under it.
          const open = sounding(back, 80),
            beds = open.filter(v => cyc(v, back, 80).some(x => x.b < 0.249 && x.b + x.d > 0.4));
          check(open.every(v => SY.includes(v.kind)) && open.length > 0 && (open.length === 1 || (open.length === 2 && beds.length)), 'Une seule voix sur le premier temps · ' + style + ' ' + r.seed + ' ' + open.map(v => v.name));
          check(!back.top?.level(80) && !back.cues, 'La boucle jouée et la cymbale attendent aussi · ' + style);
          check(!cyc(kick, back, 80).some(x => x.b < 0.24), 'Le kick attend le deuxième temps');
          const floor = back.v.filter(v => ['kick', 'snare', 'clap'].includes(v.kind)).flatMap(v => cyc(v, back, 80));
          check(floor.some(x => Math.abs(x.b - 0.25) < 0.02), 'Le groupe doit tomber sur le deuxième temps · ' + style);
          check(sounding(back, 81).length > 1, 'La mesure suivante est entière');
          check(style !== 'peakTek', 'Peak Time garde son kick');
        }
        if (name === 'ladder') {
          count.ladder++;
          const lids = [8, 9].map(i => P[i].v.filter(v => v.p.veil));
          check(lids.every(l => l.length > 1), 'Marches absentes · ' + style);
          const seen = Array.from({ length: 16 }, (_, b) => lids[b >> 3][0].p.veil(64 + b));
          check(seen.filter((v, b) => b % 4 === 0).join() === '500,1000,2500,5000' && seen.every((v, b) => v === seen[b - (b % 4)]), 'Marches · ' + seen);
          check(!P[10].v.some(v => v.p.veil), 'Au retour, le couvercle est levé');
        }
        // Each rest silences one voice for one bar, never the kick, the low end nor the theme.
        for (const [i, p] of P.entries()) {
          const { part, second } = phraseAt(r, i);
          if (!part || part === 7) continue;
          const bare = compile(phraseCode({ ...r, variation: 1 }, i)).v.length;
          check(bare === p.v.length, 'Le nombre de voix ne change pas');
          // The rest is decided on the written parts, before the voices listen to each other.
          const c = labCraft.read(phraseCode(r, i).replace(/^listen .*\n/m, ''), r, part, second),
            had = c.strips.map(x => x.on),
            n = labCraft.breathe(c, 3);
          count.rests += n;
          const now = compile(c.text());
          now.v.forEach((v, k) => {
            const on = Array.from({ length: 8 }, (_, b) => cyc(v, now, i * 8 + b).length).filter(Boolean).length;
            if (['kick', 'bass', 'throat', 'riser'].includes(v.kind) || k === solo) check(on === had[k], 'Cette voix tient le sol · ' + style + ' ' + v.name);
            else check(on >= had[k] - 1, 'Une mesure de silence au plus · ' + style + ' ' + v.name);
          });
        }
      }
  check(count.late > 20 && count.ladder > 20 && count.rests > 400, 'Gestes trop rares · ' + JSON.stringify(count));

  // Two phrases in a row never end on the same hole, in the niches that share one writer.
  for (const style of Object.keys(studies).filter(k => niches[k]))
    for (let seed = 1; seed < 9; seed++) {
      const r = setRecipe({ length: 128, bpm: 130 }, { style, seed, root: 'a', energy: 3, mode: 'minor' });
      r.lab = false;
      let last = null;
      for (let i = 1; i < 15; i++) {
        if (i === 8 || i === 9) continue;
        const p = compile(phraseCode(r, i)),
          kick = p.v[0],
          [six, end] = [6, 7].map(b => cyc(kick, p, i * 8 + b).map(e => Math.floor(e.b * 4)));
        if (kick.kind !== 'kick' || new Set(six).size < 4) continue;
        const hole = [0, 1, 2, 3].filter(t => !end.includes(t)).join('');
        if (!hole) continue;
        // The last phrase of a build owns its own stop.
        if (i === 7) {
          last = null;
          continue;
        }
        count.gaps++;
        if (hole === last) count.same++;
        last = hole;
      }
    }
  // A doubled kick in between is another ending too, although it leaves no hole.
  check(count.gaps > 300 && count.same / count.gaps < 0.15, 'Vides répétés · ' + count.same + ' sur ' + count.gaps);

  // --- le guide
  const reads = code => {
    const P = compile(code);
    for (let c = 0; c < 40; c++) for (const v of P.v) cyc(v, P, c);
    return true;
  };
  for (const code of blocks) reads(code);
  for (const code of typed) {
    const ok = [code, code + '\nhat "x*4"', 'pad "[0,2,4]" ' + code, 'hat "x*16" ' + code, 'form "<A B>"\npad "0" ' + code].some(c => {
      try {
        return reads(c);
      } catch {
        return false;
      }
    });
    check(ok, 'Exemple du guide refusé · ' + code);
  }
  return { ...count, couleurs: count_ };
}

// In playback: the marks in the margin, the absence that tidies its own word, the count of wear, the fall.
async function live(p) {
  await p.goto((process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href) + '?live=hypnotic');
  await p.evaluate(() => studioTones.ready);
  await p.evaluate(() => {
    $('quant').value = '1';
    ta.value = 'bpm 220\nkick "x*4"\nhat "x*8" gain .4\nlead "0 2 4 2" gain .4\npad "[0,2,4]" gain .3';
    paint();
    evaluate();
  });
  await p.click('#play');
  await p.waitForFunction(() => playing && mark?.c >= 1, null, { timeout: 20000 });
  const state = () => p.evaluate(() => Object.fromEntries(duo.maps[0].rows.filter(r => r.voice).map(r => [r.name, lineState.of(0, r, live)])));
  assert.deepEqual(await state(), { kick: 'active', hat: 'active', lead: 'active', pad: 'active' });
  await p.evaluate(() => {
    ta.value = ta.value.replace(/hat.*/, 'hat "x*8" gain .4 away 2').replace(/^pad/m, '_pad');
    paint();
  });
  assert.equal((await state()).hat, 'modifiee');
  await p.evaluate(() => {
    $('quant').value = '4';
    evaluate();
  });
  assert.equal((await state()).hat, 'attente');
  const target = await p.evaluate(() => pend.target);
  await p.waitForFunction(t => curBar >= t, target, { timeout: 20000, polling: 20 });
  const landed = await state();
  assert.equal(landed.hat, 'neuve');
  assert.equal(landed.lead, 'active', 'Seule la voix changée est signalée');
  assert.equal(landed.pad, 'muette');
  const notes = () => p.evaluate(() => [curBar, cyc(live.P.v.find(v => v.name === 'hat'), live.P, curBar - (live.P.offset || 0)).length, / away /.test(ta.value + live.code)]);
  assert.equal((await notes())[1], 0);
  await p.waitForFunction(t => curBar >= t + 4, target, { timeout: 20000, polling: 20 });
  const back = await notes();
  assert.ok(back[1] === 8 && !back[2], 'La voix revient et le mot s’efface · ' + back);
  await p.waitForFunction(() => wear.worn(0, 'lead'), null, { timeout: 90000 });
  assert.equal(await p.evaluate(() => wear.of(0, 'kick')), 0, 'Le kick ne s’use pas');
  await p.evaluate(() => {
    $('quant').value = '1';
    ta.value = 'stall 2\n' + ta.value;
    evaluate();
  });
  await p.waitForFunction(() => !pend && live.P.stall && curBar >= live.P.born + 2, null, { timeout: 20000 });
  assert.equal(await p.evaluate(() => live.P.v.reduce((n, v) => n + cyc(v, live.P, curBar - (live.P.offset || 0)).length, 0)), 0);
  assert.ok(await p.evaluate(() => playing && deckB.P.v.some(v => cyc(v, deckB.P, curBar).length)), 'L’autre platine et l’horloge continuent');
  await p.click('#play');
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage(),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    await p.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const count = await p.evaluate(engine, { blocks, typed });
    if (!/^https?:/.test(process.argv[2] ?? '')) await live(p);
    assert.deepEqual(errors, []);
    console.log('Gestes algorave OK · ' + typed.length + ' exemples · ' + JSON.stringify(count));
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
