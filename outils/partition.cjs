// node outils/partition.cjs dossier [--mesures 768] [--graine 18437] [--page index.html]
// Même tirage et mêmes décisions que le rendu de référence. La régie est
// échantillonnée sur les 32 pas par mesure du format natif des Prises.
'use strict';
const fs = require('node:fs');
const { gunzipSync } = require('node:zlib');
const { strict: assert } = require('node:assert');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

async function perform({ seed, count }) {
  await studioTones.ready;
  const random = seeded(seed);
  Math.random = () => random(16777216) / 16777216;
  const run = liveLab.create('roDub', 128, seed, 'story');
  showRun = run;
  cross = 0;
  consoleMix[0] = newDeck(true);
  consoleMix[1] = newDeck(false);
  const context = new OfflineAudioContext(2, 48000, 48000);
  context.createMediaStreamDestination = () => context.createGain();
  R = mk(context);
  const titles = [],
    samples = [];
  const bar = 240 / run.list.bpm;
  const ready = () => Promise.all(run.entries.map((e) => e.check));
  await ready();
  $('takeRoll').click();
  if (!$('takeRoll').hasAttribute('data-record')) throw Error('Prise non armée');
  playing = true;
  startTime = nextTime = 0;
  let last = -1,
    complete = 0;
  for (let c = 0; c < count; c++) {
    // Horloge virtuelle de la régie. Aucune note envoyée à un périphérique.
    makeBar(c, c * bar);
    if (c % 8 === 0) await ready();
    advance(c * bar);
    for (let k = 0; k < 32; k++) {
      const pos = c + k / 32,
        frame = mixFrame(run, pos);
      cross = frame.cross;
      for (const i of [0, 1]) {
        consoleMix[i].low = frame.low[i];
        consoleMix[i].filter = frame.filter[i];
      }
      atBeat = pos * 4;
      codeTakes.tick();
    }
    if (c % 8) continue;
    const { item } = locateSet(run, c);
    if (item.serial !== last) {
      if (item.start !== c || !run.flow.cast.get(item.serial)?.print) throw Error('Titre incomplet · ' + c);
      last = item.serial;
      titles.push({
        n: last + 1,
        title: titleOf(item.recipe),
        seed: item.recipe.seed,
        side: item.side,
        start: c,
        bars: item.playBars ?? run.list.length,
        span: item.span
      });
      if (last % 5 === 0) console.log('Prise · mesure ' + c);
    }
    const t = titles.at(-1);
    if (c === t.start + t.span && t.start + t.bars <= count) {
      if (masterSide() !== t.side || $('takeTrack').disabled || $('takeTrack').hasAttribute('data-record'))
        throw Error('Platines · ' + c);
      $('takeTrack').click();
      complete++;
    }
    if (c % 64 === 0) samples.push([c, live.code, deckB.code]);
  }
  if ($('takeTrack').hasAttribute('data-record')) $('takeTrack').click();
  $('takeRoll').click();
  playing = false;
  const timeout = performance.now() + 90000;
  while ($('takeShelf').children.length < complete + 1) {
    if (performance.now() > timeout || $('takeAlert').textContent.includes('non enregistrée'))
      throw Error('Enregistrement incomplet · ' + $('takeAlert').textContent);
    await new Promise((ok) => setTimeout(ok, 30));
  }
  return { titles, complete, samples };
}

async function main() {
  const args = process.argv.slice(2),
    dir = args.shift();
  if (!dir) throw Error('Indiquer un dossier de sortie');
  const option = (key, fallback) => (args.includes(key) ? args[args.indexOf(key) + 1] : fallback);
  const seed = +option('--graine', 18437),
    count = +option('--mesures', 768);
  if (
    !Number.isInteger(count) ||
    count < 8 ||
    count > 16000 ||
    count % 8 ||
    !Number.isInteger(seed) ||
    seed < 1 ||
    seed > 999998
  )
    throw Error('Graine ou durée incorrecte');
  const file = option('--page', path.join(__dirname, '../index.html'));
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage(),
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.text().startsWith('Prise ·')) console.log(m.text());
    });
    await p.route(/^https?:/, (r) => r.abort());
    await p.goto(pathToFileURL(path.resolve(file)).href);
    const { titles, complete, samples } = await p.evaluate(perform, { seed, count });
    const files = [];
    for (let i = 0; i <= complete; i++) {
      // The shelf supplies the original compressed blob. Keep all exports within
      // this disposable page, including sessions with dozens of short titles.
      const { base64, name } = await p.evaluate(async (i) => {
        const original = download;
        let entry;
        try {
          download = (blob, name) => {
            entry = { blob, name };
          };
          $('takeShelf').children[i].click();
          $('takeExport').click();
        } finally {
          download = original;
        }
        if (!entry) throw Error('Export indisponible · ' + i);
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(entry.blob);
        });
        return { base64, name: entry.name };
      }, i);
      const bytes = Buffer.from(base64, 'base64');
      const data = JSON.parse(bytes[0] === 31 ? gunzipSync(bytes).toString('utf8') : bytes.toString('utf8'));
      assert.equal(data.kind, 'tripudium.code');
      assert.equal(data.steps, 32);
      assert.equal(data.samples, false);
      files.push({ bytes, data, live: name.startsWith('Tripudium-Live') });
    }
    const mix = files.find((v) => v.live);
    assert.ok(mix, 'Prise complète manquante');
    const set = mix.data;
    assert.equal(set.bars.length, count);
    for (const [c, a, b] of samples) {
      assert.equal(set.codes[set.bars[c][0]], a);
      assert.equal(set.codes[set.bars[c][2]], b);
    }
    const result = [['Tripudium-Nuit.tripu', mix.bytes]];
    for (const { bytes, data } of files.filter((v) => !v.live)) {
      const t = titles.find(
        (t) =>
          !t.file &&
          t.start + t.bars <= count &&
          t.bars === data.bars.length &&
          data.bars.every((r, i) => {
            const full = set.bars[t.start + i],
              offset = t.side * 2;
            return data.codes[r[0]] === set.codes[full[offset]] && r[1] === full[offset + 1];
          })
      );
      assert.ok(t, 'Une piste isolée ne correspond pas à la partition A/B');
      t.file =
        String(t.n).padStart(2, '0') + '-' + t.title.replace(/[^\p{L}\p{N}-]/gu, '-') + '-' + t.seed + '.tripu';
      result.push([t.file, bytes]);
    }
    assert.equal(result.length, complete + 1);
    assert.deepEqual(errors, []);
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, bytes] of result) fs.writeFileSync(path.join(dir, name), bytes);
    const report = {
      seed,
      count,
      complete,
      programmes: set.codes.length,
      bytes: mix.bytes.length,
      automated: set.bars.filter((r) => r[5].length).length,
      titles
    };
    fs.writeFileSync(path.join(dir, 'Liste.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ ...report, titles: titles.length }));
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
