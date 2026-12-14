// node outils/disques.cjs <dossier|fichier…> [--max 60] [--graine 1] [--filtre texte] [--json disques.json] [--reprendre]
// node outils/disques.cjs --banc calibre.wav [--json banc.json]     les titres d'un banc de outils/calibre.cjs
// Mesure des disques du commerce pour donner des repères à une niche : tempo, structure
// (entrée, breaks, retour), section pleine (niveau, spectre, stéréo, grilles d'attaques, grave
// entre deux kicks, note du grave), puis écart entre disques. Le même relevé passe sur un rendu
// de Tripudium, pour comparer avec les mêmes instruments de mesure.
// Décodage local par ffmpeg, Node seul, aucun envoi réseau. Seules des mesures sortent du fichier :
// garder le rapport hors du dépôt quand il nomme des disques d'une banque personnelle.
'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  { spawnSync } = require('node:child_process');
const { readWav, analyse, compare, kWeight, fft, pass, twice } = require('./mesure.cjs');

const SR = 48000,
  db = v => 10 * Math.log10(Math.max(v, 1e-14)),
  round = (v, n = 2) => (Number.isFinite(v) ? Math.round(v * 10 ** n) / 10 ** n : null);
const quantile = (values, q) => {
  const s = Float64Array.from(values).sort();
  return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))] : NaN;
};
const mean = v => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);

function decode(file) {
  if (/\.wav$/i.test(file)) {
    const w = readWav(file);
    if (w.sr === SR) return w;
  }
  const r = spawnSync(
    'ffmpeg',
    ['-v', 'error', '-nostdin', '-i', file, '-map', '0:a:0', '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'],
    { maxBuffer: 2 ** 31 - 1 }
  );
  if (r.status !== 0 || !r.stdout?.length) throw Error('ffmpeg : ' + String(r.stderr || r.error).slice(0, 200));
  const n = Math.floor(r.stdout.length / 8),
    raw = r.stdout,
    l = new Float32Array(n),
    rr = new Float32Array(n);
  const view = raw.byteOffset % 4 ? null : new Float32Array(raw.buffer, raw.byteOffset, n * 2);
  for (let i = 0; i < n; i++) {
    l[i] = view ? view[2 * i] : raw.readFloatLE(8 * i);
    rr[i] = view ? view[2 * i + 1] : raw.readFloatLE(8 * i + 4);
  }
  return { sr: SR, ch: [l, rr], n };
}

// Enveloppe à 1 kHz et montée sur 6 ms, comme le relevé de rythme de mesure.cjs.
function fluxOf(x) {
  const hop = SR / 1000,
    n = Math.floor(x.length / hop) - 4,
    sums = new Float64Array(n + 4),
    env = new Float32Array(Math.max(0, n)),
    flux = new Float32Array(Math.max(0, n));
  for (let j = 0; j < n + 4; j++) {
    let s = 0;
    for (let i = j * hop, e = i + hop; i < e; i++) s += x[i] * x[i];
    sums[j] = s;
  }
  for (let j = 0; j < n; j++) env[j] = Math.sqrt((sums[j] + sums[j + 1] + sums[j + 2] + sums[j + 3]) / (4 * hop));
  for (let j = 6; j < n; j++) flux[j] = Math.max(0, env[j] - env[j - 6]);
  return flux;
}

// Tempo constant d'une production sur grille : autocorrélation du grave, puis période affinée sur
// la phase de toutes les attaques. La résolution dépasse le centième de BPM sur un titre entier.
function tempoOf(flux, range = [112, 165]) {
  const n = flux.length;
  let best = -1,
    lag0 = 0;
  for (let lag = Math.floor(60000 / range[1]); lag <= Math.ceil(60000 / range[0]); lag++) {
    let s = 0;
    for (let j = 0; j + lag < n; j += 3) s += flux[j] * flux[j + lag];
    if (s > best) {
      best = s;
      lag0 = lag;
    }
  }
  const sample = [];
  for (let j = 0; j < n; j += 7) sample.push(flux[j]);
  const top = quantile(sample, 0.997) || 1e-9,
    on = [];
  for (let j = 3; j < n - 3; j++) {
    const v = flux[j];
    if (v < 0.3 * top || v < flux[j - 1] || v <= flux[j + 1] || v < flux[j - 2] || v < flux[j + 2]) continue;
    if (on.length && j - on.at(-1)[0] < 120) {
      if (v > on.at(-1)[1]) on[on.length - 1] = [j, Math.min(v, 2 * top)];
      continue;
    }
    on.push([j, Math.min(v, 2 * top)]);
  }
  const score = P => {
    let c = 0,
      s = 0;
    const w = (2 * Math.PI) / P;
    for (const [t, v] of on) {
      c += v * Math.cos(w * t);
      s += v * Math.sin(w * t);
    }
    return [Math.hypot(c, s), Math.atan2(s, c)];
  };
  let P = lag0,
    high = 0;
  for (let k = -1500; k <= 1500; k++) {
    const p = lag0 * (1 + k * 1e-5),
      m = score(p)[0];
    if (m > high) {
      high = m;
      P = p;
    }
  }
  const centre = P;
  for (let k = -12; k <= 12; k++) {
    const p = centre * (1 + k * 8e-7),
      m = score(p)[0];
    if (m > high) {
      high = m;
      P = p;
    }
  }
  let bpm = 60000 / P;
  // Les productions sortent à un tempo entier : s'y ranger quand la mesure en est tout près.
  const whole = Math.round(bpm);
  if (Math.abs(bpm - whole) < 0.045 && score(60000 / whole)[0] > 0.96 * high) {
    bpm = whole;
    P = 60000 / whole;
  }
  const [m, a] = score(P),
    weight = on.reduce((s, o) => s + o[1], 0) || 1;
  return { bpm, period: P, t0: (((a / (2 * Math.PI)) * P) % P + P) % P, surete: m / weight, attaques: on.length };
}

const perBeat = (x, cuts) => {
  const out = new Float64Array(cuts.length - 1);
  for (let k = 0; k + 1 < cuts.length; k++) {
    let s = 0;
    for (let i = cuts[k]; i < cuts[k + 1]; i++) s += x[i] * x[i];
    out[k] = s / Math.max(1, cuts[k + 1] - cuts[k]);
  }
  return out;
};
const noteName = m => ['do', 'do#', 'ré', 'ré#', 'mi', 'fa', 'fa#', 'sol', 'sol#', 'la', 'la#', 'si'][((Math.round(m) % 12) + 12) % 12];

// Note dominante du grave et répartition des douze classes de hauteur entre 30 et 200 Hz.
function lowNote(x) {
  const N = 65536,
    win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)),
    power = new Float64Array(N / 2),
    re = new Float64Array(N),
    im = new Float64Array(N);
  for (let at = 0; at + N <= x.length; at += N / 2) {
    for (let i = 0; i < N; i++) {
      re[i] = x[at + i] * win[i];
      im[i] = 0;
    }
    fft(re, im);
    for (let k = 1; k < N / 2; k++) power[k] += re[k] * re[k] + im[k] * im[k];
  }
  const bin = f => Math.round((f * N) / SR),
    chroma = new Float64Array(12);
  let top = bin(32);
  for (let k = bin(32); k <= bin(110); k++) if (power[k] > power[top]) top = k;
  const a = Math.log(power[top - 1] + 1e-30),
    b = Math.log(power[top] + 1e-30),
    c = Math.log(power[top + 1] + 1e-30),
    bend = a - 2 * b + c,
    hz = ((top + (bend < -1e-9 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / bend)) : 0)) * SR) / N;
  for (let k = bin(30); k <= bin(200); k++) {
    const midi = 69 + 12 * Math.log2((k * SR) / N / 440);
    chroma[((Math.round(midi) % 12) + 12) % 12] += power[k];
  }
  const sum = chroma.reduce((s, v) => s + v, 0) || 1,
    midi = 69 + 12 * Math.log2(hz / 440);
  return { hz: round(hz, 1), midi: round(midi, 2), note: noteName(midi), chroma: Array.from(chroma, v => round(v / sum, 3)) };
}

// Section pleine : relevé de mesure.cjs, grave par double croche et note du grave.
function fullSection(ch, mid, a, z, bpm, label) {
  const plein = analyse([ch[0].subarray(a, z), ch[1].subarray(a, z)], SR, bpm, 0, label);
  // Grave entre deux kicks : énergie de 30 à 120 Hz par double croche, rapportée au pas du kick.
  const lowBand = twice(twice(mid.subarray(a, z), pass('high', 30, SR)), pass('low', 120, SR)),
    step = (15 / bpm) * SR,
    total = Math.floor(lowBand.length / step / 16) * 16,
    steps = new Float64Array(16);
  for (let s = 0; s < total; s++) {
    let e = 0;
    const i0 = Math.round(s * step),
      i1 = Math.min(lowBand.length, Math.round((s + 1) * step));
    for (let i = i0; i < i1; i++) e += lowBand[i] * lowBand[i];
    steps[s % 16] += e / Math.max(1, i1 - i0);
  }
  const quarter = [0, 1, 2, 3].map(q => steps[q] + steps[q + 4] + steps[q + 8] + steps[q + 12]),
    low = lowNote(mid.subarray(a, z)),
    // Classes de hauteur rapportées à la note du grave : ce que le titre joue au-dessus d'elle.
    root = ((Math.round(low.midi) % 12) + 12) % 12;
  return {
    root,
    plein,
    graveParPas: Array.from(steps, v => round(db(v / Math.max(...steps)), 1)),
    graveEntreKicks: round(db((quarter[1] + quarter[2] + quarter[3]) / 3 / Math.max(1e-20, quarter[0])), 1),
    graveContretemps: round(db(quarter[2] / Math.max(1e-20, (quarter[1] + quarter[3]) / 2)), 1),
    graveLevee: round(db(quarter[3] / Math.max(1e-20, quarter[1])), 1),
    grave: low,
    degres: plein.chroma.map((_, i) => round(plein.chroma[(i + root) % 12], 4))
  };
}

function measure(file) {
  const { ch, n } = decode(file),
    secs = n / SR;
  if (secs < 100) throw Error('trop court (' + Math.round(secs) + ' s)');
  const mid = new Float32Array(n);
  for (let i = 0; i < n; i++) mid[i] = (ch[0][i] + ch[1][i]) / 2;
  let band = twice(mid, pass('low', 150, SR));
  const fluxLow = fluxOf(band),
    T = tempoOf(fluxLow),
    P = T.period / 1000,
    // La montée culmine quelques millisecondes après le début de l'attaque.
    t0 = Math.max(0, (T.t0 - 6) / 1000),
    K = Math.floor((secs - t0) / P),
    cuts = Array.from({ length: K + 1 }, (_, k) => Math.min(n, Math.round((t0 + k * P) * SR)));
  const eLow = perBeat(band, cuts);
  band = twice(twice(mid, pass('high', 180, SR)), pass('low', 2600, SR));
  const eMid = perBeat(band, cuts),
    fluxMid = fluxOf(band);
  band = twice(mid, pass('high', 3200, SR));
  const eHigh = perBeat(band, cuts),
    fluxHigh = fluxOf(band);
  band = kWeight(mid, SR);
  const eK = perBeat(band, cuts);
  band = null;

  // Kick : montée du grave au voisinage du temps.
  const kick = new Float64Array(K);
  for (let k = 0; k < K; k++) {
    const c = Math.round(T.t0 + k * T.period);
    for (let j = Math.max(0, c - 30); j < Math.min(fluxLow.length, c + 55); j++) if (fluxLow[j] > kick[k]) kick[k] = fluxLow[j];
  }
  const kickRef = quantile(kick, 0.75) || 1e-9,
    hasKick = Array.from(kick, v => v > 0.3 * kickRef);
  // Battue sans grave : le médium attaque sur le temps bien plus qu'une double croche avant.
  const pulse = new Float64Array(K),
    upbeat = new Float64Array(K);
  for (let k = 0; k < K; k++)
    for (const [out, shift] of [[pulse, 0], [upbeat, -0.25]]) {
      const c = Math.round(T.t0 + (k + shift) * T.period);
      for (let j = Math.max(0, c - 30); j < Math.min(fluxMid.length, c + 55); j++) if (fluxMid[j] > out[k]) out[k] = fluxMid[j];
    }
  const pulseRef = quantile(Array.from(pulse).filter((v, k) => hasKick[k]), 0.5) || 1e-9,
    hasPulse = Array.from(pulse, (v, k) => v > 0.35 * pulseRef && v > 1.6 * upbeat[k]);

  // Les changements durables tombent sur le premier temps d'une phrase de huit mesures.
  const floor = v => Math.max(v, -60),
    feat = [eLow, eMid, eHigh].map(e => {
      const d = Array.from(e, db),
        top = quantile(d, 0.95);
      return d.map(v => floor(v - top));
    }),
    sums = feat.map(f => {
      const s = new Float64Array(K + 1);
      for (let k = 0; k < K; k++) s[k + 1] = s[k] + f[k];
      return s;
    });
  const novelty = new Float64Array(K);
  for (let k = 16; k + 16 <= K; k++)
    for (const s of sums) novelty[k] += Math.abs((s[k + 16] - s[k]) / 16 - (s[k] - s[k - 16]) / 16);
  const align = new Float64Array(32);
  for (let k = 0; k < K; k++) align[k % 32] += novelty[k];
  const entries = [];
  for (let k = 0; k + 8 <= K; k++) {
    if (!hasKick.slice(k, k + 8).every(Boolean)) continue;
    if (k >= 4 ? hasKick.slice(k - 4, k).some(Boolean) : entries.length) continue;
    entries.push(k);
  }
  const votes4 = [0, 0, 0, 0],
    votes = new Float64Array(32);
  for (const k of entries) {
    votes4[k % 4]++;
    votes[k % 32]++;
  }
  const lead = Math.max(...align) || 1,
    phase4 = votes4.indexOf(Math.max(...votes4));
  let o = phase4;
  for (let j = phase4; j < 32; j += 4) if (align[j] / lead + 0.6 * votes[j] > align[o] / lead + 0.6 * votes[o]) o = j;
  const firstBeat = hasKick.findIndex((v, k) => v && hasKick[k + 1] && hasKick[k + 2] && hasKick[k + 3]),
    phase = o % 4,
    B = Math.floor((K - phase) / 4),
    phrase = (o >> 2) % 8;
  const sorted = Array.from(align).sort((a, b) => b - a);

  // Par mesure.
  const thr = f => 0.2 * (quantile(Array.from({ length: Math.ceil(f.length / 7) }, (_, i) => f[i * 7]), 0.997) || 1e-9),
    tMid = thr(fluxMid),
    tHigh = thr(fluxHigh);
  const count = (f, t, from, to) => {
    let c = 0,
      last = -99;
    for (let j = Math.max(2, from); j < Math.min(f.length - 2, to); j++)
      if (f[j] > t && f[j] >= f[j - 1] && f[j] > f[j + 1] && j - last > 40) {
        c++;
        last = j;
      }
    return c;
  };
  const bars = Array.from({ length: B }, (_, b) => {
    const k = phase + 4 * b,
      avg = e => db((e[k] + e[k + 1] + e[k + 2] + e[k + 3]) / 4),
      from = Math.round(T.t0 + k * T.period),
      to = Math.round(T.t0 + (k + 4) * T.period);
    return {
      kicks: hasKick[k] + hasKick[k + 1] + hasKick[k + 2] + hasKick[k + 3],
      pulses: hasPulse[k] + hasPulse[k + 1] + hasPulse[k + 2] + hasPulse[k + 3],
      k: avg(eK),
      low: avg(eLow),
      mid: avg(eMid),
      high: avg(eHigh),
      last: db(eK[k + 3]),
      onMid: count(fluxMid, tMid, from, to),
      onHigh: count(fluxHigh, tHigh, from, to)
    };
  });
  const on = bars.map(b => b.kicks >= 3),
    full = quantile(bars.filter((b, i) => on[i]).map(b => b.k), 0.6),
    fullLow = quantile(bars.filter((b, i) => on[i]).map(b => b.low), 0.6),
    fullHigh = quantile(bars.filter((b, i) => on[i]).map(b => b.high), 0.6);
  const sounding = bars.map(b => b.k > full - 30),
    first = on.findIndex((v, i) => v && on[i + 1] && on[i + 2] && on[i + 3]),
    lastOn = on.length - 1 - [...on].reverse().findIndex((v, i, a) => v && a[i + 1] && a[i + 2] && a[i + 3]);
  if (first < 0) throw Error('aucun kick régulier');
  const breaks = [];
  for (let b = first; b <= lastOn; b++) {
    if (on[b]) continue;
    let e = b;
    while (e <= lastOn && !on[e]) e++;
    const slice = bars.slice(b, e);
    breaks.push({
      debut: b,
      longueur: e - b,
      place: round((b - first) / Math.max(1, lastOn - first), 3),
      niveau: round(mean(slice.map(x => x.k)) - full, 1),
      grave: round(mean(slice.map(x => x.low)) - fullLow, 1),
      aigu: round(mean(slice.map(x => x.high)) - fullHigh, 1)
    });
    b = e;
  }
  const long = breaks.filter(x => x.longueur >= 4),
    main = long.reduce((a, x) => (!a || x.longueur >= a.longueur ? x : a), null);
  const run = (from, len) => {
    let c = 0;
    for (let b = from; b < from + len && b < B; b++) c += on[b] ? 1 : 0;
    return c;
  };
  // Section pleine : seize mesures après le break principal, sinon les seize plus fortes.
  let drop = main ? main.debut + main.longueur : -1;
  if (drop < 0 || run(drop, 16) < 14) {
    let top = -Infinity;
    for (let b = first; b + 16 <= B; b++) {
      if (run(b, 16) < 15) continue;
      const v = mean(bars.slice(b, b + 16).map(x => x.k));
      if (v > top) {
        top = v;
        drop = b;
      }
    }
  }
  if (drop < 0) throw Error('aucune section pleine de seize mesures');
  const cut = (from, len) => {
    const a = cuts[phase + 4 * from],
      z = cuts[Math.min(K, phase + 4 * (from + len))];
    return [ch[0].subarray(a, z), ch[1].subarray(a, z)];
  };
  const label = path.basename(file).replace(/\.[^.]+$/, ''),
    full16 = fullSection(ch, mid, cuts[phase + 4 * drop], cuts[Math.min(K, phase + 4 * (drop + 16))], T.bpm, label),
    { plein, root } = full16;

  const before = main && main.debut - first >= 16 ? analyse(cut(main.debut - 16, 16), SR, T.bpm, 0, 'avant') : null,
    pause = main && main.longueur >= 8 ? analyse(cut(main.debut, main.longueur), SR, T.bpm, 0, 'break') : null;
  let montee = null;
  if (main) {
    // Fin du break : montée de l'aigu, attaques qui se resserrent, silence avant le retour.
    const tail = bars.slice(Math.max(main.debut, main.debut + main.longueur - 8), main.debut + main.longueur),
      half = tail.length >> 1,
      head = tail.slice(0, half),
      end = tail.slice(half);
    montee = {
      aigu: round(mean(end.map(x => x.high)) - mean(head.map(x => x.high)), 1),
      niveau: round(mean(end.map(x => x.k)) - mean(head.map(x => x.k)), 1),
      attaques: [round(mean(head.map(x => x.onMid + x.onHigh)), 1), round(mean(end.map(x => x.onMid + x.onHigh)), 1)],
      dernierTemps: round(tail.at(-1).last - tail.at(-1).k, 1)
    };
  }
  const trame = bars
    .map((b, i) => (!sounding[i] ? ' ' : b.kicks >= 3 ? 'K' : b.kicks ? 'k' : b.pulses >= 3 ? 'h' : b.k > full - 9 ? '=' : '.'))
    .join('');
  return {
    fichier: label,
    secondes: round(secs, 1),
    bpm: round(T.bpm, 3),
    surete: round(T.surete, 3),
    mesures: B,
    phraseSure: round(sorted[0] / Math.max(1e-9, sorted[1]), 2),
    premierTemps: firstBeat < 0 ? null : (((firstBeat - phase) % 4) + 4) % 4,
    phrase,
    entree: first,
    entreeBattue: bars.slice(0, first).filter(b => b.pulses >= 3).length,
    entrees: entries.length,
    sortie: B - 1 - lastOn,
    kickPart: round(on.filter(Boolean).length / Math.max(1, sounding.filter(Boolean).length), 3),
    coupes: bars.filter((b, i) => i > first && i < lastOn && b.kicks > 0 && b.kicks < 4 && on[i - 1]).length,
    breaks,
    principal: main,
    plein: { debut: drop, ...plein },
    graveParPas: full16.graveParPas,
    graveEntreKicks: full16.graveEntreKicks,
    graveContretemps: full16.graveContretemps,
    graveLevee: full16.graveLevee,
    grave: full16.grave,
    degres: full16.degres,
    avant: before && { lufs: before.lufs, bandes: before.bandes, rythme: before.rythme },
    retour: before && {
      lufs: round(plein.lufs - before.lufs, 2),
      aigu: round(plein.bandes.presence - before.bandes.presence, 1),
      air: round(plein.bandes.air - before.bandes.air, 1)
    },
    pause: pause && { lufs: round(pause.lufs - plein.lufs, 2), bandes: pause.bandes, chroma: pause.chroma.map((_, i) => pause.chroma[(i + root) % 12]), largeur: pause.largeur },
    montee,
    trame
  };
}

const NUMBERS = {
  bpm: r => r.bpm,
  'durée (s)': r => r.secondes,
  mesures: r => r.mesures,
  'entrée sans kick plein (mesures)': r => r.entree,
  'dont battue sans grave (mesures)': r => r.entreeBattue,
  'part des mesures avec kick': r => r.kickPart,
  'breaks de 4 mesures et plus': r => r.breaks.filter(b => b.longueur >= 4).length,
  'break principal (mesures)': r => r.principal?.longueur,
  'place du break principal': r => r.principal?.place,
  'niveau du break (dB)': r => r.principal?.niveau,
  'grave du break (dB)': r => r.principal?.grave,
  'montée de l’aigu en fin de break (dB)': r => r.montee?.aigu,
  'dernier temps avant le retour (dB)': r => r.montee?.dernierTemps,
  'retour face à l’avant-break (LU)': r => r.retour?.lufs,
  'LUFS section pleine': r => r.plein.lufs,
  'crête vraie (dBTP)': r => r.plein.creteVraie,
  'PLR section pleine': r => r.plein.plr,
  'facteur de crête': r => r.plein.facteurCrete,
  'largeur (dB)': r => r.plein.largeur,
  corrélation: r => r.plein.correlation,
  'grave latéral (dB)': r => r.plein.graveLateral,
  'pente spectrale (dB/oct)': r => r.plein.pente,
  centroïde: r => r.plein.centroide,
  'sub 20-60': r => r.plein.bandes.sub,
  'grave 60-120': r => r.plein.bandes.grave,
  'bas-médium 120-300': r => r.plein.bandes.basMedium,
  'médium 300-1200': r => r.plein.bandes.medium,
  'haut-médium 1200-4000': r => r.plein.bandes.hautMedium,
  'présence 4000-8000': r => r.plein.bandes.presence,
  'air 8000-16000': r => r.plein.bandes.air,
  'grave entre les kicks (dB)': r => r.graveEntreKicks,
  'contretemps du grave (dB)': r => r.graveContretemps,
  'levée du grave avant le kick (dB)': r => r.graveLevee,
  'note du grave (Hz)': r => r.grave.hz,
  'retard des doubles impaires, aigu (ms)': r => r.plein.rythme.aigu.retardImpairs,
  'densité d’attaques, médium': r => r.plein.rythme.medium.densite,
  'densité d’attaques, aigu': r => r.plein.rythme.aigu.densite
};
function summary(rows) {
  const out = {};
  for (const [name, get] of Object.entries(NUMBERS)) {
    const v = rows.map(get).filter(Number.isFinite);
    if (v.length) out[name] = { n: v.length, q1: round(quantile(v, 0.25)), mediane: round(quantile(v, 0.5)), q3: round(quantile(v, 0.75)), min: round(Math.min(...v)), max: round(Math.max(...v)) };
  }
  const grid = band => Array.from({ length: 16 }, (_, s) => round(quantile(rows.map(r => r.plein.rythme[band].grille[s]), 0.5), 2));
  const far = { timbre: [], harmonie: [], rythme: [], equilibre: [] };
  for (let i = 0; i < rows.length; i++)
    for (let j = i + 1; j < rows.length; j++) {
      const d = compare(rows[i].plein, rows[j].plein);
      for (const k in far) far[k].push(d[k]);
    }
  const notes = {};
  for (const r of rows) notes[r.grave.note] = (notes[r.grave.note] ?? 0) + 1;
  return {
    disques: rows.length,
    mesures: out,
    grilles: { grave: grid('grave'), medium: grid('medium'), aigu: grid('aigu') },
    graveParPas: Array.from({ length: 16 }, (_, s) => round(quantile(rows.map(r => r.graveParPas[s]), 0.5), 1)),
    degres: Array.from({ length: 12 }, (_, s) => round(mean(rows.map(r => r.degres[s])), 3)),
    notesDuGrave: notes,
    ecarts: Object.fromEntries(Object.entries(far).map(([k, v]) => [k, v.length ? { q1: round(quantile(v, 0.25), 3), mediane: round(quantile(v, 0.5), 3), q3: round(quantile(v, 0.75), 3) } : null]))
  };
}

function print(s, failed) {
  console.log('\n' + s.disques + ' disques mesurés, ' + failed + ' échecs');
  for (const [k, v] of Object.entries(s.mesures)) console.log('  ' + k.padEnd(42) + String(v.mediane).padStart(8) + '  [' + v.q1 + ' ; ' + v.q3 + ']  de ' + v.min + ' à ' + v.max + '  (n=' + v.n + ')');
  console.log('  grave par pas    ' + s.graveParPas.join(' '));
  console.log('  grille grave     ' + s.grilles.grave.join(' '));
  console.log('  grille médium    ' + s.grilles.medium.join(' '));
  console.log('  grille aigu      ' + s.grilles.aigu.join(' '));
  console.log('  degrés           ' + s.degres.join(' '));
  console.log('  notes du grave   ' + JSON.stringify(s.notesDuGrave));
  console.log('  écarts entre disques ' + JSON.stringify(s.ecarts));
}

function bench(file) {
  const info = JSON.parse(fs.readFileSync(file.replace(/\.wav$/i, '.json'), 'utf8')),
    { ch, n } = decode(file),
    mid = new Float32Array(n);
  for (let i = 0; i < n; i++) mid[i] = (ch[0][i] + ch[1][i]) / 2;
  return info.titres.map(t => {
    const at = b => Math.min(n, Math.round((info.seconde0 + b * info.mesure) * SR)),
      s = fullSection(ch, mid, at(t.debut + info.duree - 16), at(t.debut + info.duree), info.bpm, t.titre + ' · ' + t.graine);
    return { fichier: s.plein.extrait, bpm: info.bpm, intention: t.intention, breaks: [], plein: s.plein, graveParPas: s.graveParPas, graveEntreKicks: s.graveEntreKicks, graveContretemps: s.graveContretemps, graveLevee: s.graveLevee, grave: s.grave, degres: s.degres };
  });
}

function main() {
  const argv = process.argv.slice(2),
    o = { max: 0, graine: 1, filtre: '', json: null, banc: null },
    rest = [];
  let resume = false;
  for (let i = 0; i < argv.length; i++) {
    const m = /^--(\w+)$/.exec(argv[i]);
    if (m && m[1] === 'reprendre') resume = true;
    else if (m && Object.hasOwn(o, m[1])) o[m[1]] = argv[++i];
    else rest.push(argv[i]);
  }
  if (o.banc) {
    const rows = bench(o.banc),
      s = summary(rows);
    if (o.json) fs.writeFileSync(o.json, JSON.stringify({ resume: s, disques: rows }, null, 1) + '\n');
    return print(s, 0);
  }
  if (!rest.length) throw Error('Usage : node outils/disques.cjs <dossier|fichier…> [--max n] [--graine n] [--filtre texte] [--json sortie.json] [--reprendre]');
  let files = [];
  for (const p of rest) {
    if (fs.statSync(p).isDirectory())
      files.push(...fs.readdirSync(p, { recursive: true }).map(f => path.join(p, String(f))).filter(f => /\.(flac|mp3|wav|m4a|aiff?|ogg)$/i.test(f)));
    else files.push(p);
  }
  files.sort();
  if (o.filtre) files = files.filter(f => f.toLowerCase().includes(String(o.filtre).toLowerCase()));
  // Échantillon reproductible.
  let seed = Number(o.graine) >>> 0 || 1;
  const dice = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = files.length - 1; i > 0; i--) {
    const j = Math.floor(dice() * (i + 1));
    [files[i], files[j]] = [files[j], files[i]];
  }
  if (Number(o.max) > 0) files.length = Math.min(files.length, Number(o.max));
  const rows = resume && o.json && fs.existsSync(o.json) ? JSON.parse(fs.readFileSync(o.json, 'utf8')).disques : [],
    done = new Set(rows.map(r => r.fichier)),
    failed = [];
  const save = () => o.json && fs.writeFileSync(o.json, JSON.stringify({ resume: summary(rows), echecs: failed, disques: rows }, null, 1) + '\n');
  for (const [i, file] of files.entries()) {
    const name = path.basename(file).replace(/\.[^.]+$/, '');
    if (done.has(name)) continue;
    const started = Date.now();
    try {
      const r = measure(file);
      rows.push(r);
      console.log(
        String(i + 1).padStart(3) + '/' + files.length + ' ' + name.slice(0, 44).padEnd(44) + ' ' + String(r.bpm).padEnd(7) + r.mesures + ' mes. · break ' +
          (r.principal ? r.principal.longueur + ' à ' + r.principal.place : '—') + ' · ' + r.plein.lufs + ' LUFS · ' + r.grave.note + ' · ' + ((Date.now() - started) / 1000).toFixed(1) + ' s'
      );
    } catch (e) {
      failed.push({ fichier: name, erreur: e.message });
      console.log(String(i + 1).padStart(3) + '/' + files.length + ' ' + name.slice(0, 44).padEnd(44) + ' échec : ' + e.message);
    }
    if (i % 5 === 4) save();
  }
  save();
  print(summary(rows), failed.length);
}
if (require.main === module) main();
module.exports = { measure, summary, tempoOf, fluxOf };
