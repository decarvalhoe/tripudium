// Boogie dub. Ninth chords, early harmonic handoff and thumb releases even at maximum swing.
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
      let notes = 0,
        pickups = 0,
        chords = 0,
        shortest = Infinity;
      for (const [i, root] of keysList.entries())
        for (const bpm of [70, 108, 190]) {
          const r = setRecipe(
            { bpm, length: 128 },
            {
              style: 'nyDub',
              seed: i + 42,
              root,
              mode: 'dorian',
              swing: bpm === 108 ? 16 : 65,
              feel: 100,
              energy: 4
            }
          );
          const key = pc(root),
            scale = SC[r.mode];
          for (const [j, v] of voicings(r).entries()) {
            const base = r.chords[j],
              pitches = v
                .map(x => (((x - base) % 7) + 7) % 7)
                .sort()
                .join();
            check(pitches === '1,2,4,6', 'rootless ninth');
            chords++;
          }
          for (const [idx, p] of arrangement(r).programs.entries()) {
            const [kick, sn, hh, bass, keys, clav, brass] = p.v;
            for (let b = 0; b < 8; b++) {
              const strikes = cyc(bass, p, b);
              for (const [k, e] of strikes.entries()) {
                const freq = midi(e.v, p, bass, 0),
                  at = b + e.b;
                const release = Math.max(0.035, Math.min(bass.p.decay(at), ((e.d * 240) / bpm) * bass.p.gate(at)));
                const gap = (((strikes[k + 1]?.b ?? 1) - e.b) * 240) / bpm - release;
                check(gap > 0, 'thumb overlap');
                shortest = Math.min(shortest, gap);
                check(freq >= 28 && freq <= 51, 'bass register');
                notes++;
              }
              if (idx === 2 && b % 2) {
                const lead = strikes.find(e => e.b === 0.875);
                const d = r.chords[((b >> 1) + 1) % 4];
                check(lead && midi(lead.v, p, bass, 0) % 12 === (key + scalePitch(scale, d)) % 12, 'eighth pickup');
                check(cyc(keys, p, b).filter(e => e.b >= 0.875).length === 4, 'piano pickup');
                pickups++;
              }
              check(!(cyc(clav, p, b).length && cyc(brass, p, b).length), 'call and response');
            }
          }
        }
      return { notes, chords, pickups, shortest };
    });
    assert.ok(report);
    console.log('OK', report);
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
