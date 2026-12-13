// Sample-accurate cut boundaries and separate microphones at both recording and live tempo.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict'),
  path = require('node:path');
(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await chrome.newPage();
    await p.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const report = await p.evaluate(async () => {
      const rows = [];
      for (const bpm of [106, 166, 190]) {
        const sr = 48000,
          x = new OfflineAudioContext(6, 3 * sr, sr),
          unit = mk(x, 851),
          dur = 240 / bpm,
          step = dur / 16;
        unit.output.disconnect();
        const merge = x.createChannelMerger(6);
        merge.connect(x.destination);
        const bank = breakTake(x);
        if (bank !== breakTake(x)) throw Error('reprinted break');
        const score = compile('bpm ' + bpm + '\nkick "10" slice 1\nsnare "12" slice 1\nhat "14" slice 1');
        const sourceSets = [
          [10, 0, 6, 3, 14],
          [4, 7, 12, 9, 15],
          [14, 3, 2, 7, 6]
        ];
        setGains(score, {}, 0, true, unit);
        for (const [i, v] of score.v.entries()) {
          const strip = bus(v, unit),
            probe = x.createGain();
          probe.connect(strip.input);
          probe.connect(merge, 0, i);
          strip.main.connect(merge, 0, i + 3);
          for (const [j, src] of sourceSets[i].entries()) {
            const e = { b: 0, d: 1 / 16, v: String(src), velocity: 1 };
            const [s] = hit(unit, score, v, e, 0.05 + j * 0.5, dur, 0, { ...strip, input: probe });
            if (
              s.buffer !== bank[v.kind] ||
              Math.abs(s.off - (src * 15) / 106) > 1e-5 ||
              Math.abs(s.playbackRate.value - bpm / 106) > 1e-5
            )
              throw Error('wrong source at ' + bpm);
          }
        }
        const clip = await x.startRendering();
        const highs = [];
        const tails = [];
        for (const [i, v] of score.v.entries()) {
          const samples = clip.getChannelData(i);
          const peak = (a, b, channel = samples) => {
            let value = 0;
            for (let t = Math.ceil(sr * a); t < Math.floor(sr * b); t++)
              value = Math.max(value, Math.abs(channel[t]));
            return value;
          };
          const attacks = [];
          for (const j of [0, 1, 2, 3, 4]) {
            const onset = 0.05 + j * 0.5;
            const pk = peak(onset, onset + step);
            if (!(pk > 0.012 && pk < 1)) throw Error(v.kind + ' level ' + pk);
            if (peak(onset + step + 0.002, onset + 0.48) > 0.00005) throw Error(v.kind + ' tail beyond edit');
            const post = clip.getChannelData(i + 3);
            tails.push(
              [peak(onset + step + 0.002, onset + 0.48, post), peak(onset + step + 0.055, onset + 0.48, post)].map(
                n => +n.toFixed(6)
              )
            );
            attacks.push(pk);
          }
          if (i === 1 && Math.max(attacks[1], attacks[3], attacks[4]) > 0.68 * Math.min(attacks[0], attacks[2]))
            throw Error('ghost as loud as backbeat');
          highs.push(attacks.map(n => Number(n.toFixed(3))));
        }
        // The 20 Hz high-pass in the strip can ring very briefly beyond a hard edit.
        if (tails.some(([early, late]) => early > 0.008 || late > 0.00005)) throw Error('strip tail not decaying');
        rows.push({ bpm, highs, postFilter: Math.max(...tails.map(a => a[1])) });
      }
      return rows;
    });
    assert.equal(report.length, 3);
    console.log(JSON.stringify(report));
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
