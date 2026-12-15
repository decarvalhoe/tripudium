// node tests/voix-peak.cjs [index.html] [--report]
// Evaluate the actual live plan in order. Rendering an isolated bar skips the
// preceding hook and harmony decisions and can hide a broken return.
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
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'))).href);
    const result = await page.evaluate(async () => {
      function check(valid, description) {
        if (!valid) throw Error(description);
      }
      await studioTones.ready;
      const report = {
        titles: 96, solos: 0, percussion: 0, pairsAtBreak: 0, pairsOnReturn: 0,
        identicalReprises: 0, jumps: 0, intervals: 0, singleNote: 0, attacks: 0, phrases: 0
      };
      const voices = new Set(), grids = new Set(), heads = new Set(), styles = new Set();
      function melody(P, age, slot) {
        const v = P.v[slot], out = [];
        for (let i = 0; i < 8; i++) for (const e of cyc(v, P, age + i)) {
          const t = age + i + e.b;
          const n = midi(e.v, P, v, Math.round(v.p.oct?.(t) ?? 0));
          out.push([i * 16 + Math.round(e.b * 16), n, +e.d.toFixed(4)]);
        }
        return out;
      }
      // Count the upper voice once when several notes form one attack.
      const top = line => {
        const notes = new Map();
        for (const [t, n] of line) notes.set(t, Math.max(notes.get(t) ?? 0, n));
        return [...notes].sort(([a], [b]) => a - b);
      };
      const head = line => JSON.stringify(line.filter(([t]) => t < 16).slice(0, 2));
      for (let i = 0; i < report.titles; i++) {
        const seed = 81 + 661 * i;
        const run = liveLab.create('peakTek', 128, seed, 'story');
        const e = run.entries[0], id = peakCraft.identity(e.recipe.seed);
        styles.add(id.persona);
        let pair, source;
        for (let age = 0; age <= 96; age += 8) {
          check(!locateSet(run, age).blending, 'unexpected handoff at ' + age);
          const a = planSetBar(run, age)[e.side], P = a.P;
          check(P.liveInfo && a.trace?.state !== 'bypass', 'bypass ' + seed + '/' + age);
          if (age < 32) continue;
          const calls = melody(P, age, 5), notes = top(calls);
          const label = seed + '/' + age;
          const used = new Set(notes.map(([t]) => t >> 4));
          check(!melody(P, age, 4).some(([t]) => used.has(t >> 4)), 'competing voices ' + label);
          if (age === 32) {
            if (id.sign === 'none') report.percussion++;
            else {
              check(notes.length >= 2, 'missing theme ' + label);
              report.solos++;
              pair = head(notes);
              heads.add(pair);
              grids.add(notes.map(([t]) => t).join(','));
              voices.add(P.v[5].sound || P.v[5].kind);
              source = JSON.stringify(calls);
            }
          }
          if (id.sign === 'none') {
            check(!calls.length, 'solo added over drums ' + label);
            continue;
          }
          if (age === 64 && head(notes) === pair) report.pairsAtBreak++;
          if (age === 80 && head(notes) === pair) report.pairsOnReturn++;
          if (age === 96 && JSON.stringify(calls) === source) report.identicalReprises++;
          if (!notes.length) continue;
          report.phrases++;
          report.attacks += notes.length;
          if (notes.length >= 3 && new Set(notes.map(([, n]) => n)).size === 1) report.singleNote++;
          for (let j = 1; j < notes.length; j++) {
            const [t, n] = notes[j], [prev, key] = notes[j - 1];
            if (t - prev > 16) continue;
            report.intervals++;
            if (Math.abs(n - key) > 7) report.jumps++;
          }
        }
      }
      // Use the same compiler and swing as the performer. Check that a manual
      // bend, a rest and a polyphonic attack all suppress automatic slides.
      if (studioTones.names.ladder) {
        const line = (text, end = '') => {
          const P = compile('bpm 136\nscale f minor\nacid "' + text + '" sound ladder gain .49' + end);
          return cyc(P.v[0], P, 0).filter(e => e.slide).map(e => e.slide);
        };
        const cell = '0 2 ~ 0 ~@12';
        check(line(cell).join(',') === '-3', 'missing or leaking slide');
        check(!line(cell, ' bend 0').length, 'manual bend overridden');
        check(!line('[0,2] 4 ~@14').length, 'glide out of a chord');
      }
      return { ...report, heads: heads.size, grids: grids.size, sounds: voices.size, personas: styles.size };
    });
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
    if (process.argv.includes('--report')) return;
    const { solos, pairsAtBreak, pairsOnReturn, identicalReprises, jumps, intervals } = result;
    assert.equal(result.personas, 8);
    assert.ok(solos >= 65 && result.percussion >= 4 && result.sounds >= 6);
    assert.ok(pairsAtBreak >= .97 * solos && pairsOnReturn >= .97 * solos, 'the riff lost its opening');
    assert.ok(identicalReprises < .05 * solos, 'the return is a pasted loop');
    assert.ok(result.heads >= .7 * solos && result.grids >= .6 * solos, 'too few distinct calls');
    assert.ok(result.singleNote <= 2 && intervals > 5000 && jumps / intervals < .01, 'unphrased melody');
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
