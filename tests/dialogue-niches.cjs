// node tests/dialogue-niches.cjs [--six] [--reference page.html] [--json report.json]
// One isolated browser. No HTTP, controller, credentials or performance state.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path'),
  fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const args = process.argv.slice(2);
const option = k => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const reference = option('--reference');
const url = pathToFileURL(path.resolve(reference || path.join(__dirname, '../index.html'))).href;
const seeds = [11453, 19372, 27291, 178249, 303409, 473927].slice(0, args.includes('--six') ? 6 : 1);

function review({ style, seed, intent, baseline }) {
  const run = liveLab.create(style, 128, seed, intent),
    [a, b, d] = run.entries;
  const check = (ok, reason) => {
    if (!ok) throw Error(style + ' / ' + seed + ' / ' + reason);
  };
  const t = {
    style,
    seed,
    intent,
    labels: [titleOf(a.recipe), titleOf(b.recipe)],
    ideas: 0,
    rows: 0,
    notes: 0,
    landings: 0,
    analyzed: 0,
    before: 0,
    far: 0,
    exposed: 0,
    mistimed: 0,
    transitions: 0,
    phrases: 0,
    doubles: 0,
    lost: 0,
    punched: 0,
    active: 0,
    tails: 0,
    recall: 0,
    spill: 0,
    edits: 0
  };
  const evidence = [];
  const inChord = (P, c, e, n) => {
    const chord = chordAt(P, c, e.b);
    const pcs = chord ? chord.iv.map(k => chord.root + k) : [0, 2, 4].map(k => P.root + ladder(P.scale, k));
    return pcs.some(k => (k - n) % 12 === 0);
  };
  const attacks = (P, v, c) =>
    cyc(v, P, c).filter(e => (e.velocity ?? 1) > 0 && (v.p.gain?.(c + e.b) ?? 1) > 0);
  const pitch = (P, v, c, e) => midi(e.v, P, v, Math.round(v.p.oct?.(c + e.b) ?? 0));
  const styleRule = harmonicDirector.profiles[style];
  const first = artDirection.portraits[style]?.voice;
  try {
    if (!baseline) {
      check(phraseRelay.supports(style), 'relais absent');
      check(musicalReply.profile(style) !== 'Variation de la phrase', 'profil absent');
    }
    for (const age of [24, 48, 80]) {
      const deck = planSetBar(run, age)[a.side],
        P = deck.P;
      const order = [...P.v].filter(
        v => SY.includes(v.kind) && v.kind !== 'bass' && !v.mute && audible(v.name, P, deck.mix)
      );
      const rank = v => (v.theme ? 0 : v.kind === first ? 1 : FAMILY(v.kind) === 'melodie' ? 2 : 3);
      order.sort((v, w) => rank(v) - rank(w));
      for (const v of order) {
        const on = Array.from({ length: 8 }, (_, i) => age + i).filter(c => attacks(P, v, c).length);
        if (!on.length) continue;
        t.rows++;
        const opts = { style, age, seed: a.recipe.seed, mix: deck.mix };
        const [x] = musicalReply.candidates(P, v, opts);
        if (!x) continue;
        t.ideas++;
        if (v.n.t === 's') t.tails++;
        const map = musicalReply.phraseMap(P, v.name, age, undefined, deck.mix);
        if (on.length >= 2 && map.some(h => !h.motif.length)) t.mistimed++;
        const text = unfold(deck.code)
          .map(g =>
            keyOf(g.text) === v.name ? g.raw.replace(/"[^"]*"/, () => '"' + x.pattern + '"') : g.raw
          )
          .join('\n');
        const trial = compile(text),
          w = trial.v.find(y => y.name === v.name);
        check(w && w.sound === v.sound && trial.bpm === P.bpm, 'timbre ou tempo changé');
        const rows = [],
          endpoints = [];
        for (let c = age; c < age + 8; c++) {
          const before = attacks(P, v, c),
            after = attacks(trial, w, c);
          // A ternary phase and its literal grid can fall either side of a
          // decimal rounding boundary. Compare onsets and lengths directly.
          if (
            before.length === after.length &&
            before.every(
              (e, i) =>
                e.v === after[i].v && Math.abs(e.b - after[i].b) < 1e-9 && Math.abs(e.d - after[i].d) < 1e-9
            )
          )
            continue;
          rows.push(c);
          if (!before.length || !after.length) {
            t.exposed++;
            continue;
          }
          t.edits++;
          const monodic = notes => new Set(notes.map(n => n.b)).size === notes.length;
          if (!monodic(after) || !monodic(before)) continue;
          t.analyzed++;
          const last = after.at(-1);
          const pass = inChord(trial, c, last, pitch(trial, w, c, last));
          if (pass) t.landings++;
          endpoints.push([c, pass]);
          const leap = (e, i) => Math.abs(pitch(trial, w, c, e) - pitch(trial, w, c, after[i - 1]));
          t.notes += after.length;
          t.before += before.length;
          t.far += after.filter((e, i) => i && leap(e, i) > styleRule.reach + 2).length;
        }
        if (rows.length > 2) t.spill++;
        evidence.push({ voice: v.name, age, rows, endpoints, notes: x.notes });
      }
    }
    for (const entry of [b, d]) {
      t.transitions++;
      for (let c = entry.start; c < entry.start + entry.span; c += 8) {
        $('voiceHandoff').checked = false;
        const prior = planSetBar(run, c);
        $('voiceHandoff').checked = true;
        const pair = planSetBar(run, c);
        const r = run.flow.relay;
        if (!baseline) check(r?.bar === c && !r.fallback, 'repli à ' + c);
        if (r?.bar === c) t.punched++;
        t.phrases++;
        const saved = pair.map(q => compile(pretty(q.code, { cols: 66, compact: true })));
        const kicks = (pair, j, fromFile) =>
          pair.map(({ P, mix }, side) => {
            const bar = c + j - P.offset;
            if (fromFile) P = saved[side];
            const kick = P.v.find(v => v.kind === 'kick');
            return !kick || !audible(kick.name, P, mix) || mix[kick.name].db <= -40
              ? []
              : attacks(P, kick, bar).map(e => e.b);
          });
        for (let j = 0; j < 8; j++) {
          const [left, right] = kicks(pair, j, true);
          check(JSON.stringify([left, right]) === JSON.stringify(kicks(pair, j, false)), 'relecture du kick');
          const original = kicks(prior, j, false);
          if (original.flat().length) {
            t.active++;
            if (!left.length && !right.length) t.lost++;
          }
          t.doubles += left.filter(k => right.some(q => Math.abs(k - q) < 0.026)).length;
        }
      }
      const contour = phraseRelay.memoryFor(entry, entry.start + entry.span);
      if (contour?.length) t.recall++;
    }
    return { t, evidence };
  } finally {
    liveLab.dispose(run);
  }
}
(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await b.newPage(),
      errors = [];
    p.on('pageerror', e => errors.push(e.message.slice(0, 180)));
    await p.route(/^https?:/, r => r.abort());
    await p.goto(url);
    const styles = await p.evaluate(() => Object.keys(studies));
    assert.equal(styles.length, 45);
    const results = [];
    for (const [i, seed] of seeds.entries()) {
      const intent = ['story', 'deep', 'peak'][i % 3];
      for (const style of styles)
        results.push(await p.evaluate(review, { style, seed, intent, baseline: !!reference }));
      console.log('OK', seed, intent, styles.length);
    }
    const total = {};
    for (const { t } of results)
      for (const [k, v] of Object.entries(t))
        if (typeof v === 'number' && k !== 'seed') total[k] = (total[k] || 0) + v;
    if (option('--json'))
      fs.writeFileSync(option('--json'), JSON.stringify({ total, results }, null, 2) + '\n');
    console.log(total);
    assert.deepEqual(errors, []);
    if (!reference) {
      assert.equal(total.punched, total.phrases);
      assert.equal(total.lost, 0);
      assert.equal(total.doubles, 0);
      assert.equal(total.mistimed, 0);
      assert.equal(total.exposed, 0);
      assert.equal(total.spill, 0);
    }
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e.stack.slice(0, 420));
  process.exitCode = 1;
});
