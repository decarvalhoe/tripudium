// node outils/gestes.cjs dossier [page-avant.html]
// Comparaison de cinq décisions de București. Rien n'est lu depuis la bibliothèque du DJ.
'use strict';
const fs = require('node:fs'),
  path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { normalise } = require('./banc-bucuresti.cjs');

async function render({ id, key, seed, lane, age, isolated, bypass, expected }) {
  await studioTones.ready;
  const roll = seeded(seed);
  Math.random = () => roll(16777216) / 16777216;
  const profile = roCraft.identity(seed);
  const recipe = setRecipe(
    { length: 128, bpm: 124 },
    { style: 'roDub', seed, root: 'a', energy: 3, mode: profile.mode, swing: profile.swing }
  );
  // The draw of a title may prefer another idea. The study imposes its own.
  recipe.lab = key;
  const text = phraseCode(recipe, age / 8);
  const code = bypass ? liveGestures.dry(text, key) : text;
  const P = compile(code),
    rate = 48000,
    bar = 240 / P.bpm,
    t0 = 0.055;
  if (P.v.length !== 8 || Boolean(P.v[lane].p[key]) !== expected) throw Error('Décision de jeu absente · ' + id);
  if (isolated) P.grain = null;
  if (isolated) for (const [i, v] of P.v.entries()) if (i !== 0 && i !== lane) v.mute = true;
  const x = new OfflineAudioContext(2, Math.ceil(rate * (8 * bar + 0.2)), rate),
    unit = mk(x, seed);
  if (!(await prepareMaster(unit, 'live'))) throw Error('Master désactivé');
  unit.vol.gain.value = 0.795;
  syncEcho(unit, P.bpm, 0);
  const mix = isolated && lane !== 0 ? { kick: { ...freshMix(), db: -12 } } : {};
  setGains(P, mix, 0, true, unit);
  const events = [];
  for (let c = 0; c < 8; c++)
    for (const v of P.v) {
      if (v.mute) continue;
      for (const e of cyc(v, P, c + age)) events.push({ v, e, pos: c + e.b });
    }
  events.sort((a, b) => a.pos - b.pos);
  for (const { v, e, pos } of events) hit(unit, P, v, e, t0 + pos * bar, bar, pos + age, bus(v, unit));
  const audio = await x.startRendering(),
    n = Math.round(8 * bar * rate),
    start = Math.round(t0 * rate);
  const stereo = [0, 1].map(i => audio.getChannelData(i).slice(start, start + n));
  download(new Blob(stereo, { type: 'application/octet-stream' }), 'geste.bin');
  return {
    id,
    key,
    seed,
    age,
    lane,
    isolated,
    code,
    rate,
    n,
    bpm: P.bpm,
    title: titleOf(recipe),
    instrument: P.v[lane].sound,
    persona: profile.label,
    hits: events.filter(v => v.v === P.v[lane]).length
  };
}
async function main() {
  const [, , dir, before] = process.argv;
  if (!dir) throw Error('Indiquer le dossier de destination');
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  const errors = [],
    records = [];
  try {
    const open = async file => {
      const p = await browser.newPage();
      p.on('pageerror', err => errors.push(err.message));
      await p.route(/^https?:/, r => r.abort());
      await p.goto(pathToFileURL(path.resolve(file)).href);
      return p;
    };
    const page = await open(path.join(__dirname, '../index.html')),
      ref = before ? await open(before) : null;
    const choices = await page.evaluate(() => liveGestures.examples);
    assert.equal(choices.length, 5);
    for (const item of choices) {
      for (const isolated of [true, false])
        for (const on of [false, true]) {
          const old = !on && !isolated && !!ref;
          const p = old ? ref : page;
          const [dl, info] = await Promise.all([
            p.waitForEvent('download', { timeout: 90000 }),
            p.evaluate(render, { ...item, isolated, bypass: !old && !on, expected: on })
          ]);
          const file = item.id + '-' + (isolated ? 'piste' : 'mix') + '-' + (on ? 'B' : 'A');
          const wav = normalise(fs.readFileSync(await dl.path()), info, isolated ? -24 : -18);
          fs.writeFileSync(path.join(dir, file + '.wav'), wav);
          fs.writeFileSync(path.join(dir, file + '.txt'), info.code + '\n');
          records.push({ ...info, file, on, old });
          console.log(file, info.hits, info.originalLufs.toFixed(2), info.lufs.toFixed(2), info.dBTP.toFixed(2));
        }
    }
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(dir, 'mesures.json'), JSON.stringify(records, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
