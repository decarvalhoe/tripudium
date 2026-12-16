// Usage : node outils/grave.cjs dossier-des-prises grave.json [index.html]
// Test de la relation kick / basse des prises isolées de partition.cjs.
// On écoute avant les départs spatiaux et avant l'EQ des platines.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { gunzipSync } = require('node:zlib');
const { strict: assert } = require('node:assert');
const { chromium } = require('playwright-core');

async function analyse({ bars, codes, seed, start }) {
  await studioTones.ready;
  const rate = 48000,
    offset = 0.06,
    length = 8;
  const cache = new Map(),
    score = (r) => {
      if (!cache.has(r[0])) cache.set(r[0], compile(codes[r[0]]));
      return cache.get(r[0]);
    };
  const P = score(bars[start]),
    bar = 240 / P.bpm,
    kick = (v) => v.kind === 'kick',
    bass = (v) => v.kind === 'bass';
  const x = new OfflineAudioContext(3, Math.ceil(rate * (bar * (length + 1) + 0.48)), rate);
  const u = mk(x, seed),
    out = x.createChannelMerger(3);
  x.destination.channelInterpretation = 'discrete';
  out.connect(x.destination);
  u.vol.gain.value = 0;
  u.room.disconnect();
  u.dl.disconnect();
  const mono = () => {
    const m = x.createGain();
    m.channelCount = 1;
    m.channelCountMode = 'explicit';
    return m;
  };
  // Même réponse de phase pour les trois signaux.
  function band(channel, ...ins) {
    let m = mono();
    for (const input of ins) input.connect(m);
    for (const [type, hz] of [
      ['highpass', 30],
      ['lowpass', 120]
    ]) {
      for (let i = 0; i < 2; i++) {
        const f = x.createBiquadFilter();
        f.type = type;
        f.frequency.value = hz;
        f.Q.value = -3.01;
        m = m.connect(f);
      }
    }
    m.connect(out, 0, channel);
  }
  const low = bus(P.v.find(bass), u),
    prePan = x.createStereoPanner(),
    pre = x.createGain();
  pre.gain.value = 0;
  low.input.connect(prePan).connect(pre);
  band(0, u.heatDry, u.heatWet);
  band(1, u.syn);
  band(2, pre);
  const strip = ['db', 'mute', 'solo', ...Object.keys(trackLimits)];
  const masters = Object.keys(masterLimits),
    index = 1 + 2 * (1 + Object.keys(deckLimits).length);
  const times = [];
  // Une mesure de préroulage rétablit la queue de la phrase précédente.
  for (let k = -1; k < length; k++) {
    const row = bars[start + k],
      q = score(row),
      t = offset + (k + 1) * bar,
      pos = row[1];
    q.grain = null;
    q.space = 'salle';
    if (q.bpm !== P.bpm || row[5].length || q.v.length !== 8) throw Error('Prise isolée inattendue');
    const v = q.v.find(bass),
      b = bus(v, u);
    if (b !== low) throw Error('Piste de basse instable');
    const vec = row[4],
      M = {};
    u.reference = Object.fromEntries(masters.map((s, i) => [s, vec[index + i]]));
    q.v.forEach((voice, i) => {
      M[voice.name] = Object.fromEntries(
        strip.map((s, j) => [s, vec[index + masters.length + i * strip.length + j]])
      );
    });
    setGains(q, M, t, true, u);
    const a = M[v.name];
    pre.gain.setTargetAtTime(b.audible ? dbAmp(a.db) : 0, t, 0.006);
    prePan.pan.setTargetAtTime(a.pan, t, 0.006);
    const notes = [q.v.find(kick), v].flatMap((voice) => cyc(voice, q, pos).map((e) => ({ voice, e })));
    for (const { voice, e } of notes.sort((a, b) => a.e.b - b.e.b)) {
      const when = t + e.b * bar,
        track = bus(voice, u);
      hit(u, q, voice, e, when, bar, pos + e.b, track);
      if (k >= 0 && kick(voice) && track.audible) times.push(when);
    }
  }
  const result = await x.startRendering();
  const [K, B, U] = [0, 1, 2].map((i) => result.getChannelData(i));
  const measurements = [];
  for (const t of times) {
    const row = [];
    for (const [lo, hi] of [
      [0, 0.12],
      [0.12, 0.36]
    ]) {
      let kk = 0,
        bb = 0,
        uu = 0,
        sum = 0,
        raw = 0;
      for (let i = Math.round((t + lo) * rate); i < Math.round((t + hi) * rate); i++) {
        kk += K[i] ** 2;
        bb += B[i] ** 2;
        uu += U[i] ** 2;
        sum += (K[i] + B[i]) ** 2;
        raw += (K[i] + U[i]) ** 2;
      }
      row.push({ kk, bb, uu, sum, raw, position: start + (t - offset) / bar - 1 });
    }
    measurements.push(row);
  }
  return measurements;
}

const db = (x) => 10 * Math.log10(Math.max(1e-12, x)),
  round = (x) => +x.toFixed(3);
function summarize(rows) {
  if (!rows.length) return { frappes: 0 };
  const sum = (field) => rows.reduce((s, r) => s + r[field], 0);
  const active = rows.filter((r) => Math.abs(db(r.bb / r.kk)) <= 12);
  function stats(field, reference, events) {
    if (!events.length) return null;
    const v = events.map((r) => db(r[field] / (r.kk + r[reference]))).sort((a, b) => a - b);
    return {
      min: round(v[0]),
      p05: round(v[Math.floor(0.05 * v.length)]),
      mediane: round(v[Math.floor(0.5 * v.length)]),
      max: round(v.at(-1)),
      pertes3dB: v.filter((y) => y < -3).length
    };
  }
  return {
    frappes: rows.length,
    simultanees: active.length,
    basseSurKick: round(db(sum('bb') / sum('kk'))),
    reductionBasse: sum('uu') > 1e-10 ? round(db(sum('bb') / sum('uu'))) : null,
    sommeSurEnergies: stats('sum', 'bb', active),
    avantAttenuation: stats('raw', 'uu', active)
  };
}
async function main() {
  const [dir, dest, file = path.join(__dirname, '../index.html')] = process.argv.slice(2);
  if (!dir || !dest) throw Error('Indiquer le dossier des prises et le fichier JSON de sortie');
  const { titles } = JSON.parse(fs.readFileSync(path.join(dir, 'Liste.json')));
  const all = [],
    results = [],
    errors = [];
  const stats = (data) => ({
    attaque: summarize(data.map((r) => r[0])),
    queue: summarize(data.map((r) => r[1]).filter((r) => r.kk > 1e-10))
  });
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto(pathToFileURL(path.resolve(file)).href);
    for (const t of titles.filter((v) => v.file)) {
      const bytes = fs.readFileSync(path.join(dir, t.file));
      const data = JSON.parse(bytes[0] === 31 ? gunzipSync(bytes) : bytes);
      assert.equal(data.kind, 'tripudium.code');
      assert.equal(data.steps, 32);
      const series = [];
      for (const start of [48, 80]) {
        const events = await page.evaluate(analyse, { ...data, seed: t.seed, start });
        for (const [hit, tail] of events) {
          assert.ok([hit, tail].every((r) => Object.values(r).every(Number.isFinite)));
          if (hit.kk > 1e-6) series.push([hit, tail]);
        }
      }
      const alerts = [];
      for (const pair of series)
        for (const [i, e] of pair.entries()) {
          if (e.kk <= 1e-10 || Math.abs(db(e.bb / e.kk)) > 12 || db(e.sum / (e.kk + e.bb)) >= -3) continue;
          alerts.push({
            segment: i ? 'queue' : 'attaque',
            mesure: t.start + Math.floor(e.position),
            position: +(t.start + e.position).toFixed(5),
            ecart: round(db(e.sum / (e.kk + e.bb))),
            sommeSurKick: round(db(e.sum / e.kk)),
            niveauSomme: round(db(e.sum / (48000 * (i ? 0.24 : 0.12))))
          });
        }
      results.push({ n: t.n, titre: t.title, graine: t.seed, ...stats(series), alertes: alerts });
      all.push(...series);
      if (t.n % 10 === 0) console.log(t.n, t.title, all.length);
    }
    assert.deepEqual(errors, []);
    assert.ok(all.length > 0);
    const total = stats(all);
    console.log(JSON.stringify(total));
    fs.writeFileSync(
      dest,
      JSON.stringify(
        {
          departs: [48, 80],
          mesures: 8,
          bandeHz: [30, 120],
          intervallesMs: [0, 120, 360],
          total,
          titres: results
        },
        null,
        2
      ) + '\n'
    );
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
