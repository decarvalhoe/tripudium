// PCM test of two independent Berlin returns. No sound goes to the computer's outputs.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage();
    await p.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const report = await p.evaluate(async () => {
      const sr = 48000,
        results = [];
      for (let i = 1; i <= 72; i++) {
        const v = tankGain(i / 100);
        if (!(v > tankGain((i - 1) / 100) && v <= 0.75)) throw Error('feedback range');
      }
      for (const [bpm, feedback, time] of [
        [132, 0.72, 0.75],
        [120, 0, 0.5],
        [144, 0.42, 0.75]
      ]) {
        const x = new OfflineAudioContext(4, sr * 10, sr),
          r = mk(x, 265);
        r.output.disconnect();
        r.reference.feedback = feedback;
        r.reference.time = time;
        // The live case creates a bus before clock sync. The export case syncs first.
        if (bpm !== 132) syncEcho(r, bpm, 0);
        const pack = x.createChannelMerger(4);
        for (const [deck, i] of [
          [r, 0],
          [r.other, 1]
        ]) {
          const v = compile('oxide "0"').v[0];
          const strip = bus(v, deck);
          const split = x.createChannelSplitter(2);
          deck.tank.out.connect(split);
          for (let ch = 0; ch < 2; ch++) split.connect(pack, ch, i * 2 + ch);
          if (!i) {
            const s = x.createBufferSource(),
              b = x.createBuffer(1, 0.024 * sr, sr);
            const y = b.getChannelData(0);
            for (let j = 0; j < y.length; j++)
              y[j] = 0.55 * Math.sin((Math.PI * j) / y.length) * Math.sin((2 * Math.PI * 900 * j) / sr);
            s.buffer = b;
            s.connect(strip.delay);
            strip.delay.gain.value = 1;
            s.start(0);
          }
        }
        pack.connect(x.destination);
        if (bpm === 132) syncEcho(r, bpm, 0);
        const b = await x.startRendering(),
          dt = (time * 60) / bpm;
        const peak = (c, start, end) => {
          const s = b.getChannelData(c);
          let high = 0;
          for (let i = Math.max(0, Math.round(start * sr)); i < Math.min(s.length, Math.round(end * sr)); i++)
            high = Math.max(high, Math.abs(s[i]));
          if (!Number.isFinite(high)) throw Error('invalid sample');
          return high;
        };
        const both = (a, b) => Math.max(peak(0, a, b), peak(1, a, b));
        const first = dt,
          second = (dt * 5) / 3;
        const taps = [first, second].map((t, i) => [
          peak(i, t - 0.004, t + 0.04),
          peak(1 - i, t - 0.004, t + 0.04)
        ]);
        const decay = both(8, 10);
        if (both(0, dt - 0.007) > 0.0001) throw Error('early echo');
        if (taps.some(([a, b]) => !(a > 0.08 && a > 2 * b)))
          throw Error('tap timing or stereo separation ' + JSON.stringify(taps));
        if (peak(2, 0, 10) || peak(3, 0, 10)) throw Error('deck leak');
        const repeats = both(first + second - 0.01, first + second + 0.055);
        if (feedback === 0 ? repeats > 0.000001 : repeats < 0.02) throw Error('feedback ignored');
        if (decay > 0.002 || both(0, 10) >= 1) throw Error('feedback did not decay ' + decay);
        results.push({ bpm, feedback, taps, decay, repeats });
      }
      return results;
    });
    assert.equal(report.length, 3);
    console.log(JSON.stringify(report));
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
