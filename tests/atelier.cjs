// node tests/atelier.cjs [--audio]   •   one browser, one seed grid, no agent API.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    channel: process.env.TRIPUDIUM_CHROME || 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage(),
      errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname, '../index.html')).href);
    const report = await page.evaluate(async (withAudio) => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      const styles = Object.keys(studies),
        results = { styles: styles.length, phrases: 0, transitions: 0, stems: 0, intentions: 0, measured: 0 };
      ok(styles.length === 45 && Object.keys(stageCraft.profiles).length === styles.length - 1, 'unmapped style');
      await studioTones.ready;
      const play = [];
      for (const style of styles) {
        const run = liveLab.create(style, 64, 11453, 'story'),
          [first, second] = run.entries;
        const r = first.recipe,
          designs = new Set(),
          groups = new Set();
        ok(Number.isFinite(EAR_LEVEL[style]), style + ' target');
        for (let i = 0; i < 20; i++) {
          const d = orchestration.design(style, 1003 + i * 7919);
          if (d.id) {
            designs.add(d.ro[4]);
            continue;
          }
          ok(d.portrait && SPACES[d.portrait.space], style + ' room');
          designs.add(d.portrait.figure);
          groups.add(d.cast.join(','));
          // Peak time declares the cymbals it really plays on its seventh strip.
          for (const [lane, k] of ['kick', 'clap', 'hat', 'bass', 'keys', 'lead', d.pk ? 'open' : 'pad', 'rim'].entries())
            ok(
              d.cast[lane] === '-' || studioTones.options(k).includes(d.cast[lane]),
              style + ' cast ' + k + ' ' + d.cast[lane]
            );
        }
        ok(designs.size >= 3 && (style === 'roDub' || groups.size >= 12), style + ' contrast');
        results.intentions += designs.size;
        for (const entry of [first, second]) {
          for (let j = 0; j < 8; j++) {
            const data = writeSetPhrase(entry, entry.start + j * 8);
            ok(data.P.v.length === 8 && Object.keys(data.mix).length === 8, style + ' strips');
            ok(
              data.code.includes('\nspace ') && data.code.includes('\nheat ') && data.code.includes('\ndrift '),
              style + ' acoustic'
            );
            ok(data.code === writeSetPhrase(entry, entry.start + j * 8).code, style + ' seed');
            results.phrases++;
          }
        }
        const pair = [writeSetPhrase(first, second.start), writeSetPhrase(second, second.start)],
          before = pair.map((d) => d.P.v.map((v) => d.mix[v.name].db));
        stageCraft.exchange(pair, second, first, second.start);
        let changed = false;
        for (const [side, data] of pair.entries())
          for (const [i, v] of data.P.v.entries()) {
            const m = data.mix[v.name],
              diff = m.db - before[side][i];
            ok(Number.isFinite(diff) && diff <= 0 && diff >= -5.01, style + ' handoff ' + v.name);
            if (i === 0 || i === 3) ok(diff === 0, style + ' low end');
            if (diff < 0) changed = true;
          }
        if (style !== 'roDub') {
          ok(changed, style + ' transition');
          const tilt = stageCraft.tilt(r, [1, 0, 1e-18, 0.1, 1, 0.4, 0, 0.3]);
          ok(
            tilt.every((n) => Number.isFinite(n) && n >= -2.75 && n <= 1.8) &&
              !tilt[0] &&
              !tilt[1] &&
              !tilt[2] &&
              !tilt[6],
            style + ' mix'
          );
        }
        const timing = planSetBar(run, second.start);
        ok(timing.every(Boolean), style + ' relay');
        for (const d of timing)
          for (const m of Object.values(d.mix)) {
            ok([m.db, m.space, m.hp, m.echo, m.pan].every(Number.isFinite), style + ' invalid mix');
            results.stems++;
          }
        results.transitions++;
        play.push(r);
      }
      if (withAudio)
        for (const r of play) {
          const h = await hearTitle(r);
          ok(
            h.print &&
              Number.isFinite(h.heard) &&
              Math.abs(h.trim) <= 3.5 &&
              h.tilt.length === 8 &&
              h.tilt.every(Number.isFinite),
            r.style + ' audio'
          );
          results.measured++;
        }
      return results;
    }, process.argv.includes('--audio'));
    console.log(report);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
