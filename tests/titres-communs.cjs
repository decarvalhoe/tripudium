// node tests/titres-communs.cjs [--reference old-index.html]
'use strict';
const assert = require('node:assert/strict'),
  path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  const errors = [];
  try {
    async function boot(file) {
      const p = await b.newPage();
      p.on('pageerror', e => errors.push(e.message.slice(0, 150)));
      await p.route(/^https?:/, r => r.abort());
      await p.goto(pathToFileURL(file).href + '?live=ldnSoul');
      return p;
    }
    const rows = p =>
      p.evaluate(() => {
        const out = {};
        for (const style of Object.keys(studies)) {
          const study = studies[style];
          const plans = ['wave', 'rise', 'peak'].map((arc, i) => study.plan(8, 64117 + 7919 * i, arc));
          const run = liveLab.create(style, 128, 64117, 'story');
          const entries = run.entries.map(e => [e.recipe, e.blend, e.start, e.span, e.side]);
          const codes = run.entries.map(e => writeSetPhrase(e, e.start + 32).code);
          out[style] = { plans, entries, codes };
        }
        return out;
      });
    const p = await boot(path.resolve(__dirname, '../index.html'));
    const after = await rows(p);
    assert.equal(Object.keys(after).length, 45);
    if (process.argv.includes('--reference')) {
      const ref = await boot(path.resolve(process.argv[process.argv.indexOf('--reference') + 1]));
      const before = await rows(ref);
      assert.deepEqual(Object.keys(after), Object.keys(before));
      for (const [style, data] of Object.entries(after)) {
        for (const k of Object.keys(data)) assert.deepEqual(data[k], before[style][k], style + ' · ' + k);
      }
      console.log('Référence identique · 1 080 titres planifiés, 180 recettes continues et 180 partitions.');
      await ref.close();
    }
    const result = await p.evaluate(() => {
      const ask = (op, args = {}) => TripudiumLive.request({ op, ...args });
      const capabilities = ask('capabilities.list');
      const baseline = JSON.stringify(ask('session.snapshot'));
      const bad = [],
        styles = Object.keys(studies);
      let count = 0,
        phrases = 0;
      for (const style of styles) {
        for (const [i, length] of [64, 128, 256].entries()) {
          const planSeed = 64117 + i * 7919,
            slot = i * 3 + 1,
            arc = ['wave', 'rise', 'peak'][i],
            phrase = length / 16;
          const args = { style, planSeed, slot, arc, phrase, length };
          const made = ask('title.compose', args);
          if (!made.ok) {
            bad.push([style, made.error]);
            continue;
          }
          const track = studies[style].plan(8, planSeed, arc)[slot - 1];
          const recipe = setRecipe({ bpm: studies[style].bpm, length }, track);
          const expected = writeSetPhrase({ recipe, start: 0, heard: null }, (phrase - 1) * 8).code;
          const second = ask('title.compose', { recipe: made.recipe, phrase });
          const next = ask('title.compose', { recipe: made.recipe, phrase: phrase + 1 });
          const compiled = ask('score.compile', { code: made.code, bars: 1, events: false });
          if (
            !compiled.ok ||
            made.code !== expected ||
            made.code !== second.code ||
            !next.ok ||
            next.code === made.code ||
            made.blend !== track.blend ||
            made.recipe.seed !== track.seed ||
            made.phrases !== length / 8
          )
            bad.push([
              style,
              slot,
              compiled.error,
              second.error,
              next.error,
              made.code === expected,
              next.code === made.code
            ]);
          for (let n = 1; n <= made.phrases; n++) {
            const part = ask('title.compose', { recipe: made.recipe, phrase: n });
            if (!part.ok) bad.push([style, length, n, part.error]);
            else phrases++;
          }
          count++;
        }
      }
      const def = { style: 'ldnSoul', planSeed: 412 };
      const base = ask('title.compose', def);
      const rejected = [
        { style: '__proto__' },
        { planSeed: 0 },
        { slot: 9 },
        { length: 15 },
        { phrase: 0 },
        { phrase: 17 },
        { arc: 'fake' },
        { bpm: 0 }
      ].map(v => ask('title.compose', { ...def, ...v }).ok);
      rejected.push(ask('title.compose', { recipe: { ...base.recipe, hook: [0] } }).ok);
      rejected.push(ask('title.compose', { ...def, recipe: base.recipe }).ok);
      const changed = ask('title.compose', { recipe: { ...base.recipe, bpm: 140 } });
      return {
        count,
        phrases,
        bad,
        rejected,
        after: baseline === JSON.stringify(ask('session.snapshot')),
        bpm: changed.recipe?.bpm,
        op: capabilities.composition?.styles.length,
        playing
      };
    });
    assert.deepEqual(result.bad, []);
    assert.equal(result.op, 53); // 45 niches plus 8 styles généraux
    assert.equal(result.count, 135);
    assert.equal(result.phrases, 2520);
    assert.equal(result.bpm, 140);
    assert.ok(result.after && !result.playing && !result.rejected.some(Boolean));
    assert.deepEqual(errors, []);
    console.log(
      'OK · 2 520 phrases · 45 niches × 3 durées, reprise par recette, phrase suivante, compilation et platines intactes.'
    );
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e.stack.slice(0, 720));
  process.exitCode = 1;
});
