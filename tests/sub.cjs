// Measure the isolated sub and the filter response, then check their clocks on real scores.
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
        bends = 0,
        beats = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const r = setRecipe(
          { bpm: 140, length: 128 },
          { style: 'croydon', seed, root: keysList[seed - 1], mode: 'minor', energy: 4 }
        );
        for (const [index, p] of arrangement(r).programs.entries()) {
          const [kick, snare, hat, bass, upper] = p.v;
          for (let b = 0; b < 8; b++) {
            const bed = cyc(bass, p, b);
            if (index !== 8 && index !== 9) {
              const accents = cyc(snare, p, b).filter(e => e.v === 'x');
              check(accents.length === 1 && accents[0].b > 0.5 && accents[0].b < 0.52, 'half-time backbeat');
              beats++;
            }
            for (const [i, e] of bed.entries()) {
              const n = midi(e.v, p, bass, 0);
              check(n >= 25 && n <= 36, 'sub register');
              check(e.b + e.d * bass.p.gate(b + e.b) <= (bed[i + 1]?.b ?? 1) + 0.00001, 'overlapping notes');
            }
            for (const e of cyc(upper, p, b)) {
              const anchor = bed.find(a => Math.abs(a.b - e.b) < 1e-5);
              check(anchor && midi(anchor.v, p, bass, 0) === midi(e.v, p, upper, 0), 'voice alignment');
              const bend = bass.p.bend(b + e.b);
              check(upper.p.bend(b + e.b) === bend, 'pitch bend');
              strokes++;
              if (bend) bends++;
            }
          }
        }
      }
      const probes = [];
      // Held on request, the growl must leave the fundamental to the sub as well.
      for (const [root, hold] of [['d#', ''], ['f', ''], ['g#', ''], ['g#', ' hold 1']]) {
        const sr = 48000,
          x = new OfflineAudioContext(4, sr * 2, sr),
          r = mk(x, 404);
        r.output.disconnect();
        const p = compile(
          'bpm 140\nscale ' +
            root +
            ' minor\nbass "0" sub 1 gain .67 gate .9\nthroat "0" gain .64 cut 970 rate 1.5 reso 4.2' + hold
        );
        const m = { bass: freshMix(), throat: { ...freshMix(), hp: 110 } };
        setGains(p, m, 0, true, r);
        const merge = x.createChannelMerger(4);
        merge.connect(x.destination);
        for (const [i, v] of p.v.entries()) {
          const strip = bus(v, r),
            split = x.createChannelSplitter(2);
          strip.main.connect(split);
          split.connect(merge, 0, 2 * i);
          split.connect(merge, 1, 2 * i + 1);
          hit(r, p, v, cyc(v, p, 0)[0], 0.03, 240 / 140, 0, strip);
        }
        const buf = await x.startRendering(),
          fund = buf.getChannelData(0),
          right = buf.getChannelData(1),
          upper = buf.getChannelData(2);
        let err = 0,
          aa = 0,
          bb = 0;
        const zero = [];
        for (let i = 4800; i < 52800; i++) {
          err = Math.max(err, Math.abs(fund[i] - right[i]));
          aa += fund[i] ** 2;
          bb += upper[i] ** 2;
          if (fund[i - 1] < 0 && fund[i] >= 0) zero.push(i);
        }
        const freq = (sr * (zero.length - 1)) / (zero.at(-1) - zero[0]);
        check(Math.abs(freq - 440 * 2 ** ((24 + pc(root) - 69) / 12)) < 0.08, 'root pitch');
        // Project the upper voice onto the fundamental with a one-second Hann window.
        let re = 0,
          im = 0;
        for (let j = 0; j < sr; j++) {
          const val = upper[j + 4800] * (0.5 - 0.5 * Math.cos((2 * Math.PI * j) / sr));
          re += val * Math.cos((2 * Math.PI * freq * j) / sr);
          im += val * Math.sin((2 * Math.PI * freq * j) / sr);
        }
        const db = 20 * Math.log10((4 * Math.hypot(re, im)) / sr / Math.sqrt((2 * aa) / sr));
        check(err < 0.00001 && aa > 1 && bb > 0.1 && db < -40, 'isolation ' + db + ' dB');
        probes.push({ root, freq, err, db });
      }
      // A long note keeps the technique written on its bass: no two of them may sound alike.
      const bodies = {};
      for (const fx of ['sub', 'motor', 'upright', 'organ', 'bajo', 'thumb', 'rumble']) {
        const x = new OfflineAudioContext(1, 48000, 24000),
          r = mk(x, 7),
          p = compile('bpm 110\nscale f minor\nduck 0\nbass "0" gain .67 gate .95 ' + fx + ' 1');
        r.vol.gain.value = 0;
        r.program.connect(x.destination);
        setGains(p, {}, 0, true, r);
        hit(r, p, p.v[0], cyc(p.v[0], p, 0)[0], 0.03, 240 / 110, 0, bus(p.v[0], r));
        bodies[fx] = (await x.startRendering()).getChannelData(0).slice(2400, 26400);
      }
      for (const [a, A] of Object.entries(bodies))
        for (const [b, B] of Object.entries(bodies)) {
          if (a >= b) continue;
          let ab = 0, aa = 1e-12, bb = 1e-12;
          for (let i = 0; i < A.length; i++) { ab += A[i] * B[i]; aa += A[i] ** 2; bb += B[i] ** 2; }
          check(Math.abs(ab) / Math.sqrt(aa * bb) < 0.98, 'same bass ' + a + ' ' + b);
        }
      return { strokes, bends, beats, probes };
    });
    assert.ok(report.strokes > 500 && report.bends > 30 && report.beats > 1000);
    console.log(report);
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
