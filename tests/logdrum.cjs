// Audio probes and phrase constraints for the private-school amapiano study.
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
        slides = 0,
        pickups = 0;
      for (const [i, root] of keysList.entries()) {
        const r = setRecipe(
          { bpm: 112, length: 256 },
          { style: 'gauteng', seed: i + 1, root, mode: 'major', energy: 4 }
        );
        const programs = arrangement(r).programs;
        for (const [index, p] of programs.entries()) {
          const [kick, rim, hat, bass, keys] = p.v;
          for (let b = 0; b < 8; b++) {
            const notes = cyc(bass, p, b),
              grain = cyc(hat, p, b);
            if (index === 0) {
              check(!notes.length && cyc(keys, p, b).length > 0, 'keyboard intro');
              check(
                Array.from({ length: 8 }, (_, k) => grain.some(e => Math.abs(e.b - k / 8) < 0.008)).every(Boolean),
                'shaker eighth notes'
              );
            }
            if (index === 1 && b === 0) check(notes.length > 0, 'log entry');
            for (const [j, e] of notes.entries()) {
              const n = midi(e.v, p, bass, 0);
              check(n >= 27 && n <= 50, 'register');
              check(e.b + e.d * bass.p.gate(b + e.b) <= (notes[j + 1]?.b ?? 1) + 1e-5, 'overlap');
              const stroke = bass.p.logdrum(b + e.b);
              check(stroke >= 0.39 && stroke <= 1, 'stroke dynamics');
              attacks++;
              if (bass.p.bend(b + e.b)) slides++;
              if (n >= 39) pickups++;
            }
          }
        }
      }
      const probes = [];
      for (const [note, bend] of [
        ['d#1', -3],
        ['g1', 5],
        ['c2', 0],
        ['f2', 3]
      ]) {
        const sr = 48000,
          x = new OfflineAudioContext(2, sr, sr),
          r = mk(x, 217);
        r.output.disconnect();
        const p = compile('bpm 112\nbass "' + note + '" logdrum .78 gain .79 gate .87 decay .88 bend ' + bend);
        setGains(p, { bass: freshMix() }, 0, true, r);
        const v = p.v[0],
          strip = bus(v, r);
        strip.main.connect(x.destination);
        const e = cyc(v, p, 0)[0];
        hit(r, p, v, e, 0.015, 240 / 112, 0, strip);
        const buf = await x.startRendering(),
          a = buf.getChannelData(0),
          b = buf.getChannelData(1);
        const zero = [];
        let diff = 0,
          pk = 0,
          silence = 0;
        for (let t = 1; t < sr; t++) {
          diff = Math.max(diff, Math.abs(a[t] - b[t]));
          pk = Math.max(pk, Math.abs(a[t]));
          if (t > sr * 0.92) silence = Math.max(silence, Math.abs(a[t]));
          if (t > sr * 0.32 && t < sr * 0.77 && a[t - 1] < 0 && a[t] >= 0) zero.push(t);
        }
        const freq = (sr * (zero.length - 1)) / (zero.at(-1) - zero[0]),
          target = 440 * 2 ** ((midi(note, p, v, 0) - 69) / 12);
        check(Math.abs(freq - target) < 0.12, 'tail pitch ' + freq + ' / ' + target);
        check(diff < 0.00001 && pk > 0.05 && silence < 0.001, 'stereo or tail ' + [diff, pk, silence]);
        probes.push({ note, bend, freq, pk, diff });
      }
      return { attacks, slides, pickups, probes };
    });
    assert.ok(report.attacks > 5000 && report.slides > 500 && report.pickups > 500);
    console.log(report);
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
