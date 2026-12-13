// Detroit techno bass. The clock, tuning and per-hit release must agree in the score and in the renderer.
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
      let attacks = 0,
        downbeats = 0,
        closest = Infinity;
      const list = buildSet('detroit', 8, 136, 128, 1999, 'wave');
      check(
        list.tracks.every(t => t.feel === 0 && t.swing === 0),
        'machine timing'
      );
      for (const [i, root] of keysList.entries())
        for (const bpm of [70, 136, 190]) {
          const swing = bpm === 136 ? 0 : 65;
          const r = setRecipe(
            { bpm, length: 128 },
            { style: 'detroit', seed: i + 5, root, mode: 'minor', swing, feel: swing ? 100 : 0, energy: 4 }
          );
          for (const [index, p] of arrangement(r).programs.entries()) {
            const [kick, snare, hat, bass] = p.v;
            for (let b = 0; b < 8; b++) {
              const hits = [kick, bass]
                .flatMap(v => cyc(v, p, b).map(e => ({ v, e })))
                .sort((a, b) => a.e.b - b.e.b);
              const rootDegree = r.chords[b >> 1];
              const target = (pc(root) + scalePitch(p.scale, rootDegree) + 12) % 12;
              if (bpm === 136 && index >= 2 && index <= 3)
                for (const step of [4, 12]) {
                  check(
                    cyc(snare, p, b).some(e => 16 * e.b === step),
                    'backbeat'
                  );
                  downbeats++;
                }
              for (const [j, { v, e }] of hits.entries()) {
                const at = b + e.b;
                if (!swing) check(Number.isInteger(16 * e.b), 'grid');
                if (v === kick) {
                  const hz = 50 * 2 ** (kick.p.tune(at) / 12),
                    note = 69 + 12 * Math.log2(hz / 440);
                  check(
                    hz >= 41 &&
                      hz < 78 &&
                      Math.round(note) % 12 === target &&
                      Math.abs(note - Math.round(note)) < 0.001,
                    'kick pitch'
                  );
                }
                const release =
                  v === kick
                    ? v.p.decay(at)
                    : Math.max(0.046, Math.min(v.p.decay(at), ((e.d * 240) / bpm) * v.p.gate(at)));
                const gap = (((hits[j + 1]?.e.b ?? 1) - e.b) * 240) / bpm - release;
                check(gap > 0, 'overlap ' + [root, bpm, index, b, j, gap]);
                closest = Math.min(closest, gap);
                attacks++;
              }
            }
          }
        }
      const probes = [];
      for (const key of [28, 33, 38]) {
        const sr = 48000,
          x = new OfflineAudioContext(2, sr, sr),
          u = mk(x, 313);
        u.output.disconnect();
        const target = 440 * 2 ** ((key - 69) / 12),
          tune = 12 * Math.log2(target / 50);
        const p = compile('bpm 136\nkick "x" gain .79 boom .76 tune ' + tune.toFixed(3) + ' decay .55');
        const k = p.v[0],
          strip = bus(k, u);
        setGains(p, {}, 0, true, u);
        strip.main.connect(x.destination);
        hit(u, p, k, cyc(k, p, 0)[0], 0.04, 240 / 136, 0, strip);
        const a = await x.startRendering(),
          l = a.getChannelData(0),
          r = a.getChannelData(1);
        const zero = [];
        let error = 0;
        for (let i = 1; i < sr; i++) {
          error = Math.max(error, Math.abs(l[i] - r[i]));
          if (i > sr * 0.19 && i < sr * 0.48 && l[i - 1] < 0 && l[i] >= 0) zero.push(i);
        }
        const hz = (sr * (zero.length - 1)) / (zero.at(-1) - zero[0]);
        check(Math.abs(hz - target) < 0.22 && error < 1e-6, 'flat mono tail ' + [hz, target, error]);
        probes.push({ key, hz, error });
      }
      return { attacks, downbeats, minGapMs: 1000 * closest, probes };
    });
    console.log(report);
    assert.ok(report.attacks > 18000 && report.downbeats === 384);
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
