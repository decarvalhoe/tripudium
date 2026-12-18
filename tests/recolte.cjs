// node tests/recolte.cjs [page.html] — ce que le catalogue a apporté : langage, retours, instruments,
// idées de l'agent, images qui lisent la partition, études 12 à 18. Sans réseau, sortie muette.
'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const { fiches } = require('../docs/ressources-musicales.json');

async function engine(fiches) {
  await studioTones.ready;
  const check = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const near = (x, y, tol = 1e-6) => Math.abs(x - y) < tol;
  const refuses = code => {
    try {
      compile(code);
      return false;
    } catch {
      return true;
    }
  };
  const steps = (P, c, i = 0) => cyc(P.v[i], P, c).map(e => ({ s: Math.round(e.b * 1600) / 100, v: e.v, g: +(e.velocity ?? 1).toFixed(3), pan: e.pan ?? 0 }));

  // --- langage
  const one = compile('stab "<[~@8 0 ~@7] [~@2 0 ~@13]>" preecho 3 3/16 .5');
  const a = steps(one, 0);
  check(a.map(e => e.s).join() === '2,5,8,9,12,15', 'Positions des annonces · ' + a.map(e => e.s));
  const own = s => a.find(e => e.s === s);
  check(own(8).g === 1 && own(5).g === 0.5 && own(2).g === 0.25, 'Les annonces doivent monter vers la note');
  check(own(5).pan === 0 && own(2).pan > 0.5, 'La dernière annonce reste au centre, la précédente à droite');
  check(own(15).g === 0.5 && own(15).pan === 0 && own(9).pan < -0.5 && own(9).g === 0.125, 'Les annonces traversent la barre de mesure');
  const busy = steps(compile('stab "[0 ~ ~ 0 ~ ~ 0 ~ ~ 0 ~ ~ ~ ~ ~ ~]" preecho 2 3/16 .5'), 0);
  check(busy.filter(e => e.g === 1).length === 4 && new Set(busy.map(e => e.s)).size === busy.length, 'Une note écrite ne doit jamais être doublée');
  const stuck = steps(compile('rim "x ~ x ~ x ~ ~ x ~ ~ ~ ~ ~ ~ ~ ~" every 4 lock'), 3).map(e => e.s);
  check(stuck.join() === '0,2,4,7,8,10,12,14,15', 'Sillon · ' + stuck);
  check(steps(compile('rim "x ~ x ~ x ~ ~ x ~ ~ ~ ~ ~ ~ ~ ~" every 4 lock'), 2).length === 4, 'Le sillon ne concerne qu’une mesure sur quatre');
  const phrase = 'wood "0 ~ ~ 1 ~ 2 ~ ~ [3,5] ~ 4 ~ ~ 5 ~ ~"';
  const full = steps(compile(phrase), 0),
    shares = [1, 2].map(i => steps(compile(phrase + ' hocket ' + i + '/2'), 0));
  check(shares[0].length + shares[1].length === full.length && !shares[0].some(e => shares[1].some(z => z.s === e.s)), 'Partage de la phrase');
  check(shares[1].filter(e => e.s === 8).length + shares[0].filter(e => e.s === 8).length === 2 && shares.some(l => l.filter(e => e.s === 8).length === 2), 'Un accord ne se coupe pas');
  for (const bad of ['stab "0" preecho 6 1/8', 'stab "0" preecho 4 1/2', 'stab "0" hocket 3/2', 'stab "0" hocket 2', 'stab "0" every 2 locks'])
    check(refuses(bad), 'Accepté à tort · ' + bad);
  const tidy = 'bpm 130\nstab "0 ~ 2 ~" cross .3 bloom .4 inhale .5 pli .2 preecho 2 1/8 .5 every 8 lock hocket 1/2';
  const again = compile(pretty(tidy));
  for (let c = 0; c < 9; c++) check(JSON.stringify(cyc(again.v[0], again, c).map(e => [e.b, e.v])) === JSON.stringify(cyc(compile(tidy).v[0], compile(tidy), c).map(e => [e.b, e.v])), 'Le rangement du code change la musique');

  // --- son
  const rate = 48000;
  const offline = seconds => new OfflineAudioContext(2, Math.ceil(rate * seconds), rate);
  const energy = (d, t, s) => {
    let sum = 0;
    const z = Math.round(rate * (t + s));
    for (let i = Math.round(rate * t); i < z; i++) sum += d[i] ** 2;
    return Math.sqrt(sum / (rate * s));
  };
  async function play(code, bars, tap, mutes = {}) {
    const P = compile(code),
      bar = 240 / P.bpm,
      x = offline(bars * bar + 0.6),
      u = mk(x, 4021);
    u.vol.gain.value = 0;
    setGains(P, mutes, 0, true, u);
    syncEcho(u, P.bpm, 0);
    (tap ? tap(u) : u.program).connect(x.destination);
    for (let c = 0; c < bars; c++) for (const v of P.v) for (const e of cyc(v, P, c)) hit(u, P, v, e, (c + e.b) * bar, bar, c + e.b, bus(v, u));
    const b = await x.startRendering();
    return { l: b.getChannelData(0), r: b.getChannelData(1), bar, u };
  }
  const head = 'bpm 120\nscale d minor\nduck 0\n',
    stab = 'stab "[~@4 [0,2,4] ~@7 [0,2,4] ~@3]" decay .12 cut 1500';
  {
    const { l, r, bar, u } = await play(head + stab + ' inhale 1', 2, u => u.returns.inhale.wet);
    const step = bar / 16,
      at = n => energy(l, n * step, step) + energy(r, n * step, step);
    check(at(4.1) < 1e-5 && at(5) < 1e-5, 'Le souffle ne suit pas la note');
    for (let n = 6; n < 11; n++) check(at(n + 1) > at(n), 'Le souffle doit monter · ' + n);
    check(at(11) > 14 * at(6), 'Montée trop plate');
    check(at(12.1) < at(11) / 60, 'Le souffle doit s’arrêter sur l’attaque');
    check(!u.returns.bloom && !u.crossed && !u.tank, 'Retours construits sans être demandés');
    const tight = await play(head + 'stab "0 ~ ~ 0 ~ ~ 0 ~ ~ 0 ~ ~ 0 ~ ~ ~" decay .1 inhale 1', 1, u => u.returns.inhale.wet);
    check(energy(tight.l, 0, tight.bar * 0.7) < 1e-6, 'Pas de souffle sans silence avant la note');
    const same = cyc(compile(head + stab + ' inhale 1').v[0], compile(head + stab), 0).length;
    check(same === 6, 'Le souffle ne doit pas ajouter de notes à la partition');
  }
  {
    const { l, r, bar } = await play(head + 'stab "[~@4 0 ~@11]" decay .05 bloom 1', 1, u => u.returns.bloom.wet);
    const hitAt = bar / 4;
    const first = d => {
      for (let i = Math.round(rate * hitAt); i < d.length; i++) if (Math.abs(d[i]) > 2e-5) return (i / rate - hitAt) * 1000;
    };
    check(first(l) > 40 && first(l) < 50 && first(r) - first(l) > 9 && first(r) - first(l) < 15, 'Premiers reflets · ' + first(l) + ' / ' + first(r));
    check(energy(l, hitAt + 0.13, 0.06) > 2 * energy(l, hitAt + 0.045, 0.012), 'La pièce doit s’ouvrir après la note');
  }
  {
    const { l, r, bar, u } = await play(head + 'rim "[x ~@15]" decay .03 cross 1', 1, u => u.tank.out);
    const step = bar / 16;
    check(energy(l, 2.9 * step, step) > 5 * energy(r, 2.9 * step, step), 'Première tête à gauche, trois doubles croches');
    check(energy(r, 4.95 * step, step) > 4 * energy(l, 4.95 * step, step), 'Seconde tête à droite, cinq doubles croches');
    check(energy(l, 0, 2.8 * step) < 1e-6 && u.crossed, 'Écho en avance');
    const cut = await play(head + 'rim "[x ~@15]" decay .03 cross 1', 1, u => u.tank.out, { rim: { ...freshMix(), mute: true } });
    check(energy(cut.l, 0, bar) < 1e-6, 'Une piste coupée ne nourrit plus l’écho');
  }
  {
    // Deux retours sur la même voix : chacun garde son propre niveau.
    const { u } = await play(head + stab + ' cross .3 bloom .4 dubsend .2', 1);
    const b = bus({ name: 'stab', kind: 'stab' }, u);
    check(['cross', 'bloom', 'dubsend'].every(k => b.fx[k]), 'Retours multiples');
    check(!liveGestures.sends('kick', { cross: 1, bloom: 1, inhale: 1 }).length && !liveGestures.sends('bass', { cross: 1 }).length, 'Le grave reste hors des retours');
  }
  {
    const x = offline(1),
      s = x.createOscillator(),
      w = x.createWaveShaper();
    s.frequency.value = 200;
    w.curve = folded(0.8);
    s.connect(w).connect(x.destination);
    s.start();
    const d = (await x.startRendering()).getChannelData(0);
    const part = f => {
      let c = 0,
        q = 0;
      for (let i = 0; i < rate; i++) {
        c += d[i] * Math.cos((2 * Math.PI * f * i) / rate);
        q += d[i] * Math.sin((2 * Math.PI * f * i) / rate);
      }
      return Math.hypot(c, q) / rate;
    };
    const odd = part(600) + part(1000) + part(1400),
      even = part(400) + part(800) + part(1200);
    check(odd > 0.15 && even < odd / 200, 'Le pli ne garde que les harmoniques impaires · ' + odd + ' / ' + even);
    const flat = folded(0);
    check(flat.every((v, i) => near(v, i / 2048 - 1, 1e-6)), 'Le pli à zéro doit être neutre');
  }
  const fresh = ['plate', 'lpg', 'swarm', 'pipes', 'steel'];
  check(fresh.every(id => studioTones.names[id] && TIMBRES[id]) && studioTones.options('rim').includes('steel') && studioTones.options('wood').includes('plate'), 'Instruments');

  // --- idées de l'agent : ouvertes à tous les styles, refusées seulement par la partition
  const all = Object.keys(styles),
    names = Object.keys(labCraft.ideas),
    used = {},
    carried = {},
    closed = {};
  let turned = 0,
    leaned = 0;
  check(all.length === 53 && all.every(k => Object.hasOwn(labCraft.book, k)) && Object.keys(labCraft.book).length === 53, 'Un style reste à l’écart');
  for (const style of all) {
    const spec = styles[style],
      open = new Set();
    for (let n = 0; n < 14; n++) {
      const seed = 71 + n * 6113,
        ro = style === 'roDub' && roCraft.identity(seed);
      const make = more => ({ ...setRecipe({ length: 128, bpm: spec.bpm ?? 125 }, { style, seed, root: spec.root, energy: 3, ...(ro && { mode: ro.mode, swing: ro.swing }), ...more }), directed: true });
      const r = make(),
        where = style + ' ' + seed,
        pick = labCraft.choose(r);
      check(pick?.idea, 'Titre sans idée · ' + where);
      check(JSON.stringify(pick) === JSON.stringify(labCraft.choose({ ...r, energy: 5, lanes: [3, 4, 5, 6], hook: [0, null, 1, null, 2, null, 0, null] })), 'L’idée change avec la variation du moment · ' + where);
      for (const part of [0, 1, 7]) check(!labCraft.stage(r, part, 0), 'Idée à l’entrée ou à la sortie');
      check(!labCraft.stage(make({ variation: 1 }), 3, 0), 'Le réglage sobre doit rester sobre');
      (used[pick.idea.name] ??= new Set()).add(style);
      if (pick.ending) (closed[pick.ending.name] ??= new Set()).add(style);
      const plain = scoreCode({ ...r, lab: false }, 3, 0, 0);
      check(scoreCode({ ...r, lab: false }, 0, 0, 0) === scoreCode({ ...r, matter: false }, 0, 0, 0), 'L’entrée doit rester celle du compositeur · ' + where);
      for (const name of names) {
        const c = labCraft.read(plain, r, 3, 0),
          write = labCraft.play[name](c, { n: seed, strip: null });
        if (style === 'garage' && seed === 55088 && name === 'pair')
          check(write, 'Garage doit conserver la suspension jouable');
        if (!write) continue;
        open.add(name);
        (carried[name] ??= new Set()).add(style);
        write(1);
        const text = c.text(),
          rows = text.split('\n'),
          old = plain.split('\n'),
          changed = rows.flatMap((l, k) => (l === old[k] ? [] : [k]));
        check(rows.length === old.length && changed.length === 1, 'Une idée, une voix · ' + where + ' ' + name + ' ' + changed.length);
        const P = compile(text),
          x = c.strips.find(x => x.v.line === changed[0]),
          v = P.v[x.i];
        const bars = Array.from({ length: 8 }, (_, b) => cyc(v, P, 48 + b));
        check(bars.flat().length > 0, 'Idée muette · ' + where + ' ' + name);
        check(x.kind !== 'kick' && (x.kind !== 'bass' || labCraft.ideas[name][2]), 'Idée dans le grave · ' + where + ' ' + name);
        if (SY.includes(v.kind)) check(bars.flat().every(e => Number.isFinite(midi(e.v, P, v, 0))), 'Note perdue · ' + where + ' ' + name);
        if (['wheel', 'odd', 'comet', 'lean', 'pair'].includes(name))
          check(bars.every((b, k) => x.heard[k].length || !b.length), 'Une mesure de silence doit rester vide · ' + where + ' ' + name);
        if (name === 'three') {
          const power = (V, Q) => Array.from({ length: 24 }, (_, b) => cyc(V, Q, 48 + b).map(e => V.p.gain(48 + b + e.b) ** 2)).flat();
          const mean = l => l.reduce((a, b) => a + b, 0) / l.length,
            change = 10 * Math.log10(mean(power(v, P)) / mean(power(x.v, c.P)));
          check(Math.abs(change) < 2, 'L’accent ne doit pas changer le niveau · ' + where + ' ' + change.toFixed(1) + ' dB');
        }
        if (name === 'comet') {
          const loop = /^\{([^}]*)\}%16$/.exec(v.raw)?.[1].split(' ').length,
            turn = +/ cut [\d.]+\.\.[\d.]+\/(\d+)/.exec(rows[changed[0]])[1];
          const gcd = (a, b) => (b ? gcd(b, a % b) : a);
          check(turn > 4 && (!loop || gcd(loop, turn) === 1), 'Cycles commensurables · ' + where + ' ' + loop + ' et ' + turn);
        }
        if (name === 'throw') {
          const sent = bars.map((g, b) => g.filter(e => v.p.cross(48 + b + e.b) > 0).length);
          check(sent.every((m, b) => (b % 2 ? m < 4 : !m)) && sent.filter(Boolean).length > 1, 'Un seul coup part dans l’écho · ' + where + ' ' + sent);
        }
        if (name === 'wheel') check(new Set(bars.filter(b => b.length).map(b => b.map(e => Math.round(e.b * 16)).join())).size > 1, 'La roue doit glisser · ' + where);
        if (name === 'lean') {
          check([0, 2, 4, 6].every(b => JSON.stringify(bars[b].map(e => e.v)) === JSON.stringify(cyc(x.v, c.P, 48 + b).map(e => e.v))), 'La basse doit revenir chez elle · ' + where);
          leaned++;
        }
        if (name === 'pair') {
          // Une même mesure peut contenir deux harmonies. Contrôler l'écriture et son interprétation.
          const chords = (events, V, Q, b) => {
            const at = {};
            for (const e of events(V, Q, 48 + b)) (at[Math.round(e.b * 96)] ??= []).push(midi(e.v, Q, V, 0));
            return Object.entries(at).map(([k, l]) => [k, [...new Set(l)].sort((p, q) => p - q)]);
          };
          for (const events of [scored, cyc]) {
            const moves = Array.from({ length: 8 }, (_, b) => {
              const now = Object.fromEntries(chords(events, v, P, b));
              return Math.max(0, ...chords(events, x.v, c.P, b).map(([k, l]) => (now[k] ?? []).filter(m => !l.includes(m)).length));
            });
            check(moves.every(m => m < 2) && [1, 3, 5, 7].some(b => moves[b]) && [0, 2, 4, 6].every(b => !moves[b]),
              'Une seule voix doit bouger · ' + events.name + ' ' + where + ' ' + moves);
          }
          turned++;
        }
      }
      // Le relais laisse le grave à la transition.
      for (const low of ['lean', 'pickup']) if (pick.idea.name === low && !pick.own) check(!labCraft.stage({ ...r, relay: true }, 3, 0).idea, 'Idée grave pendant un relais');
      if (pick.ending?.name === 'floor') {
        check(!labCraft.stage({ ...r, relay: true }, 4, 1)?.ending, 'Le grave ne revient pas pendant un relais');
        const E = compile(scoreCode(r, 4, 0, 1)),
          low = E.v.find(v => v.kind === 'bass'),
          kick = E.v.find(v => v.kind === 'kick'),
          count = (v, b) => cyc(v, E, 72 + b).length;
        check(!count(kick, 6) && !count(kick, 7) && count(low, 6) && count(low, 7) && low.p.gain(78.1) < low.p.gain(79.1), 'Le grave revient avant le kick · ' + where);
      }
      if (pick.ending?.name === 'lock') check(compile(scoreCode(r, 4, 0, 1)).v.filter(v => v.steps.some(x => x.fx === 'lock')).length > 1, 'Sillon absent · ' + where);
      if (pick.ending?.name === 'inhale') {
        const E = compile(scoreCode(r, 4, 0, 1));
        check(E.v.some(v => v.p.inhale) && E.v.every(v => cyc(v, E, 79).every(e => e.b * 16 < 14.6)), 'Les deux derniers pas doivent rester vides · ' + where);
      }
    }
    check(open.size >= 6, 'Trop peu d’idées ouvertes · ' + style + ' ' + [...open]);
  }
  // The wind is rewritten before the echo sounds. A preecho token alone is not proof of an attack.
  for (const seed of [1, 7, 21, 22, 26, 71]) {
    const style = 'tribalPsy', spec = styles[style],
      r = { ...setRecipe({ length: 128, bpm: spec.bpm }, { style, seed, root: spec.root, energy: 3 }), directed: true },
      name = labCraft.choose(r).ending?.name, code = scoreCode(r, 4, 0, 1), P = compile(code);
    if (name === 'ladder') {
      check(P.v.filter(v => v.p.veil).length >= 2, 'Paliers du rite · ' + seed);
      continue;
    }
    const wind = P.v.find(v => v.steps.some(step => step.k === 'preecho'));
    check(name === 'announce' && wind, 'Annonce du rite · ' + seed);
    const dry = compile(code.replace(' preecho 3 3/16 .64', '')), voice = dry.v.find(v => v.name === wind.name);
    check(Array.from({ length: 8 }, (_, b) => b + 72).some(b => {
      const before = cyc(voice, dry, b);
      return cyc(wind, P, b).some(e => (e.velocity ?? 1) > 0 && !before.some(x => Math.abs(x.b - e.b) < .001));
    }), 'Annonce muette · ' + seed);
  }
  check(names.every(k => used[k]?.size > 5), 'Idée confinée · ' + names.map(k => k + ' ' + (used[k]?.size ?? 0)));
  check(names.every(k => carried[k]?.size > 24), 'Idée refusée par trop de styles · ' + names.map(k => k + ' ' + (carried[k]?.size ?? 0)));
  check(Object.keys(labCraft.endings).every(k => closed[k]?.size > 20), 'Fin de break confinée');
  check(turned > 150 && leaned > 150, 'Contrôles trop rares · ' + turned + ' ' + leaned);
  // București garde ses gestes et en reçoit d'autres.
  {
    let own = 0,
      other = 0;
    for (let seed = 1; seed <= 240; seed++) {
      const id = roCraft.identity(seed),
        pick = labCraft.choose(setRecipe({ length: 128, bpm: 124 }, { style: 'roDub', seed, root: 'a', energy: 3, mode: id.mode, swing: id.swing }));
      pick.own ? own++ : other++;
      check(!pick.own || pick.idea.name === id.focus || pick.idea.name === roCraft.focus(id), 'Geste étranger au titre · ' + seed);
    }
    check(own > 60 && other > 60, 'București · ' + own + ' / ' + other);
  }
  // Instruments et images : partout aussi.
  for (const style of Object.keys(studies)) {
    const cast = new Set(),
      shown = new Set();
    for (let n = 0; n < 90; n++) {
      const seed = 19 + n * 4871,
        d = orchestration.design(style, seed);
      for (const id of [...d.cast, ...Object.values(d.band?.seats ?? {})]) if (fresh.includes(id)) cast.add(id);
      for (const mode of daImage.scenes(style, seed)) shown.add(mode);
    }
    check(cast.size > 1, 'Instruments de l’atelier absents · ' + style);
    check(shown.size > 7 && ['rebond', 'horloge', 'phare', 'plaque'].filter(v => shown.has(v)).length > 2, 'Images absentes · ' + style + ' ' + [...shown]);
  }

  // --- images
  check(VIS.length === TITLES.length && VIS.indexOf('noir') === 7 && VIS.indexOf('code') === 8 && VIS.indexOf('plaque') === 12, 'Numéros des images');
  const cv = document.createElement('canvas'),
    draw = createRenderer(cv);
  check(draw, 'WebGL2');
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  g.canvas.width = 160;
  g.canvas.height = 90;
  const seen = new Set();
  for (const mode of ['rebond', 'horloge', 'phare', 'plaque']) {
    draw(performance.now(), 160, 90, plain, false, { mode, pal: 'ambre', t: 0.55 });
    g.drawImage(cv, 0, 0);
    const d = g.getImageData(0, 0, 160, 90).data;
    let sum = 0,
      top = 0;
    for (let i = 0; i < d.length; i += 4) {
      sum += d[i] + d[i + 1] + d[i + 2];
      top = Math.max(top, d[i]);
    }
    check(sum / d.length > 1 && top > 90, 'Image noire · ' + mode);
    seen.add(sum);
  }
  check(seen.size === 4, 'Images identiques');
  const known = new Set([...NUM, ...FX, ...VIS, ...GLOBALS, ...DR, ...SY, ...Object.keys(studioTones.names), ...Object.keys(labCraft.ideas), ...Object.keys(labCraft.endings), ...Object.keys(WORDS), ...Object.keys(ARITY)]);
  for (const f of fiches) for (const word of f.emploi.par ?? []) check(known.has(word), f.id + ' renvoie à une commande inconnue · ' + word);
  const count = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.size]));
  return { styles: all.length, portees: count(carried), tirees: count(used), fins: count(closed) };
}

// La partition sur scène : ce que l'image montre doit être ce qui joue.
async function lanes() {
  const state = outputState(performance.now(), false, '', null, { mode: 'horloge', pal: 'lime' }).lanes;
  const c = mark.c - (onAir().P.offset || 0),
    D = onAir(),
    M = D === deckB ? deckB.mix : mix;
  const out = { length: state.length, wrong: 0, live: 0, c };
  for (const [i, v] of D.P.v.slice(0, 8).entries()) {
    const [mask, at, flash, here] = state.slice(i * 8, i * 8 + 4);
    const open = !v.mute && audible(v.name, D.P, M);
    if (!open) {
      if (here) out.wrong++;
      continue;
    }
    const abs = c * 16 + at,
      floor = Math.floor(abs);
    const near = [-1, 0, 1].flatMap(k => (c + k < 0 ? [] : cyc(v, D.P, c + k).map(e => Math.round((e.b + c + k) * 16)))).filter(s => s >= floor - 7 && s <= floor + 8);
    let want = 0;
    for (const s of near) want |= 1 << (s - floor + 7);
    if (want !== mask || flash < 0 || flash > 1) out.wrong++;
    if (mask) out.live++;
  }
  return out;
}

async function main() {
  assert.ok(fiches.every(f => ['jouee', 'presente', 'repere', 'ecartee'].includes(f.emploi?.etat)), 'Chaque fiche a un état');
  assert.ok(fiches.every(f => f.emploi.etat !== 'jouee' || f.emploi.par?.length), 'Une fiche jouée nomme sa commande');
  assert.ok(fiches.every(f => f.emploi.etat !== 'ecartee' || f.emploi.note), 'Une fiche écartée dit pourquoi');
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    const home = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
    await p.goto(home);
    console.log(JSON.stringify(await p.evaluate(engine, fiches.map(({ id, emploi }) => ({ id, emploi })))));

    // Un pont vidéo d'avant ne reçoit ni les voies ni un numéro d'image qu'il refuserait.
    const sent = await p.evaluate(() => {
      const out = [];
      for (const lanes of [false, true]) {
        const messages = [];
        link = { ready: true, lanes, due: 0, fps: 30, route: '', width: 1280, height: 720, ws: { readyState: WebSocket.OPEN, bufferedAmount: 0, send: m => messages.push(m) } };
        setVisual('plaque', 'lime', false);
        sendLinkState(performance.now(), true);
        const frame = JSON.parse(messages.at(-1));
        out.push({ mode: frame.mode, lanes: frame.lanes?.length ?? 0, size: messages.at(-1).length });
        link = null;
      }
      return out;
    });
    assert.deepEqual([sent[0].mode, sent[0].lanes, sent[1].mode, sent[1].lanes], [4, 0, 12, 64]);
    assert.ok(sent[1].size < 4096, 'Trame trop longue pour le pont · ' + sent[1].size);

    await p.goto(home + '?live=hypnotic');
    await p.evaluate(() => studioTones.ready);
    await p.click('#auto');
    await p.waitForFunction(() => playing && mark && mark.c >= 1, null, { timeout: 20000 });
    for (let i = 0; i < 3; i++) {
      const view = await p.evaluate(lanes);
      assert.equal(view.length, 64);
      assert.equal(view.wrong, 0, 'L’image ne suit pas la partition · mesure ' + view.c);
      assert.ok(view.live > 0, 'Aucune voix à l’image');
      await p.waitForTimeout(700);
    }

    await p.goto(home);
    await p.click('#craft');
    const links = await p.locator('#craftList .studies[data-lot="2"] a').evaluateAll(list => list.map(a => a.href));
    assert.equal(links.length, 7);
    for (const [i, url] of links.entries()) {
      await p.goto(url);
      await p.waitForSelector('#studyCompare');
      const ok = await p.evaluate(() => {
        const { key, lane } = liveStudy,
          has = P => P.v.some(v => v.p[key] || v.steps.some(s => s.k === key || s.fx === key));
        return !canSave && !has(live.P) && has(deckB.P) && (key === 'hocket' || live.P.v[lane].name === deckB.P.v[lane].name) && cross === 1;
      });
      assert.ok(ok, 'Étude ' + (i + 12));
      await p.click('#studyLabel');
      assert.ok(await p.evaluate(() => tb.selectionEnd > tb.selectionStart));
      if (i === 3) {
        await p.click('#play');
        await p.waitForFunction(() => playing && mark?.c >= 1, null, { timeout: 15000 });
        await p.click('#play');
      }
    }
    assert.deepEqual(errors, []);
    console.log('Langage, retours, instruments, idées, images, pont, études et 180 fiches OK');
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
