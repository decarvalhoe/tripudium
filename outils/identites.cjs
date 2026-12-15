// node outils/identites.cjs [index.html] [10431,33619,187605] [8] > result.json
// node outils/identites.cjs --summary result.json
// Generate the same live phrases for two revisions. No browser profile, bridge or provider.
'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
function summarize(table) {
  const tally = {};
  for (const [style, rows] of Object.entries(table)) {
    const totals = { titles: rows.length, leadCount: new Set(rows.map(r => r.lead)).size,
      duplicate: 0, neighbours: 0, lead: 0, pair: 0, rhythm: 0, contour: 0,
      steps: 0, big: 0, notes: 0, rubs: 0, exposed: 0, repeated: 0, bars: 0 };
    for (const [i, r] of rows.entries()) {
      for (const k of ['notes','steps','big','rubs','exposed','repeated','bars']) totals[k] += r[k];
      if (new Set(r.voices).size < r.voices.length) totals.duplicate++;
      if (!r.n) continue;
      const prior = rows[i-1];
      assert.equal(prior.seed, r.seed);
      totals.neighbours++;
      for (const k of ['lead','pair','rhythm','contour'])
        if (r[k] === prior[k] && r[k].replaceAll('|', '')) totals[k]++;
    }
    tally[style] = totals;
  }
  const all = {};
  for (const t of Object.values(tally))
    for (const [k, v] of Object.entries(t)) all[k] = (all[k] || 0) + v;
  return { all, byStyle: tally };
}

async function main() {
  if (process.argv[2] === '--summary') {
    const file = require('node:fs').readFileSync(process.argv[3], 'utf8');
    console.log(JSON.stringify(summarize(JSON.parse(file.replace(/^\uFEFF/, ''))), null, 2));
    return;
  }
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'))).href);
    const result = await page.evaluate(async ({ seeds, titles }) => {
      function check(valid, description) {
        if (!valid) throw Error(description);
      }
      await studioTones.ready;
      const table = {};
      for (const style of Object.keys(studies)) {
        const rows = table[style] = [];
        for (const seed of seeds) {
          const run = liveLab.create(style, 128, seed, 'story');
          for (let n = 0; n < titles; n++) {
            const e = run.entries[n ? 1 : 0];
            check(e.serial === n, 'wrong title');
            const row = { seed, n, key: e.recipe.seed, layers: [], voices: [], bars: 0,
              repeated: 0, steps: 0, big: 0, notes: 0, pitches: 0, rubs: 0, exposed: 0 };
            const contour = [], rhythm = [], distinct = new Set();
            let last, prior;
            for (const age of [32, 80, 96]) {
              const bar = e.start + age;
              if (locateSet(run, bar).item !== e || locateSet(run, bar).blending) continue;
              const { P, trace } = planSetBar(run, bar)[e.side];
              check(P.liveInfo && trace?.state !== 'bypass', style + ' bypass ' + seed + '/' + n);
              const top = style === 'peakTek' ? 5 : P.v.findIndex(v => v.kind === artDirection.portraits[style].voice);
              const bed = style === 'croydon' ? 6 : 4;
              const voice = v => v.sound || '@' + v.kind;
              row.layers.push(P.v.slice(4).map(voice).join('/'));
              if (age === 32) {
                row.voices = P.v.slice(4).map(voice);
                row.lead = voice(P.v[top]);
                row.pair = voice(P.v[bed]) + '/' + row.lead;
              }
              prior = null;
              last = null;
              for (let b = 0; b < 8; ++b) {
                const notes = v => cyc(v, P, age+b).flatMap(x => {
                  const pos = age + b + x.b;
                  if (!(x.velocity ?? 1) || !(v.p.gain?.(pos) ?? 1)) return [];
                  const pitch = midi(x.v, P, v, Math.round(v.p.oct?.(pos) ?? 0)) + (v.p.tune?.(pos) ?? 0);
                  return [{ pitch, t: x.b, end: x.b + x.d, step: Math.round(x.b * 16) }];
                });
                const part = notes(P.v[top]), lo = [...notes(P.v[bed]), ...notes(P.v[3])];
                const line = part.map(x => x.step + '@' + x.pitch).join(' ');
                if (line) {
                  row.bars++;
                  if (line === last) row.repeated++;
                }
                last = line;
                if (age === 32) rhythm.push(part.map(x => x.step).join('.'));
                for (const x of part) {
                  distinct.add(x.pitch);
                  row.notes++;
                  if (x.step % 4 === 0 || x.end - x.t >= .125) {
                    row.exposed++;
                    if (lo.some(y => Math.min(x.end,y.end)-Math.max(x.t,y.t) >= .062499 &&
                      [1,11].includes(Math.round(Math.abs(x.pitch-y.pitch)) % 12))) row.rubs++;
                  }
                  if (prior && b+x.t > prior.time && b+x.t-prior.time <= 1) {
                    row.steps++;
                    if (Math.abs(prior.pitch-x.pitch)>7) row.big++;
                    if (age === 32) contour.push(Math.sign(x.pitch - prior.pitch));
                  }
                  prior = { time: b+x.t, pitch: x.pitch };
                }
              }
            }
            row.rhythm = rhythm.join('|');
            row.contour = contour.join(' ');
            row.pitches = distinct.size;
            rows.push(row);
            if (n) liveLab.extend(run, run.entries[2].start);
          }
        }
      }
      return table;
    }, { seeds: (process.argv[3] || '10431,33619,187605').split(',').map(Number), titles: Number(process.argv[4] || 8) });
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
