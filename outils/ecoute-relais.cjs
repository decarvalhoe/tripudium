// node outils/ecoute-relais.cjs DOSSIER [--toutes | style:graine ...]
// Rendu stéréo continu, quatre mesures de contexte de chaque côté du passage.
const fs = require('node:fs'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const { normalise } = require('./banc-bucuresti.cjs');
async function prepare({ style, seed }) {
  await studioTones.ready;
  const roll = seeded(seed);
  Math.random = () => roll(16777216) / 16777216;
  if (!Object.hasOwn(studies, style) || !phraseRelay.supports(style)) throw Error('Niche inconnue ' + style);
  const run = liveLab.create(style, 128, seed, 'story');
  const [a, b] = run.entries;
  console.log('Vérification des deux titres');
  await a.check;
  await b.check;
  console.log('Écriture du relais');
  const { span, start, blend } = b,
    bars = span + 8;
  const rows = [],
    changes = [];
  $('voiceHandoff').checked = false;
  for (let c = 0; c <= start + span; c += 8) {
    const pair = planSetBar(run, c);
    if (c < start - 8) continue;
    const revised = pair.slice();
    if (c >= start && c < start + span) {
      const report = phraseRelay.arrange(revised, b, c);
      if (!report) throw Error('Relais indisponible');
      changes.push(report);
    }
    rows.push({ c, scores: [pair, revised] });
  }
  window.reviewPass = { run, rows, bars, start };
  return {
    style,
    label: studies[style].label,
    seed,
    span,
    start,
    blend,
    bars,
    titles: [titleOf(a.recipe), titleOf(b.recipe)],
    keys: [a, b].map((e) => e.recipe.root + ' ' + e.recipe.mode),
    bpm: run.list.bpm,
    changes
  };
}
async function render(which) {
  const { run, rows, start, bars } = window.reviewPass;
  const rate = 44100,
    beat = 240 / run.list.bpm,
    n = Math.round(rate * bars * beat);
  const ctx = new OfflineAudioContext(2, n + Math.ceil(rate * 0.4), rate);
  const seed = run.flow.seed,
    unit = mk(ctx, seed),
    units = [unit, unit.other];
  if (!(await prepareMaster(unit, 'live'))) throw Error('Master');
  unit.vol.gain.value = 0.84;
  syncEcho(unit, run.list.bpm, 0);
  const t0 = 0.095;
  // Schedule the same control points as continuous AudioParam curves. A
  // queue of thousands of ramps makes large offline renders needlessly slow.
  const frames = Array.from({ length: bars * 64 + 1 }, (_, i) => mixFrame(run, start - 4 + i / 64));
  for (const [side, u] of units.entries()) {
    const curve = (target, sample) =>
      target.setValueCurveAtTime(Float32Array.from(frames, sample), t0, beat * bars);
    curve(u.fader.gain, (f) => Math.sin((Math.PI * (side ? f.cross : 1 - f.cross)) / 2));
    curve(u.low.gain, (f) => f.low[side]);
    curve(u.hpf.frequency, (f) => 12 * 380 ** Math.max(0, f.filter[side]));
    curve(u.lpf.frequency, (f) => Math.min(rate * 0.47, 21800 * 185 ** Math.min(0, f.filter[side])));
  }
  function schedule(index) {
    const c = start - 4 + index;
    const section = rows.find((row) => row.c === c - (c % 8));
    const events = [];
    for (const [side, d] of section.scores[which].entries())
      if (d) {
        const { P, mix } = d,
          u = units[side];
        if (index === 0 || c % 8 === 0) setGains(P, mix, t0 + index * beat, true, u);
        const bar = c - (P.offset || 0);
        for (const v of P.v)
          if (!v.mute && audible(v.name, P, mix))
            for (const e of cyc(v, P, bar)) events.push({ v, e, P, bar, side, u });
      }
    events.sort((a, b) => a.e.b - b.e.b);
    for (const { v, e, P, bar, side, u } of events) {
      const roll = seeded(stir(stir(seed + side, c), stir(v.seed, Math.round(960 * e.b))));
      const random = () => roll(16777216) / 16777216;
      Math.random = random;
      unit.random = random;
      u.random = random;
      hit(u, P, v, e, t0 + (index + e.b) * beat, beat, bar + e.b, bus(v, u));
    }
  }
  // The graph runs continuously across the whole transition, with the same
  // delay lines and limiter. Only allocate voices shortly before they play.
  console.log('Rendu de la version ' + (which + 1));
  let finished;
  for (let i = 0; i < bars; i += 2) {
    for (let j = i; j < Math.min(i + 2, bars); j++) schedule(j);
    const pause = i + 2 < bars ? ctx.suspend((i + 2) * beat) : null;
    if (!i) finished = ctx.startRendering();
    else await ctx.resume();
    if (pause) await pause;
  }
  const buf = await finished,
    at = Math.round(rate * t0);
  const audio = [0, 1].map((i) => buf.getChannelData(i).slice(at, at + n));
  download(new Blob(audio, { type: 'application/octet-stream' }), 'mix.f32');
  return { n, rate };
}
async function main() {
  const [folder, ...args] = process.argv.slice(2);
  if (!folder) throw Error('Dossier de sortie requis');
  fs.mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const tasks = args.length ? args : ['peakTek:918', 'hypnotic:4242', 'roDub:731', 'acidTek:141425'];
    if (args[0] === '--toutes') {
      const page = await browser.newPage();
      await page.route(/^https?:/, r => r.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
      const ids = await page.evaluate(() => Object.keys(studies));
      await page.close();
      tasks.splice(0,tasks.length,...ids.map((style,i) => style + ':' + (64117 + 7919 * i)));
    }
    for (const raw of tasks) {
      if (!/^[a-zA-Z]+:[1-9][0-9]{0,5}$/.test(raw)) throw Error(raw);
      const [style, s] = raw.split(':'),
        seed = Number(s);
      const stem = path.join(folder, style + '-' + seed);
      const p = await browser.newPage({ viewport: { width: 640, height: 480 } });
      // No VJ display on the audio bench. Keep scheduling and DSP intact.
      await p.addInitScript(() => {
        const next = requestAnimationFrame.bind(window);
        window.requestAnimationFrame = fn => fn === window.frame ? 0 : next(fn);
      });
      p.on('console', (m) => {
        if (m.type() === 'log') console.log(raw, m.text().slice(0, 80));
      });
      try {
        await p.route(/^https?:/, (r) => r.abort());
        await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
        const info = await p.evaluate(prepare, { style, seed });
        info.audio = [];
        for (let i = 0; i < 2; i++) {
          const [dl, level] = await Promise.all([
            p.waitForEvent('download', { timeout: 300000 }),
            p.evaluate(render, i)
          ]);
          const signal = fs.readFileSync(await dl.path());
          const wav = normalise(signal, level, -20);
          fs.writeFileSync(stem + '-' + i + '.wav', wav);
          info.audio.push(level);
          await dl.delete();
        }
        console.log(
          raw,
          info.titles.join(' → '),
          info.blend,
          info.audio.map((l) => [l.originalLufs.toFixed(2), l.dBTP.toFixed(2)])
        );
        fs.writeFileSync(stem + '.json', JSON.stringify(info, null, 2) + '\n');
      } finally {
        await p.close();
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
