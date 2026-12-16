// node outils/attaques.cjs set.wav set.json Tripudium-Nuit.tripu journal.json
// Diagnostic des sauts du WAV PCM16 du banc. Le rapprochement avec
// les frappes jouées est temporel et ne peut pas identifier une source avec certitude.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { gunzipSync } = require('node:zlib');
const { strict: assert } = require('node:assert');
const { chromium } = require('playwright-core');
const round = (v) => +v.toFixed(4);

function scan(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const h = Buffer.alloc(44);
    assert.equal(fs.readSync(fd, h), 44);
    assert.equal(h.toString('ascii', 8, 16), 'WAVEfmt ');
    assert.equal(h.readUInt16LE(20), 1);
    assert.equal(h.readUInt16LE(22), 2);
    assert.equal(h.readUInt16LE(34), 16);
    assert.equal(h.toString('ascii', 36, 40), 'data');
    const rate = h.readUInt32LE(24),
      n = h.readUInt32LE(40) / 4;
    const block = 10 * rate,
      d = Math.round(0.003 * rate);
    const data = new Int16Array(2 * (block + 2 * d + 1)),
      events = [];
    // Chevauchement de 3 ms de chaque côté pour traiter les limites des blocs.
    for (let k = 0; k < n; k += block) {
      const a = Math.max(0, k - d - 1),
        b = Math.min(n, k + block + d);
      assert.equal(fs.readSync(fd, data, 0, 4 * (b - a), 44 + 4 * a), 4 * (b - a));
      const delta = (i) =>
        Math.max(Math.abs(data[2 * i] - data[2 * i - 2]), Math.abs(data[2 * i + 1] - data[2 * i - 1]));
      for (let i = Math.max(1, k - a), end = Math.min(n, k + block) - a; i < end; i++) {
        const diff = delta(i) / 32768;
        if (diff <= 0.55) continue;
        let near = 0;
        for (let j = Math.max(1, i - d); j <= Math.min(i + d, b - a - 1); j++) {
          if (j !== i && delta(j) > 0.12 * 32768) near++;
        }
        events.push({ frame: a + i, amplitude: round(diff), voisins: near });
      }
    }
    return { events, rate, n };
  } finally {
    fs.closeSync(fd);
  }
}

async function align({ data, events, rate, t0, bar }) {
  await studioTones.ready;
  const memorized = new Map();
  const attacks = (c) => {
    if (!data.bars[c]) return [];
    if (memorized.has(c)) return memorized.get(c);
    const r = data.bars[c],
      notes = [];
    const sk = ['db', 'mute', 'solo', ...Object.keys(trackLimits)].length;
    const base = 1 + 2 * (1 + Object.keys(deckLimits).length) + Object.keys(masterLimits).length;
    for (const side of [0, 1]) {
      const P = compile(data.codes[r[side * 2]]),
        pos = r[side * 2 + 1];
      if (P.v.length !== 8) throw Error('Ce diagnostic attend huit pistes par platine.');
      for (const [i, V] of P.v.entries()) {
        const strip = base + sk * (8 * side + i);
        if (V.mute || r[4][strip + 1] || r[4][strip] <= -60) continue;
        for (const e of cyc(V, P, pos)) {
          let fader = r[4][0];
          for (const change of r[5]) {
            if (change[0] > e.b * data.steps) break;
            for (let j = 1; j < change.length; j += 2) if (!change[j]) fader = change[j + 1];
          }
          if (Math.abs(side - fader) > 0.99) continue;
          notes.push({ at: (c + e.b) * bar, kind: V.kind, sound: V.sound ?? V.kind, side });
        }
      }
    }
    memorized.set(c, notes);
    return notes;
  };
  const delay = (Math.round(0.004 * rate) + 16) / rate;
  for (const e of events) {
    const sec = e.frame / rate - t0 - delay,
      c = Math.floor(sec / bar);
    e.mesure = c;
    e.titre = data.bars[c]?.[6] || '';
    e.frappes = [...attacks(c - 1), ...attacks(c)]
      .filter((n) => sec - n.at >= -0.00005 && sec - n.at <= 0.08)
      .map((n) => [n.kind, n.sound, Math.round((sec - n.at) * 10000) / 10, n.side])
      .sort((a, b) => a[2] - b[2]);
  }
  return events;
}
async function main() {
  const [wav, rapport, tripu, dest] = process.argv.slice(2);
  if (!dest) throw Error('Indiquer WAV, rapport, prise et journal');
  const r = JSON.parse(fs.readFileSync(rapport)),
    bytes = fs.readFileSync(tripu);
  const data = JSON.parse(bytes[0] === 31 ? gunzipSync(bytes) : bytes);
  assert.equal(data.bars.length, r.mesures);
  assert.equal(data.kind, 'tripudium.code');
  const { events, rate, n } = scan(wav);
  assert.ok(Math.abs(n / rate - r.secondes) < 0.01);
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  try {
    const p = await b.newPage();
    await p.route(/^https?:/, (r) => r.abort());
    await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    const rows = await p.evaluate(align, { data, events, rate, t0: r.seconde0, bar: r.mesure });
    const sounds = {};
    let groups = 0,
      last = -rate;
    for (const x of rows) {
      if (x.frame - last > rate * 0.04) groups++;
      last = x.frame;
      for (const s of new Set(x.frappes.map((f) => f[1]))) sounds[s] = (sounds[s] ?? 0) + 1;
    }
    const report = {
      sauts: rows.length,
      groupes: groups,
      voisinsMinimum: rows.length ? rows.reduce((v, e) => Math.min(v, e.voisins), Infinity) : null,
      isoles: rows.filter((e) => !e.voisins).length,
      sansFrappe: rows.filter((e) => !e.frappes.length).length,
      avecHat40ms: rows.filter((e) => e.frappes.some((f) => f[0] === 'hat' && f[2] <= 40)).length,
      avecHat: rows.filter((e) => e.frappes.some((f) => f[0] === 'hat')).length,
      maximum: rows.reduce((a, e) => Math.max(a, e.amplitude), 0),
      sons: sounds
    };
    console.log(JSON.stringify(report));
    fs.writeFileSync(
      dest,
      JSON.stringify(
        {
          bilan: report,
          frequence: rate,
          horizonMs: 80,
          colonnes: ['famille', 'instrument', 'retardMs', 'platine'],
          sauts: rows
        },
        null,
        2
      ) + '\n'
    );
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
