// Check the accents, paired snare timbres and low-register space across actual scores.
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await chrome.newPage();
    await page.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const report = await page.evaluate(async () => {
      const check = (ok, label) => {
        if (!ok) throw Error(label);
      };
      let strokes = 0,
        lows = 0,
        fourBars = 0,
        heel = 0;
      const voices = new Set();
      for (const [i, root] of keysList.entries()) {
        const r = setRecipe(
          { bpm: 94, length: 128 },
          { style: 'sanJuan', seed: i + 1, root, mode: 'minor', energy: 4 }
        );
        for (const [index, p] of arrangement(r).programs.entries()) {
          const [kick, snare, hat, bass, horn, lead, choir] = p.v;
          const first = snare.p.caja(0),
            next = snare.p.caja(4);
          check(Math.abs(first - next) > 0.17, 'timbre change');
          fourBars += 2;
          for (let b = 0; b < 8; b++) {
            const hits = cyc(snare, p, b),
              drums = cyc(kick, p, b),
              line = cyc(bass, p, b);
            check(
              hits.every(e => snare.p.caja(b + e.b) === (b < 4 ? first : next)),
              'unstable rim tone'
            );
            if (index >= 2 && index < 14 && index !== 8 && index !== 9 && b !== 7) {
              for (const t of [3, 6, 11, 14]) {
                const beat = hits.find(e => e.v === 'x' && Math.abs(e.b * 16 - t) < 0.13);
                check(beat && beat.velocity > 0.68, 'dembow accent ' + [index, b, t]);
                strokes++;
              }
              for (const t of [0, 4, 8, 12]) {
                check(
                  drums.some(e => e.v === 'x' && Math.abs(16 * e.b - t) < 0.001),
                  'kick grid'
                );
                heel++;
              }
            }
            for (const [j, e] of line.entries()) {
              const n = midi(e.v, p, bass, 0);
              check(n >= 28 && n <= 39, 'bass register');
              check(e.b + e.d * bass.p.gate(b + e.b) <= (line[j + 1]?.b ?? 1) + 1e-5, 'bass overlap');
              lows++;
            }
            for (const e of cyc(choir, p, b)) voices.add(choir.p.color(b + e.b));
          }
        }
      }
      const probe = async caja => {
        const sr = 48000,
          x = new OfflineAudioContext(2, sr / 2, sr),
          r = mk(x, 718);
        r.output.disconnect();
        const p = compile('bpm 94\nsnare "x" caja ' + caja + ' decay .18 gain .7');
        setGains(p, { snare: freshMix() }, 0, true, r);
        const v = p.v[0],
          strip = bus(v, r);
        strip.main.connect(x.destination);
        hit(r, p, v, cyc(v, p, 0)[0], 0.01, 240 / 94, 0, strip);
        const a = (await x.startRendering()).getChannelData(0);
        let power = 0,
          tail = 0,
          pk = 0;
        for (let i = 0; i < a.length; i++) {
          power += a[i] * a[i];
          if (i > sr * 0.21) tail = Math.max(tail, Math.abs(a[i]));
          pk = Math.max(pk, Math.abs(a[i]));
        }
        check(power > 1 && pk < 1 && tail < 0.001, 'snare headroom or tail');
        return { a, power, pk };
      };
      const dry = await probe(0.2),
        rim = await probe(0.84);
      const delta = dry.a.reduce((acc, v, i) => acc + (v - rim.a[i]) ** 2, 0) / dry.power;
      check(delta > 0.08, 'missing snare change');
      // Two handoffs with genuinely different visuals. Verify the switch at the
      // projected level crossover and ensure a locked screen never changes.
      const list = buildSet('sanJuan', 3, 94, 64, 2004, 'wave');
      const run = { list, entries: setTimeline(list, 0, 0) };
      const changes = [];
      for (const entry of run.entries.slice(1)) {
        const decks = planSetBar(run, entry.start);
        for (const [side, deck] of decks.entries()) {
          onDeck(side).P = deck.P;
          consoleMix[side] = newDeck(true);
        }
        const sample = delta => {
          const bar = entry.start + delta;
          cross = mixFrame(run, bar).cross;
          followSetVisual(run, bar);
        };
        sample(3.86);
        check(run.visual.side !== entry.side, 'early switch');
        const old = vis.mode;
        sample(3.93);
        check(
          run.visual === entry && vis.mode === decks[entry.side].P.visu && vis.mode !== old,
          'visual follows fader'
        );
        changes.push(vis.mode);
        const held = vis.mode;
        locked = true;
        sample(3.83);
        check(vis.mode === held, 'visual lock');
        locked = false;
        consoleMix[entry.side].level = 0.12;
        sample(4.06);
        check(run.visual.side !== entry.side, 'channel trim');
        consoleMix[entry.side].level = 1;
        sample(4.06);
        check(run.visual === entry, 'return to channel');
      }
      return { strokes, heel, fourBars, lows, syllables: voices.size, peaks: [dry.pk, rim.pk], delta, changes };
    });
    assert.ok(
      report.strokes > 3000 && report.heel === report.strokes && report.lows > 3000 && report.syllables > 12
    );
    console.log(report);
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
