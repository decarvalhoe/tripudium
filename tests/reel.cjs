// The Vienna study keeps its low pulse when the drummer plays twice as fast.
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
      let pickups = 0,
        fast = 0,
        slow = 0;
      const tempo = [];
      for (const bpm of [70, 88, 106, 132, 190]) {
        const recipe = setRecipe(
          { bpm, length: 128 },
          { style: 'vienna', mode: 'dorian', seed: 413, energy: 4, root: 'g' }
        );
        const k = arrangement(recipe).programs[0].v[0];
        const ratio = (bpm / takeTempo) * 2 ** (k.p.tune(0) / 12);
        check(Math.abs(ratio - 116 / 106) < 0.0001, 'transposed kick at ' + bpm);
        tempo.push([bpm, ratio]);
      }
      for (const [i, root] of keysList.entries()) {
        const r = setRecipe(
          { bpm: 88, length: 128 },
          { style: 'vienna', seed: i + 1, root, mode: 'dorian', energy: 4 }
        );
        const ps = arrangement(r).programs;
        for (const [index, p] of ps.entries()) {
          const [kick, snare, hat, bass, keys] = p.v;
          check(p.bpm === 88, 'clock jump');
          const part = index >> 1;
          for (let b = 0; b < 8; b++) {
            const doubles = b < 7 && ((part === 3 && b >= 4) || (part === 6 && b >= 2));
            if (doubles || (part === 1 && b < 7)) {
              const events = cyc(snare, p, b);
              for (const step of doubles ? [2, 6, 10, 14] : [4, 12]) {
                const n = events.find(e => Math.abs(16 * e.b - step) < 0.25);
                check(
                  n || (step === 6 && b === 5 && events.some(e => Math.abs(16 * e.b - 7) < 0.4)),
                  'snare positions'
                );
                if (doubles) fast++;
                else slow++;
              }
            }
            const notes = cyc(bass, p, b);
            for (const [j, e] of notes.entries()) {
              const n = midi(e.v, p, bass, 0);
              check(n >= 27 && n <= 38, 'bass register');
              check(e.b + e.d * bass.p.gate(b + e.b) <= (notes[j + 1]?.b ?? 1) + 1e-5, 'overlap');
            }
            const reverse = e => keys.p.rewind(b + e.b);
            const rev = cyc(keys, p, b).filter(reverse);
            if (scored(keys, p, b).some(reverse) || rev.length) {
              const where = root + '/' + index + '/' + b;
              check(rev.length === 3 && rev.every(e => Math.abs(e.b + e.d - 1) < 0.009), 'misplaced reverse swell ' + where);
              const pitch = (v, e) => midi(e.v, p, v, Math.round(v.p.oct?.(b + e.b) ?? 0));
              check(new Set(rev.map(e => pitch(keys, e) % 12)).size === 3, 'doubled reverse note ' + where);
              for (const v of p.v.filter(v => SY.includes(v.kind) && v.kind !== 'zap')) {
                for (const e of cyc(v, p, b)) {
                  if ((e.velocity ?? 1) <= 0 || (v.p.gain?.(b + e.b) ?? 1) <= .02) continue;
                  for (const x of rev) {
                    if (Math.min(e.b + e.d, x.b + x.d) - Math.max(e.b, x.b) <= .028) continue;
                    const a = pitch(v, e), z = pitch(keys, x), gap = Math.abs(a - z);
                    check(![1, 13, 25].includes(gap) && !(gap === 2 && Math.min(a, z) < 67),
                      'reverse clash ' + where + ' ' + a + '/' + z);
                  }
                }
              }
              pickups++;
            }
          }
        }
      }
      const probes = [];
      for (const note of ['c3', 'g3', 'c4', 'a4']) {
        const sr = 48000,
          x = new OfflineAudioContext(2, sr * 3, sr),
          u = mk(x, 413);
        u.output.disconnect();
        const data = reelTake(x);
        check(data === reelTake(x) && data.numberOfChannels === 2, 'tape cache');
        for (let ch = 0; ch < 2; ch++) {
          const pcm = data.getChannelData(ch);
          for (let j = 0; j < pcm.length / 2; j++) check(pcm[j] === pcm[pcm.length - j - 1], 'mirror');
        }
        const p = compile('bpm 88\nreel "' + note + '" gain .67 decay 1 rewind "<0 1>"');
        setGains(p, {}, 0, true, u);
        const key = p.v[0],
          strip = bus(key, u);
        strip.main.connect(x.destination);
        for (let j = 0; j < 2; j++) hit(u, p, key, cyc(key, p, j)[0], 0.04 + 1.5 * j, 240 / 88, j, strip);
        const a = (await x.startRendering()).getChannelData(0);
        const energy = t =>
          a.subarray(Math.round(sr * t), Math.round(sr * (t + 0.16))).reduce((s, v) => s + v * v, 0);
        const forward = energy(0.1) / energy(0.8),
          reverse = energy(2.3) / energy(1.6);
        check(
          forward > 2 && reverse > 5 && energy(1.15) < 0.0001 && energy(2.65) < 0.0001,
          'direction ' + [note, forward, reverse]
        );
        probes.push({ note, forward, reverse });
      }
      return { pickups, fast, slow, tempo, probes };
    });
    assert.ok(report.fast === 768 && report.slow === 336 && report.pickups > 250);
    console.log(report);
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
