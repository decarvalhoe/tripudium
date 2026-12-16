// node tests/accent.cjs [URL]
// The 303 accent, measured on rendered audio, then the grids corrected from the composition database.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const chrome = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await chrome.newPage(),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const r = await p.evaluate(async () => {
      // One bar at 120 BPM. Returns, for each written note, its level, its brightness and the length of its bright part.
      async function notes(code, at) {
        const sr = 48000,
          x = new OfflineAudioContext(1, sr * 2.2, sr),
          u = mk(x, 7),
          P = compile('bpm 120\nscale a minor\n' + code),
          V = P.v[0];
        u.output.disconnect();
        setGains(P, {}, 0, true, u);
        const ch = bus(V, u);
        ch.main.connect(x.destination);
        for (const e of cyc(V, P, 0)) hit(u, P, V, e, 0.02 + e.b * 2, 2, e.b, ch);
        const d = (await x.startRendering()).getChannelData(0);
        return at.map(step => {
          const start = Math.round((0.02 + step / 8) * sr),
            n = Math.round(sr * 0.12);
          let sum = 0,
            rough = 0,
            early = 0,
            late = 0;
          for (let i = 1; i < n; i++) {
            const v = d[start + i],
              s = v - d[start + i - 1];
            sum += v * v;
            rough += s * s;
            if (i < n * 0.3) early += s * s;
            else if (i > n * 0.6) late += s * s;
          }
          return { level: Math.sqrt(sum / n), bright: rough / sum, fall: late / early };
        });
      }
      const voice = 'acid "{0 ~ 0 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~}%16" cut 500 reso 12 decay .12';
      const out = {
        plain: await notes(voice, [0, 2]),
        accent: await notes(voice + ' accent "[1 0 0 0]!4"', [0, 2]),
        pair: await notes(voice + ' accent "[1 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0]"', [0, 2]),
        zero: await notes(voice + ' accent 0', [0, 2]),
        ladder: await notes(voice + ' sound ladder', [0]),
        ladderAccent: await notes(voice + ' sound ladder accent 1', [0])
      };
      out.cinquillo = cyc(compile('rim "x(5,8,2)"').v[0], compile('rim "x(5,8,2)"'), 0).map(e => Math.round(e.b * 8));
      out.craft = CRAFT.filter(c => ['Cinquillo', 'Accent 303'].includes(c[1])).length;
      out.house = styles.house.swing;
      out.garage = grooves.garage.kick;
      // Every 303 line of the niches says where its accents fall, on the steps it writes louder.
      out.lines = {};
      for (const [id, s] of Object.entries(niches)) {
        if (s.line?.name !== 'acid' || !['acid', 'goa'].includes(s.line.type)) continue;
        const recipe = setRecipe({ bpm: s.bpm, length: 64 }, { style: id, mode: s.mode, root: s.root, energy: 4, seed: 731 });
        const codes = [2, 5, 6].map(part => scoreCode(recipe, part));
        out.lines[id] = codes.every(c => /^acid .* accent "/m.test(c) && compile(c).v.length);
      }
      const s = styles.acid;
      out.lines.acid = [0, 2, 5].every(part =>
        / accent "\[/.test(scoreCode(checkRecipe({ style: 'acid', seed: 731, bpm: s.bpm, root: s.root, mode: s.mode, hook: s.hook, chords: s.chords[0], energy: 4 }), part)));
      return out;
    });
    console.log(JSON.stringify(r, (k, v) => (typeof v === 'number' ? +v.toFixed(4) : v)));
    assert(r.accent[0].bright > r.plain[0].bright * 1.15, 'an accent opens the filter');
    assert(r.accent[0].fall < r.plain[0].fall * 0.8, 'an accent closes sooner');
    assert(r.pair[1].bright > r.pair[0].bright * 1.05, 'a second close accent climbs higher');
    // Chrome may round two identical renders differently in the last digits.
    r.zero.forEach((n, i) => {
      for (const k in n) assert(Math.abs(n[k] / r.plain[i][k] - 1) < 0.005, 'accent 0 leaves the voice untouched');
    });
    assert(r.ladderAccent[0].bright > r.ladder[0].bright, 'the ladder instrument follows the accent');
    assert.deepEqual(r.cinquillo, [0, 2, 3, 5, 6], 'cinquillo');
    assert.equal(r.craft, 2);
    assert.equal(r.house, 0.44);
    assert(r.garage.includes('0a'), 'two-step kick');
    assert(Object.keys(r.lines).length > 6 && Object.values(r.lines).every(Boolean), JSON.stringify(r.lines));
    assert.deepEqual(errors, []);
    console.log('OK accent 303, cinquillo, 2-step et swing');
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
