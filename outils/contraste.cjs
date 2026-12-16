// node outils/contraste.cjs reference.html [nouvelle.html]
// Compare adjacent titles inside each set before the optional audio audition.
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const out = [];
    if (!process.argv[2]) throw Error('Indique une page de référence.');
    for (const f of [process.argv[2], process.argv[3] || path.join(__dirname, '../index.html')]) {
      const p = await browser.newPage();
      await p.goto(require('node:url').pathToFileURL(path.resolve(f)).href);
      const stats = await p.evaluate(() => {
        const rows = [];
        for (const [style, spec] of Object.entries(studies)) {
          const dice = seeded(404);
          Math.random = () => dice(16777216) / 16777216;
          const runs = [liveLab.create(style, 64, 47, 'story'), liveLab.create(style, 64, 461, 'deep')];
          const data = runs
            .flatMap((x) => x.entries)
            .map((e) => {
              const parts = [2, 3, 6].map((i) =>
                compile(phraseCode({ ...e.recipe, energy: 3, fixedBand: true }, i))
              );
              const voices = parts[1].v.map((v) => v.sound || v.kind);
              const hits = parts.flatMap((P) =>
                P.v.flatMap((v, i) => {
                  if (i === 0 || i === 3) return [];
                  const a = Array(128).fill(0);
                  for (let b = 0; b < 8; b++)
                    for (const h of cyc(v, P, b)) {
                      a[b * 16 + (((Math.round(16 * h.b) % 16) + 16) % 16)]++;
                    }
                  return a;
                })
              );
              return { voices, hits };
            });
          let changed = 0,
            sum = 0;
          for (let j = 1; j < data.length; j++) {
            if (j === 4) continue;
            const x = data[j],
              y = data[j - 1];
            changed += x.voices.filter((s, i) => s !== y.voices[i]).length;
            let ab = 0,
              xx = 0,
              yy = 0;
            for (let k = 0; k < x.hits.length; k++) {
              ab += x.hits[k] * y.hits[k];
              xx += x.hits[k] ** 2;
              yy += y.hits[k] ** 2;
            }
            if (!xx || !yy) throw Error('Empty pattern ' + style);
            sum += 1 - ab / Math.sqrt(xx * yy);
          }
          rows.push({ style, changes: changed / 6, attacks: sum / 6 });
        }
        return rows;
      });
      out.push(stats);
      await p.close();
    }
    const valid = out.map((a) => a.filter((r) => r.style !== 'roDub'));
    if (valid[0].length !== 44 || valid[1].length !== 44) throw Error('Missing study');
    for (const k of ['changes', 'attacks']) {
      const mean = (rows) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
      const improved = valid[1].filter((r) => r[k] > valid[0].find((x) => x.style === r.style)[k]).length;
      console.log({
        metric: k,
        before: mean(valid[0]),
        after: mean(valid[1]),
        increased: improved,
        niches: valid[1].length
      });
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
