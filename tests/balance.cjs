'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const result = await page.evaluate(async () => {
      function check(valid, description) {
        if (!valid) throw Error(description);
      }
      await studioTones.ready;
      const styles = Object.keys(studies);
      let gains = 0, transfers = 0;
      const tilt = [0, -2.75, 1.8, -1.4, 1.05, -0.1, 0.3, -1];
      for (const style of styles) for (const seed of [119, 2307, 30461]) {
        const list = buildSet(style, 3, studies[style].bpm, 64, seed, 'wave');
        const entries = setTimeline(list, 0, 0), run = { list, entries };
        const base = { ...entries[0], heard: null };
        for (let b = 0; b < 64; b += 8) {
          const a = writeSetPhrase(base, b);
          const d = writeSetPhrase({ ...base, level: 1.25, tilt }, b);
          check(a.code === d.code, style + ' altered the score');
          for (const [i, v] of a.P.v.entries()) {
            const orig = a.mix[v.name].db, expected = orig <= -60 ? orig : clamp(orig + 1.25 + tilt[i], -60, 6);
            check(Math.abs(d.mix[v.name].db - expected) < 1e-7, [style, b, i, 'trim'].join('/'));
            gains++;
          }
        }
        // Two adjacent titles requiring opposite corrections. The weaker leader
        // must still own kick and bass on both sides of the handoff.
        for (const [i,e] of entries.entries())
          Object.assign(e, { heard: -14, level: i % 2 ? -3.5 : 3.5, tilt: i % 2 ? tilt : tilt.map(v => -v) });
        for (const item of entries.slice(1)) {
          for (let b = item.start; b < item.start + item.span; b += 8) {
            const pair = planSetBar(run, b), front = b - item.start < item.span / 2 ? 1 - item.side : item.side;
            for (const d of pair) for (const m of Object.values(d.mix))
              check(m.db >= -60 && m.db <= 6, style + ' invalid gain ' + m.db);
            const gap = { splice: 10, drop: 17, dubplate: 22, piano: 20, tape: 16, reply: 7, vinyl: 7 }[item.blend];
            if (gap) {
              const a = pair[front].mix, z = pair[1-front].mix;
              check(a.bass.db - z.bass.db >= gap - 1e-6, style + ' sub');
              if (item.blend === 'splice') {
                for (const k of ['kick','snare']) if (a[k]) check(a[k].db - z[k].db >= 16 - 1e-6, style + ' ' + k);
                const e = pair[1-front].agentEntry;
                const before = writeSetPhrase(e, b).mix.hat.db;
                check(Math.abs(z.hat.db - before + 2) < 1e-6, style + ' double hat fade');
              }
            }
            transfers++;
          }
          for (let tick = -64; tick <= 64; tick++) {
            const frame = mixFrame(run, item.start + item.span / 2 + tick / 64);
            const power = frame.low.reduce((v, db) => v + 10 ** (db / 10), 0);
            check(power > 0.9999 && power < 1.0021, item.blend + ' hole in the bass ' + power);
          }
        }
      }
      return { niches: styles.length, gains, transfers };
    });
    assert.deepEqual(errors, []);
    console.log(result);
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
