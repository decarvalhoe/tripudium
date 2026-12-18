'use strict';
// No real account, device or provider. Actual clock and two decks in isolated Chrome.
const assert = require('node:assert/strict'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1340, height: 830 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(16000);
    await p.route(/^https?:/, (r) => r.abort());
    await p.goto(
      pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=acidTek&set=128.peak.141425'
    );
    const report = await p.evaluate(() => {
      const score =
        'bpm 130\nscale a minor\nchords "<0 3 4 0>"\nkick "x*4"\nhat "~ x ~ x ~ x ~ x"\nbass "~ 0 ~ 0 ~ 0 ~ 0"\nstab "<[[0,2,4]@12 ~@4] [~@4 2@5 ~@7] [~] [~]>"\nlead "0 ~ 2 ~ 3 ~ 2 ~"';
      const P = compile(score);
      const ideas = (name, opts = {}) =>
        musicalReply.candidates(
          P,
          P.v.find((x) => x.name === name),
          { style: 'peakTek', age: 0, seed: 319, ...opts }
        );
      const blank = Array(16).fill('~'),
        dense = Array(16).fill('x'),
        pitches = Array.from({ length: 16 }, (_, i) => (i % 2 ? '-7' : '14'));
      const candidates = ideas('stab');
      const compact = compile(
        'bpm 142\nscale g minor\nacid "<[7 14 9 ~@6 14 9 ~@5]!7 [7 14 9 ~@6 14 16 ~@5]>" mask "<x ~ x!6>"'
      );
      const acid = musicalReply.candidates(compact, compact.v[0], {
        age: 48,
        style: 'acidTek',
        input: [pitches, blank]
      });
      const wrapped = compile(
        'bpm 132\nscale a minor\nstab "<[[2,4]@3 ~] [~@5 2@7 ~@4]\n  | [[2,4]@3 ~] [~@5 2@7 ~@4]>" gain .5'
      );
      const multiline = musicalReply.candidates(wrapped, wrapped.v[0], {
        style: 'peakTek',
        age: 8,
        input: [blank, pitches]
      });
      const gaps = compile('bpm 124\nscale f dorian\nkick "x*4"\nbass "~ 0 ~ ~ ~ 0 ~ ~"');
      const occasional = blank.slice();
      occasional[0] = '0';
      const quiet = musicalReply.candidates(gaps, gaps.v[1], {
        style: 'roDub',
        age: 16,
        input: [blank, occasional]
      });
      const hats = ideas('hat', { input: [dense, blank] });
      const triple = compile('kick "x*4"\nlead "0 2 4"');
      const read = (name, pattern, c) => ask(parsePat(pattern, 0), c, P.v.find((x) => x.name === name).seed);
      const notes = ideas('lead', { input: [pitches, pitches] });
      const test = compile('bpm 128\nscale c minor\nlead "0"');
      return {
        compact: acid.length && acid.every((t) => ask(parsePat(t.pattern, 0), 55, 0).at(-1).v === '16'),
        multiline: multiline.length,
        quiet: quiet.length,
        catalogue: TripudiumLive.request({ op: 'language.schema' }).catalogue,
        different: new Set(
          ['peakTek', 'hypnotic', 'roDub', 'acidTek'].map((style) => ideas('lead', { style })[0]?.pattern)
        ).size,
        chord:
          candidates.length > 0 &&
          candidates.every(({ pattern }) => {
            const e = read('stab', pattern, 0).filter((x) => x.b === 0);
            return (
              e.map((x) => x.v).join(',') === '0,2,4' &&
              e.every((x) => x.d === 0.75) &&
              ![2, 3].some((c) => read('stab', pattern, c).length)
            );
          }),
        rests: ideas('lead', { input: [blank, blank] }).length,
        triplets: musicalReply.candidates(triple, triple.v[1]).length,
        melody:
          notes.length > 0 &&
          notes.every(({ pattern }) =>
            [0, 1].every((c) => {
              const events = read('lead', pattern, c);
              return (
                events[0].v === '0' &&
                events[1].v === '2' &&
                events.every(
                  (x, i) => !i || Math.abs(ladder(P.scale, +x.v) - ladder(P.scale, +events[i - 1].v)) <= 12
                )
              );
            })
          ),
        hats:
          hats.length > 1 &&
          hats.every((x) => x.adjusted && x.notes <= x.before + 2 && read('hat', x.pattern, 1).length > 0),
        repeatable: JSON.stringify(ideas('hat', { input: [dense, blank] })) === JSON.stringify(hats),
        map: musicalReply.phraseMap(P, 'hat', 0),
        tension: musicalReply.audit(test, compile('bpm 128\nscale c minor\nlead "0"\nlead2 "c#4"'), ['lead2']),
        symmetry: musicalReply.audit(P, P, ['lead', 'bass']),
        low: musicalReply.audit(P, compile('bpm 130\nkick "x*4"\nbass "0*4"'), ['bass'])
      };
    });
    const { catalogue, ...checks } = report;
    assert.equal(new Set(catalogue.map((x) => x.id)).size, 53);
    assert.equal(catalogue.filter((x) => x.scope === 'niche').length, 45);
    const niches = catalogue.filter(x => x.scope === 'niche');
    assert.ok(niches.every(x => x.reply && x.reply !== 'Variation de la phrase'));
    assert.equal(new Set(niches.map(x => x.reply)).size, 45);
    assert.ok(catalogue.filter(x => x.scope === 'general').every(x => x.reply === 'Variation de la phrase'));
    console.log(JSON.stringify(checks));
    assert.ok(
      report.compact &&
        report.chord &&
        report.hats &&
        report.repeatable &&
        report.melody &&
        report.multiline > 0 &&
        report.quiet > 0
    );
    assert.ok(report.different >= 3);
    assert.equal(report.rests + report.triplets, 0);
    assert.deepEqual(report.map[0].kick, [0, 4, 8, 12]);
    assert.equal(report.map.length, 2);
    assert.ok(report.tension.length && report.low.length && !report.symmetry.length);
    await p.click('#auto');
    await p.waitForFunction(() => playing && live.origin && deckB.origin);
    await p.click('#lcAgent');
    await p.click('#writeDesk > summary');
    await p.selectOption('#writeMode0', 'suggest');
    await p.selectOption('#writeTarget0', 'hat');
    const read = () => p.evaluate(() => TripudiumLive.request({ op: 'score.read', deck: 'A' }));
    const liveBefore = await read();
    await p.click('#writeSample0');
    const first = await p.textContent('#writeDiff0');
    assert.match((await read()).pending.music, /attaques/);
    await p.click('#writeDecline0');
    assert.equal(await p.evaluate(() => duo.refusals('acidTek').count), 0);
    await p.click('#writeSample0');
    assert.notEqual(await p.textContent('#writeDiff0'), first);
    await p.click('#writeReject0');
    await p.waitForSelector('#duoMemory[open]');
    const raw = await p.textContent('#memCode');
    assert.match(raw, /^hat /);
    await p.selectOption('#memWhy', 'repeat');
    await p.fill('#memNote', 'TEST-PRIVE');
    await p.click('#memSave');
    const track = await read();
    assert.equal(track.code, liveBefore.code);
    assert.equal(track.pending, null);
    assert.equal(track.last.status, 'declined');
    const veto = () => p.evaluate((raw) => duo.writingConflict(0, 'hat', { raw }), raw);
    assert.equal(await veto(), 'refused');
    assert.equal(
      await p.evaluate((raw) => duo.writingConflict(0, 'hat', { raw: raw + ' room .3' }), raw),
      'refused'
    );
    assert.equal(await p.evaluate(() => duo.refusals('hypnotic').count), 0);
    await p.click('#writeSample0');
    assert.ok((await read()).pending.music);
    assert.ok(!(await p.textContent('#writeDiff0')).includes(raw));
    await p.click('#writeDecline0');
    await p.evaluate(() => duo.book(null, 'refused'));
    await p.click('#memForget');
    assert.equal(await veto(), undefined);
    assert.deepEqual(errors, []);
    console.log(
      'OK · accords, respiration, contours, 45 profils, avis du DJ, refus distinct de la coupure, oubli et portée par niche'
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
