'use strict';
// Compare the actual eight-bar programs of a continuous set across two builds.
// node outils/harmonie.cjs [index.html] [titles per style] [first seed]
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function main() {
  const url = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'))).href;
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  try {
    const page = await browser.newPage();
    await page.route(/^https?:/, r => r.abort());
    await page.goto(url);
    const result = await page.evaluate(async ([count, first]) => {
      await studioTones.ready;
      const results = {};
      for (const style of Object.keys(studies)) {
        const a = results[style] = {
          phrases: 0, themes: 0, notes: 0, links: 0, leaps: 0, exposed: 0, rubs: 0,
          bars: 0, together: 0, clashingPad: 0, pad: 0, missing: 0
        };
        const prints = new Set();
        for (let i = 0; i < count; ++i) {
          const run = liveLab.create(style, 64, first + i * 173, 'story');
          const entry = run.entries[0];
          let previous, time = -10, signature = [];
          // The last part may be an A/B handoff and is deliberately left out.
          for (let age = 0; age < 56; age += 8) {
            const { item, blending } = locateSet(run, age);
            if (item !== entry || blending) break;
            const { P, trace } = planSetBar(run, age)[item.side];
            a.phrases++;
            if (!P.liveInfo || trace?.state === 'bypass') a.missing++;
            const solo = style === 'peakTek' ? P.v[5] : P.v.find(v => v.kind === artDirection.portraits[style].voice);
            for (let b = age; b < age + 8; b++) {
              const notes = v => cyc(v, P, b).flatMap(e => {
                const p = b + e.b;
                if ((v.p.gain?.(p) ?? 1) * (e.velocity ?? 1) <= 0) return [];
                const n = midi(e.v, P, v, Math.round(v.p.oct?.(p) ?? 0)) + (v.p.tune?.(p) ?? 0);
                return [{ n, t: p, end: p + e.d }];
              }).sort((x, y) => x.t - y.t);
              const bass = notes(P.v[3]), pad = notes(P.v[4]), lead = notes(solo);
              a.bars++;
              if (lead.length && pad.length) a.together++;
              // Independent of the director's ranking. Count actual notated overlaps of
              // at least a sixteenth, and count an onset only once, even over a chord.
              const rough = (x, support) => support.some(y => {
                const d = Math.abs(x.n - y.n) % 12;
                return Math.min(x.end, y.end) - Math.max(x.t, y.t) >= 1 / 16 - 1e-6 &&
                  Math.abs(Math.min(d, 12 - d) - 1) < 0.4;
              });
              for (const x of pad) {
                a.pad++;
                if (rough(x, bass)) a.clashingPad++;
              }
              for (const x of lead) {
                a.notes++;
                if (x.t > time && x.t - time <= 1) {
                  a.links++;
                  if (Math.abs(x.n - previous) > 7) a.leaps++;
                }
                if (x.t * 4 % 1 < 0.001 || x.end - x.t >= 0.125) {
                  a.exposed++;
                  if (rough(x, bass) || rough(x, pad)) a.rubs++;
                }
                previous = x.n;
                time = x.t;
                signature.push(x.n - P.root);
              }
            }
          }
          if (signature.length) prints.add(signature.join(' '));
        }
        a.themes = prints.size;
      }
      return results;
    }, [Number(process.argv[3] || 6), Number(process.argv[4] || 5327)]);
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
