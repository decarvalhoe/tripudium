// Monitor each of the eight dry strips independently. Master, echo and room returns
// must not be able to hide an instrument which fails to produce usable samples.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await chrome.newPage(),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const audit = await p.evaluate(async () => {
      const result = {};
      for (const [id, s] of Object.entries(studies)) {
        const recipe = setRecipe(
          { bpm: s.bpm, length: s.length },
          { style: id, mode: s.mode, root: s.root, energy: 4, seed: s.seed }
        );
        const song = arrangement(recipe),
          sr = 48000;
        const x = new OfflineAudioContext(8, Math.round(sr * 2.6), sr);
        const unit = mk(x, s.seed);
        unit.output.disconnect();
        const merger = x.createChannelMerger(8);
        merger.connect(x.destination);
        const levels = {};
        const channels = song.programs[0].v.map(v => v.name);
        const played = Array(8).fill(0);
        for (const part of [5, 2, 6, 3, 4, 1, 0, 7]) {
          const start = (part * s.length) / 8;
          const P = song.programs[start / 8],
            dur = 240 / P.bpm;
          setGains(P, {}, 0, true, unit);
          for (const [i, v] of P.v.entries()) {
            const channel = bus(v, unit);
            if (v.name !== channels[i]) throw Error(id + ' channel identity');
            for (let b = 0; b < 8 && played[i] < 4; b++) {
              const all = cyc(v, P, b);
              if (!all.length) continue;
              if (!played[i]) channel.main.connect(merger, 0, i);
              const first = all[0].b;
              for (const e of all.filter(e => e.b === first)) {
                const sources = hit(unit, P, v, e, 0.035 + played[i] * 0.55, dur, start + b + e.b, channel);
                if (!sources?.length) throw Error(id + ' silent source ' + v.name);
              }
              played[i]++;
            }
          }
        }
        const buf = await x.startRendering();
        // A București or peak-time title may leave a strip silent on purpose. Only its intention can say so.
        const intent = id === 'roDub' ? roCraft.identity(s.seed) : null,
          peak = peakCraft.owns(id) ? peakCraft.identity(s.seed) : null,
          rests = intent
            ? [1, 4, 6].filter(i => intent[['', 'backRole', '', '', 'chordRole', '', 'cloudRole'][i]] === 'none')
            : peak
              ? [1, 3, 4, 5, 6, 7].filter(i => peak[['', 'back', '', 'low', 'motif', 'sign', 'top', 'skin'][i]] === (i === 3 ? 'seul' : 'none'))
              : [];
        for (const [i, k] of channels.entries()) {
          if (!played[i] && rests.includes(i)) {
            levels[k] = null;
            continue;
          }
          let peak = 0,
            total = 0;
          for (const v of buf.getChannelData(i)) {
            peak = Math.max(peak, Math.abs(v));
            total += v * v;
          }
          if (!Number.isFinite(total) || peak < 0.0005 || total < 0.001 || peak > 4)
            throw Error(id + ' ' + k + ' dry peak ' + peak);
          levels[k] = Math.round(20 * Math.log10(peak) * 10) / 10;
        }
        result[id] = levels;
      }
      return result;
    });
    assert.deepEqual(errors, []);
    for (const [id, v] of Object.entries(audit)) {
      assert.equal(Object.keys(v).length, 8);
      console.log(id, JSON.stringify(v));
    }
    assert.ok(Object.keys(audit).length >= 3);
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
