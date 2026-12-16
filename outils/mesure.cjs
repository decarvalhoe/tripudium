// node outils/mesure.cjs rendu.wav [autre.wav …] [--json mesures.json] [--titres] [--long]
// --long conserve les octets WAV et décode par tranches. Le spectre et le groove
// restent dans les fiches par titre. Le bilan inclut les recouvrements.
// Mesures objectives d'un rendu : loudness BS.1770, crête vraie, dynamique, équilibre
// spectral, stéréo et mono, stabilité du grave, empreinte rythmique, timbre et harmonie.
// Avec --titres, le rapport JSON du rendu (même nom, .json) découpe le set en titres et
// compare leurs empreintes. Node seul, aucune dépendance, aucun envoi réseau.
'use strict';
const fs = require('node:fs'),
  path = require('node:path');

/* ---------- lecture ---------- */
function readWav(file, byPart = false) {
  const b = fs.readFileSync(file);
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WAVE') throw Error('WAV attendu : ' + file);
  let at = 12,
    fmt = null,
    data = null;
  while (at + 8 <= b.length) {
    const id = b.toString('latin1', at, at + 4),
      size = b.readUInt32LE(at + 4);
    if (id === 'fmt ')
      fmt = {
        tag: b.readUInt16LE(at + 8),
        ch: b.readUInt16LE(at + 10),
        sr: b.readUInt32LE(at + 12),
        bits: b.readUInt16LE(at + 22)
      };
    if (id === 'data') {
      data = b.subarray(at + 8, Math.min(b.length, at + 8 + size));
      break;
    }
    at += 8 + size + (size & 1);
  }
  if (!fmt || !data) throw Error('WAV incomplet : ' + file);
  const float = fmt.tag === 3 || (fmt.tag === 65534 && fmt.bits === 32 && b.readUInt16LE(at - 8 - 16 + 24 + 8) === 3);
  const bytes = fmt.bits / 8,
    n = Math.floor(data.length / bytes / fmt.ch);
  const read = (from, to) => {
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to > n || from > to) throw Error('Plage PCM invalide');
    const ch = Array.from({ length: fmt.ch }, () => new Float32Array(to-from));
    for (let i = 0, p = from * fmt.ch * bytes; i < to-from; i++)
      for (let c = 0; c < fmt.ch; c++, p += bytes)
        ch[c][i] =
          bytes === 2
            ? data.readInt16LE(p) / 32768
            : bytes === 3
              ? data.readIntLE(p, 3) / 8388608
              : float
                ? data.readFloatLE(p)
                : data.readInt32LE(p) / 2147483648;
    if (ch.length === 1) ch.push(ch[0]);
    return ch.slice(0,2);
  };
  return byPart ? {sr:fmt.sr, n, read} : { sr: fmt.sr, ch: read(0,n), n };
}

/* ---------- filtres ---------- */
function biquad(x, [b0, b1, b2, a1, a2], out = new Float32Array(x.length)) {
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i],
      y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = v;
    y2 = y1;
    y1 = y;
    out[i] = y;
  }
  return out;
}
// RBJ, Q de Butterworth par défaut.
function pass(type, hz, sr, Q = Math.SQRT1_2) {
  const w = (2 * Math.PI * hz) / sr,
    c = Math.cos(w),
    al = Math.sin(w) / (2 * Q),
    a0 = 1 + al;
  const b = type === 'low' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -(1 + c), (1 + c) / 2];
  return [b[0] / a0, b[1] / a0, b[2] / a0, (-2 * c) / a0, (1 - al) / a0];
}
const twice = (x, k) => biquad(biquad(x, k), k);
function kWeight(x, sr) {
  // ITU-R BS.1770-4 : étagère de tête puis passe-haut RLB, recalculés pour la fréquence d'échantillonnage.
  let K = Math.tan((Math.PI * 1681.974450955533) / sr);
  const Vh = 10 ** (3.999843853973347 / 20),
    Vb = Vh ** 0.4996667741545416,
    Q = 0.7071752369554196;
  let a0 = 1 + K / Q + K * K;
  const shelf = [
    (Vh + (Vb * K) / Q + K * K) / a0,
    (2 * (K * K - Vh)) / a0,
    (Vh - (Vb * K) / Q + K * K) / a0,
    (2 * (K * K - 1)) / a0,
    (1 - K / Q + K * K) / a0
  ];
  K = Math.tan((Math.PI * 38.13547087602444) / sr);
  const Q2 = 0.5003270373238773;
  a0 = 1 + K / Q2 + K * K;
  return biquad(biquad(x, shelf), [1, -2, 1, (2 * (K * K - 1)) / a0, (1 - K / Q2 + K * K) / a0]);
}
const db = v => 10 * Math.log10(Math.max(v, 1e-12)),
  amp = v => 20 * Math.log10(Math.max(v, 1e-9)),
  round = (v, n = 2) => (Number.isFinite(v) ? Math.round(v * 10 ** n) / 10 ** n : null);

/* ---------- loudness ---------- */
function loudness(ch, sr) {
  const hop = Math.round(sr / 10),
    blocks = Math.floor(ch[0].length / hop);
  const ms = new Float64Array(blocks);
  for (const c of ch) {
    const k = kWeight(c, sr);
    for (let j = 0; j < blocks; j++) {
      let s = 0;
      for (let i = j * hop, e = i + hop; i < e; i++) s += k[i] * k[i];
      ms[j] += s / hop;
    }
  }
  return levelWindows(ms);
}
function levelWindows(ms) {
  const blocks=ms.length;
  const windowed = n => {
    const out = [];
    let s = 0;
    for (let j = 0; j < blocks; j++) {
      s += ms[j];
      if (j >= n) s -= ms[j - n];
      if (j >= n - 1) out.push(s / n);
    }
    return out;
  };
  const lufs = v => -0.691 + db(v);
  const gated = (list, rel) => {
    const kept = list.filter(v => lufs(v) > -70);
    if (!kept.length) return { mean: -Infinity, kept: [] };
    const gate = lufs(kept.reduce((a, b) => a + b, 0) / kept.length) + rel;
    const passed = kept.filter(v => lufs(v) > gate);
    return { mean: lufs(passed.reduce((a, b) => a + b, 0) / Math.max(1, passed.length)), kept: passed };
  };
  const momentary = windowed(4),
    short = windowed(30);
  const integrated = gated(momentary, -10).mean;
  const range = gated(short, -20)
    .kept.map(lufs)
    .sort((a, b) => a - b);
  const pct = p => range[Math.min(range.length - 1, Math.max(0, Math.round(p * (range.length - 1))))];
  return {
    integrated,
    shortMax: short.length ? short.reduce((m,x)=>Math.max(m,lufs(x)), -Infinity) : -Infinity,
    momentaryMax: momentary.length ? momentary.reduce((m,x)=>Math.max(m,lufs(x)), -Infinity) : -Infinity,
    lra: range.length > 1 ? pct(0.95) - pct(0.1) : 0,
    short: short.map(lufs)
  };
}

/* ---------- crêtes ---------- */
const TP_TAPS = 12;
const TP_PHASES = [1, 2, 3].map(p => {
  const h = new Float64Array(2 * TP_TAPS);
  for (let k = 0; k < 2 * TP_TAPS; k++) {
    const t = k - TP_TAPS + 1 - p / 4,
      w = 0.5 + 0.5 * Math.cos((Math.PI * t) / TP_TAPS);
    h[k] = (Math.abs(t) < 1e-9 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t)) * w;
  }
  return h;
});
function peaks(ch) {
  let sample = 0;
  for (const c of ch) for (let i = 0; i < c.length; i++) if (Math.abs(c[i]) > sample) sample = Math.abs(c[i]);
  // Une crête inter-échantillon dépasse rarement de 6 dB ses voisins : n'interpole qu'autour des fortes valeurs.
  let tp = sample;
  const floor = sample * 0.45;
  for (const c of ch)
    for (let i = TP_TAPS; i < c.length - TP_TAPS; i++) {
      if (Math.abs(c[i]) < floor && Math.abs(c[i + 1]) < floor) continue;
      for (const h of TP_PHASES) {
        let s = 0;
        for (let k = 0; k < 2 * TP_TAPS; k++) s += h[k] * c[i - TP_TAPS + 1 + k];
        if (Math.abs(s) > tp) tp = Math.abs(s);
      }
    }
  return { sample, truePeak: tp };
}

/* ---------- spectre ---------- */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len,
      wr = Math.cos(ang),
      wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1,
        ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k,
          b = a + len / 2;
        const xr = re[b] * cr - im[b] * ci,
          xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] += xr;
        im[a] += xi;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}
const BANDS = [
  ['sub', 20, 60],
  ['grave', 60, 120],
  ['basMedium', 120, 300],
  ['medium', 300, 1200],
  ['hautMedium', 1200, 4000],
  ['presence', 4000, 8000],
  ['air', 8000, 16000]
];
const melOf = f => 2595 * Math.log10(1 + f / 700),
  hzOf = m => 700 * (10 ** (m / 2595) - 1);
function spectral(mid, side, sr) {
  const N = 4096,
    hop = 2048,
    half = N / 2;
  const win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  const pm = new Float64Array(half),
    ps = new Float64Array(half);
  // 26 bandes mel de 40 Hz à 12 kHz pour le timbre, 12 classes de hauteur de 196 Hz à 2 kHz pour l'harmonie.
  const M = 26,
    edges = Array.from({ length: M + 2 }, (_, i) => hzOf(melOf(40) + ((melOf(12000) - melOf(40)) * i) / (M + 1)));
  const mfccSum = new Float64Array(13),
    mfccSq = new Float64Array(13),
    chroma = new Float64Array(12);
  const pitchOf = new Int8Array(half).fill(-1);
  for (let k = 1; k < half; k++) {
    const f = (k * sr) / N;
    // Au-dessus de la basse : sa fondamentale seule rendrait tous les titres identiques.
    if (f >= 196 && f <= 2000) pitchOf[k] = ((Math.round(12 * Math.log2(f / 440) + 69) % 12) + 12) % 12;
  }
  const re = new Float64Array(N),
    im = new Float64Array(N),
    mel = new Float64Array(M);
  let frames = 0,
    flat = 0;
  for (let at = 0; at + N <= mid.length; at += hop) {
    for (const [x, acc] of [
      [mid, pm],
      [side, ps]
    ]) {
      for (let i = 0; i < N; i++) {
        re[i] = x[at + i] * win[i];
        im[i] = 0;
      }
      fft(re, im);
      if (x === mid) {
        let e = 0;
        for (let k = 1; k < half; k++) {
          const p = re[k] * re[k] + im[k] * im[k];
          acc[k] += p;
          e += p;
          if (pitchOf[k] >= 0) chroma[pitchOf[k]] += p;
        }
        if (e > 1e-7) {
          mel.fill(0);
          for (let m = 0; m < M; m++) {
            const lo = edges[m],
              ce = edges[m + 1],
              hi = edges[m + 2];
            for (let k = Math.ceil((lo * N) / sr); k <= Math.floor((hi * N) / sr) && k < half; k++) {
              const f = (k * sr) / N;
              mel[m] += (re[k] * re[k] + im[k] * im[k]) * (f < ce ? (f - lo) / (ce - lo) : (hi - f) / (hi - ce));
            }
          }
          for (let c = 0; c < 13; c++) {
            let s = 0;
            for (let m = 0; m < M; m++) s += Math.log(mel[m] + 1e-10) * Math.cos((Math.PI * c * (m + 0.5)) / M);
            mfccSum[c] += s;
            mfccSq[c] += s * s;
          }
          flat++;
        }
      } else for (let k = 1; k < half; k++) acc[k] += re[k] * re[k] + im[k] * im[k];
    }
    frames++;
  }
  const bin = f => Math.min(half - 1, Math.max(1, Math.round((f * N) / sr)));
  const energy = (p, lo, hi) => {
    let s = 0;
    for (let k = bin(lo); k < bin(hi); k++) s += p[k];
    return s;
  };
  const total = energy(pm, 20, 16000) + energy(ps, 20, 16000);
  const bands = {},
    widths = {};
  for (const [name, lo, hi] of BANDS) {
    const m = energy(pm, lo, hi),
      s = energy(ps, lo, hi);
    bands[name] = round(db((m + s) / Math.max(total, 1e-20)), 1);
    widths[name] = round(db(s / Math.max(m, 1e-20)), 1);
  }
  // Pente par tiers d'octave entre 50 Hz et 10 kHz, en dB par octave.
  const pts = [];
  for (let f = 50; f < 10000; f *= 2 ** (1 / 3)) pts.push([Math.log2(f), db(energy(pm, f / 2 ** (1 / 6), f * 2 ** (1 / 6)) + 1e-20)]);
  const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length,
    my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const slope = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  let cen = 0,
    cw = 0;
  for (let k = bin(20); k < bin(16000); k++) {
    cen += ((k * sr) / N) * pm[k];
    cw += pm[k];
  }
  const csum = chroma.reduce((a, b) => a + b, 0) || 1;
  return {
    bands,
    widths,
    slope: round(slope, 2),
    centroid: Math.round(cen / Math.max(cw, 1e-20)),
    thirds: pts.map(p => round(p[1] - my, 1)),
    mfcc: Array.from(mfccSum, (s, c) => round(s / Math.max(1, flat), 3)),
    mfccDev: Array.from(mfccSq, (s, c) => round(Math.sqrt(Math.max(0, s / Math.max(1, flat) - (mfccSum[c] / Math.max(1, flat)) ** 2)), 3)),
    chroma: Array.from(chroma, v => round(v / csum, 4)),
    frames
  };
}

/* ---------- rythme ---------- */
// Enveloppes à 1 kHz dans trois bandes, puis force et retard de l'attaque la plus proche de chaque double croche.
function groove(mid, sr, bpm, t0) {
  const step = 15 / bpm,
    hop = Math.round(sr / 1000);
  const split = {
    grave: twice(mid, pass('low', 150, sr)),
    medium: twice(twice(mid, pass('high', 180, sr)), pass('low', 2600, sr)),
    aigu: twice(mid, pass('high', 3200, sr))
  };
  const out = {};
  for (const [name, x] of Object.entries(split)) {
    const n = Math.floor(x.length / hop),
      env = new Float32Array(n);
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let i = j * hop, e = Math.min(x.length, i + 4 * hop); i < e; i++) s += x[i] * x[i];
      env[j] = Math.sqrt(s / (4 * hop));
    }
    const flux = new Float32Array(n);
    for (let j = 6; j < n; j++) flux[j] = Math.max(0, env[j] - env[j - 6]);
    const grid = new Float64Array(16),
      late = new Float64Array(16),
      weight = new Float64Array(16);
    const bars = Math.floor((x.length / sr - t0) / (16 * step));
    let all = 0;
    for (let b = 0; b < bars; b++)
      for (let s = 0; s < 16; s++) {
        const t = (t0 + (b * 16 + s) * step) * 1000;
        let best = 0,
          at = 0;
        for (let j = Math.max(6, Math.round(t - step * 330)); j < Math.min(n, Math.round(t + step * 560)); j++)
          if (flux[j] > best) {
            best = flux[j];
            at = j;
          }
        grid[s] += best;
        all += best;
        if (best > 0) {
          // Le flux culmine après le début de la montée. Seules les différences entre pas sont lues.
          late[s] += (at - t) * best;
          weight[s] += best;
        }
      }
    const top = Math.max(...grid, 1e-12);
    // Le retard des doubles croches impaires n'a de sens que sur les pas réellement joués.
    const ms = Array.from(late, (v, s) => (weight[s] && grid[s] > top * 0.2 ? v / weight[s] : null));
    const even = ms.filter((v, s) => s % 2 === 0 && v !== null),
      odd = ms.filter((v, s) => s % 2 && v !== null);
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    out[name] = {
      grille: Array.from(grid, v => round(v / top, 3)),
      retardImpairs: even.length && odd.length ? round(mean(odd) - mean(even), 1) : null,
      densite: round(all / Math.max(1, bars) / top, 2)
    };
  }
  return out;
}

/* ---------- synthèse d'un extrait ---------- */
function analyse(ch, sr, bpm, t0, label) {
  const n = ch[0].length;
  const mid = new Float32Array(n),
    side = new Float32Array(n);
  let sl = 0,
    sr2 = 0,
    slr = 0,
    sm = 0,
    ss = 0,
    jumps = 0;
  for (let i = 0; i < n; i++) {
    const l = ch[0][i],
      r = ch[1][i];
    mid[i] = (l + r) / 2;
    side[i] = (l - r) / 2;
    sl += l * l;
    sr2 += r * r;
    slr += l * r;
    sm += mid[i] * mid[i];
    ss += side[i] * side[i];
    if (i && Math.abs(l - ch[0][i - 1]) > 0.55) jumps++;
  }
  const L = loudness(ch, sr),
    P = peaks(ch),
    S = spectral(mid, side, sr);
  const rms = Math.sqrt((sl + sr2) / (2 * n));
  // Grave : niveau RMS de 30 à 120 Hz par mesure, puis dispersion en dB.
  const low = twice(twice(mid, pass('high', 30, sr)), pass('low', 120, sr)),
    sideLow = twice(side, pass('low', 120, sr));
  const bar = Math.round((240 / bpm) * sr),
    levels = [];
  for (let at = Math.round(t0 * sr); at + bar <= n; at += bar) {
    let s = 0;
    for (let i = at; i < at + bar; i++) s += low[i] * low[i];
    levels.push(db(s / bar));
  }
  const sorted = levels.slice().sort((a, b) => a - b),
    median = sorted[sorted.length >> 1] ?? -120;
  const steady = levels.filter(v => v > median - 9);
  const meanLow = steady.reduce((a, b) => a + b, 0) / Math.max(1, steady.length);
  const lowDev = Math.sqrt(steady.reduce((a, b) => a + (b - meanLow) ** 2, 0) / Math.max(1, steady.length));
  let el = 0,
    es = 0;
  for (let i = 0; i < n; i++) {
    el += low[i] * low[i];
    es += sideLow[i] * sideLow[i];
  }
  // Silences internes de plus de 50 ms, hors première et dernière seconde.
  let gap = 0,
    longest = 0;
  for (let i = sr; i < n - sr; i++) {
    gap = Math.abs(ch[0][i]) < 0.0003 && Math.abs(ch[1][i]) < 0.0003 ? gap + 1 : 0;
    if (gap > longest) longest = gap;
  }
  const shortGated = L.short.filter(v => v > L.integrated - 20);
  return {
    extrait: label,
    secondes: round(n / sr, 1),
    lufs: round(L.integrated, 2),
    lufsCourtMax: round(L.shortMax, 2),
    lufsMomentMax: round(L.momentaryMax, 2),
    lra: round(L.lra, 2),
    creteEchantillon: round(amp(P.sample), 2),
    creteVraie: round(amp(P.truePeak), 2),
    rms: round(amp(rms), 2),
    facteurCrete: round(amp(P.sample) - amp(rms), 2),
    plr: round(amp(P.truePeak) - L.integrated, 2),
    psr: round(amp(P.truePeak) - L.shortMax, 2),
    correlation: round(slr / Math.sqrt(Math.max(sl * sr2, 1e-20)), 3),
    largeur: round(db(ss / Math.max(sm, 1e-20)), 1),
    perteMono: round(db(sm / Math.max((sl + sr2) / 2, 1e-20)), 2),
    graveLateral: round(db(es / Math.max(el, 1e-20)), 1),
    graveDispersion: round(lowDev, 2),
    sauts: jumps,
    silenceMax: round(longest / sr, 3),
    courtEcart: round(Math.sqrt(shortGated.reduce((a, v) => a + (v - L.integrated) ** 2, 0) / Math.max(1, shortGated.length)), 2),
    bandes: S.bands,
    largeurs: S.widths,
    pente: S.slope,
    centroide: S.centroid,
    tiers: S.thirds,
    mfcc: S.mfcc,
    mfccEcart: S.mfccDev,
    chroma: S.chroma,
    rythme: groove(mid, sr, bpm, t0)
  };
}

/* ---------- ressemblance entre titres ---------- */
const cosine = (a, b) => {
  let ab = 0,
    aa = 0,
    bb = 0;
  for (let i = 0; i < a.length; i++) {
    ab += a[i] * b[i];
    aa += a[i] * a[i];
    bb += b[i] * b[i];
  }
  return ab / Math.sqrt(Math.max(aa * bb, 1e-20));
};
function compare(a, b) {
  // Timbre : MFCC 1 à 12 et leur dispersion. Le coefficient 0 suit seulement le niveau.
  let timbre = 0;
  for (let c = 1; c < 13; c++) timbre += (a.mfcc[c] - b.mfcc[c]) ** 2 + 0.5 * (a.mfccEcart[c] - b.mfccEcart[c]) ** 2;
  // Harmonie : meilleure superposition des chromas sur les douze transpositions.
  let harmony = -1;
  for (let k = 0; k < 12; k++) harmony = Math.max(harmony, cosine(a.chroma, b.chroma.map((_, i) => b.chroma[(i + k) % 12])));
  const grid = x => [...x.rythme.medium.grille, ...x.rythme.aigu.grille, ...x.rythme.grave.grille.map(v => v * 0.5)];
  const balance = Math.sqrt(
    BANDS.reduce((s, [n]) => s + (a.bandes[n] - b.bandes[n]) ** 2, 0) / BANDS.length
  );
  return {
    timbre: round(Math.sqrt(timbre), 2),
    harmonie: round(1 - harmony, 3),
    rythme: round(1 - cosine(grid(a), grid(b)), 3),
    equilibre: round(balance, 2)
  };
}

// Conserver seulement les blocs d'énergie et les sommes du programme entier.
// Une seconde en amont pour rétablir l'état des filtres à chaque lecture.
// Les spectres, le groove et les distances restent calculés titre par titre.
function programme(wav, bpm, t0, label, info) {
  const { n, sr } = wav, hop = Math.round(sr / 10), block = hop * 300;
  const levels = [], lows = [], bar = 240 / bpm;
  let left=0, right=0, cross=0, midLow=0, sideLow=0, peak=0, tp=0;
  let silence=0, maxSilence=0, jumps=0, beforeL=0, beforeR=0;
  for (let pos=0;pos<n;pos+=block) {
    const pre=Math.min(pos,sr), count=Math.min(block,n-pos);
    const channels=wav.read(pos-pre,Math.min(n,pos+count+TP_TAPS));
    const [l,r]=channels, kl=kWeight(l,sr), kr=kWeight(r,sr);
    const mid=new Float32Array(l.length), side=new Float32Array(l.length);
    for(let j=0;j<l.length;j++) {
      mid[j]=(l[j]+r[j])*0.5;
      side[j]=(l[j]-r[j])*0.5;
    }
    const low=twice(twice(mid,pass('high',30,sr)),pass('low',120,sr));
    const width=twice(side,pass('low',120,sr));
    const p=peaks(channels.map(ch=>ch.subarray(Math.max(0,pre-TP_TAPS))));
    peak=Math.max(peak,p.sample);
    tp=Math.max(tp,p.truePeak);
    let power=0;
    for(let j=pre;j<pre+count;j++) {
      const i=pos+j-pre, a=l[j], b=r[j];
      if(!Number.isFinite(a+b)) throw Error('PCM non fini');
      left+=a*a; right+=b*b; cross+=a*b;
      midLow+=low[j]*low[j]; sideLow+=width[j]*width[j];
      if(i>0 && (Math.abs(a-beforeL)>.55 || Math.abs(b-beforeR)>.55)) jumps++;
      beforeL=a; beforeR=b;
      silence=i>=sr && i<n-sr && Math.abs(a)<.0003 && Math.abs(b)<.0003?silence+1:0;
      maxSilence=Math.max(maxSilence,silence);
      power+=kl[j]*kl[j]+kr[j]*kr[j];
      if((i+1)%hop===0) {levels.push(power/hop);power=0;}
      const k=Math.floor((i/sr-t0)/bar);
      if(k>=0) lows[k]=(lows[k]||0)+low[j]*low[j]/(bar*sr);
    }
  }
  const L=levelWindows(levels);
  const rms=Math.sqrt((left+right)/(2*n));
  const around=(start,end)=> {
    const a=Math.max(0,Math.round((t0+bar*start)*sr/hop));
    const b=Math.min(levels.length,Math.round((t0+bar*end)*sr/hop));
    const values=levels.slice(a,b);
    return values.length?round(-.691+db(values.reduce((s,x)=>s+x,0)/values.length),2):null;
  };
  const relais=[];
  for (const title of (info.titres??[])) {
    const at=title.debut, end=at+title.recouvrement;
    if(!title.recouvrement || end+8>info.mesures) continue;
    const a=around(at-8,at), b=around(at,end), c=around(end,end+8);
    const low=lows.slice(at,end).map(db);
    relais.push({serie:title.serie,debut:at,duree:title.recouvrement,avant:a,pendant:b,apres:c,
      ecart:round(b-(a+c)*.5,2),graveMin:round(Math.min(...low),2),graveMax:round(Math.max(...low),2)});
  }
  return {extrait:label,secondes:round(n/sr,2),lufs:round(L.integrated,2),lufsCourtMax:round(L.shortMax,2),
    lufsMomentMax:round(L.momentaryMax,2),lra:round(L.lra,2),creteEchantillon:round(amp(peak),2),
    creteVraie:round(amp(tp),2),rms:round(amp(rms),2),facteurCrete:round(amp(peak)-amp(rms),2),
    plr:round(amp(tp)-L.integrated,2),correlation:round(cross/Math.sqrt(Math.max(1e-20,left*right)),4),
    perteMono:round(db((left+right+2*cross)/Math.max(1e-20,2*(left+right))),2),
    graveLateral:round(db(sideLow/Math.max(1e-20,midLow)),1),sauts:jumps,silenceMax:round(maxSilence/sr,4),relais};
}

function main() {
  const args = process.argv.slice(2),
    files = [],
    opt = { json: null, titres: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') opt.json = args[++i];
    else if (args[i] === '--titres') opt.titres = true;
    else if (args[i] === '--long') opt.long = true;
    else files.push(args[i]);
  }
  if (!files.length) throw Error('Usage : node outils/mesure.cjs rendu.wav [autre.wav …] [--json mesures.json] [--titres] [--long]');
  const result = [];
  for (const file of files) {
    const wav = readWav(file, opt.long);
    const side = file.replace(/\.wav$/i, '.json');
    const info = fs.existsSync(side) ? JSON.parse(fs.readFileSync(side, 'utf8')) : {};
    const bpm = info.bpm ?? 124,
      t0 = info.seconde0 ?? 0,
      bar = 240 / bpm;
    const whole = opt.long ? programme(wav,bpm,t0,path.basename(file),info) : analyse(wav.ch, wav.sr, bpm, t0, path.basename(file));
    const entry = { fichier: path.basename(file), bpm, ensemble: whole, titres: [] };
    if (opt.titres && info.titres?.length) {
      // Cœur de chaque titre : après son recouvrement d'entrée, avant celui du suivant.
      for (const [i, t] of info.titres.entries()) {
        const next = info.titres[i + 1];
        const from = t.debut + Math.max(t.recouvrement, 16),
          to = Math.min(next ? next.debut : info.mesures, t.debut + info.duree, info.mesures);
        if (to - from < 16) continue;
        const a = Math.round((t0 + from * bar) * wav.sr),
          b = Math.min(wav.n, Math.round((t0 + to * bar) * wav.sr));
        const part = analyse(opt.long ? wav.read(a,b) : wav.ch.map(c=>c.subarray(a,b)), wav.sr, bpm, 0, t.titre + ' · ' + t.graine);
        entry.titres.push({ ...t, mesures: [from, to], ...part });
      }
      const pairs = [];
      for (let i = 0; i < entry.titres.length; i++)
        for (let j = i + 1; j < entry.titres.length; j++)
          pairs.push({ a: entry.titres[i].extrait, b: entry.titres[j].extrait, ...compare(entry.titres[i], entry.titres[j]) });
      entry.paires = pairs;
      const avg = k => round(pairs.reduce((s, p) => s + p[k], 0) / Math.max(1, pairs.length), 3);
      entry.diversite = { timbre: avg('timbre'), harmonie: avg('harmonie'), rythme: avg('rythme'), equilibre: avg('equilibre') };
    }
    result.push(entry);
  }
  if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(result, null, 1) + '\n');
  const keys = [
    'lufs', 'lufsCourtMax', 'lra', 'creteVraie', 'facteurCrete', 'plr', 'correlation', 'largeur', 'perteMono',
    'graveLateral', 'graveDispersion', 'pente', 'centroide', 'sauts', 'silenceMax'
  ];
  for (const e of result) {
    console.log('\n' + e.fichier + ' · ' + e.ensemble.secondes + ' s');
    console.log(keys.filter(k=>k in e.ensemble).map(k => k + ' ' + e.ensemble[k]).join(' · '));
    if (e.ensemble.bandes) console.log('bandes ' + BANDS.map(([n]) => n + ' ' + e.ensemble.bandes[n]).join(' · '));
    if (e.ensemble.largeurs) console.log('largeurs ' + BANDS.map(([n]) => n + ' ' + e.ensemble.largeurs[n]).join(' · '));
    for (const t of e.titres)
      console.log(
        '  ' + t.extrait.padEnd(18) + ' LUFS ' + t.lufs + ' · crête ' + t.creteVraie + ' · PLR ' + t.plr + ' · pente ' + t.pente +
          ' · centroïde ' + t.centroide + ' · swing aigu ' + t.rythme.aigu.retardImpairs + ' ms · ' +
          BANDS.map(([n]) => t.bandes[n]).join('/')
      );
    if (e.diversite) console.log('  diversité entre titres', JSON.stringify(e.diversite));
  }
}
if (require.main === module) main();
module.exports = { readWav, analyse, compare, loudness, peaks, kWeight, fft, biquad, pass, twice, BANDS };
