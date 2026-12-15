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
      const H = harmonicDirector;
      const styles = Object.keys(studies);
      check(styles.length >= 45 && styles.length === Object.keys(H.profiles).length, 'niches');
      const cues = new Set(), changes = new Set();
      let count = 0, peakBars = 0, quoted = 0, improved = 0, motions = 0, before = 0, after = 0;
      for (const style of styles) {
        const profile = H.profiles[style];
        check(profile && profile.land.length >= 2 && profile.reach > 0, style);
        cues.add(profile.cue);
        for (const seed of [317, 10007, 95531]) {
          const run = liveLab.create(style, 64, seed, 'story');
          const e = run.entries[0], r = e.recipe, original = JSON.stringify(r);
          check(H.guide(r).length <= 220 && H.guide(r).includes(profile.cue), 'agent brief ' + style);
          const input = writeSetPhrase(e, 16);
          check(artDirection.direct(run, e, 16, input, 'source') === input, 'original ' + style);
          check(artDirection.direct(run, e, 16, input, 'story', true).code === input.code, 'handoff ' + style);
          if (niches[style] && style !== 'peakTek') {
            const harm = niches[style].harm, scale = SC[r.mode], reg = REGISTER[harm.name] + pc(r.root);
            const prev = r.chords.map(root => harm.tones.map(t => register(scale, root, harm.low - reg) + t));
            const next = H.voicings(r, harm);
            check(next.length === 4 && next.every(a => a.length === harm.tones.length &&
              a.every((d, j) => Number.isInteger(d) && (!j || a[j-1] < d))), 'voicing ' + style);
            const work = rows => rows.reduce((total, row, j) => total + row.reduce((sum, d, i) =>
              sum + Math.abs(scalePitch(scale, d) - scalePitch(scale, rows[(j+1)%4][i])), 0), 0);
            before += work(prev);
            after += work(next);
            if (work(next) < work(prev)) improved++;
            motions++;
          }
          for (let age = 0; age < 56; age += 8) {
            if (locateSet(run, age).blending) break;
            const d = planSetBar(run, age)[e.side], t = d.P.liveInfo, h = t?.harmony;
            check(h && Number.isFinite(h.cost) && d.trace?.state !== 'bypass', 'analysis ' + style + '/' + age);
            check(t.sum === artDirection.scan(compile(d.code), age).sum, 'editor and playback ' + style);
            check(!('lines' in t) && !('lines' in h), 'bounded history');
            if (h.count) changes.add(style);
            count++;
          }
          check(original === JSON.stringify(r), 'recipe mutated ' + style);
        }
      }
      check(cues.size === styles.length && changes.size === styles.length, 'missing profile or melody');
      check(after < before && improved > motions / 2, 'voice leading');
      // Exercise real autopilot decisions, not just the Peak Time source writer.
      for (let i = 0; i < 54; i++) {
        const run = liveLab.create('peakTek', 128, 81 + 661 * i, 'story');
        const entry = run.entries[0], r = entry.recipe;
        check(r.chords.every(d => H.acceptable(r, d)), 'peak chart');
        for (let age = 0; age < 120; age += 8) {
          if (locateSet(run, age).blending) break;
          if (age === 32) run.flow.directive = { kind: 'chords', at: age };
          const { P, trace } = planSetBar(run, age)[entry.side];
          const t = P.liveInfo, chords = t.harmony.chords;
          if (t.carry?.chords) check(t.carry.chords.join() === chords.join(), 'candidate chart');
          if (trace?.motif.length) quoted++;
          for (let b = 0; b < 8; b++) {
            const parts = P.v.slice(4, 6).map(v => cyc(v, P, age + b));
            check(!parts[0].length || !parts[1].length, 'peak overlap ' + i + '/' + (age+b));
            for (const [slot, events] of parts.entries()) for (const x of events) {
              const v = P.v[slot + 4];
              const n = midi(x.v, P, v, Math.round(v.p.oct?.(age+b+x.b) ?? 0));
              const chord = chords[b >> 1];
              check(n >= 43 && n <= 76 && [0, 2, 4].some(d =>
                (n - P.root - scalePitch(P.scale, chord+d)) % 12 === 0), 'peak triad ' + i + '/' + (age+b));
            }
            peakBars++;
          }
        }
      }
      check(quoted > 10, 'missing recurring signature');
      // An unresolved semitone costs more than a neighbour returning to the root.
      const P = { v: ['kick', 'snare', 'hat', 'bass', 'stab', 'lead'].map(name => ({ name, kind: name })) };
      const note = (n, t = 0, end = .25) => ({ n, t, end });
      const bill = lead => H.listen(P, { lead, bass: [note(36, 0, 1)] }, 'goaTrance', [0, 0, 0, 0]);
      const turn = bill([note(61, 0, .0625), note(60, .0625)]), clash = bill([note(61)]);
      check(turn.resolved === 1 && turn.cost < clash.cost, 'modal resolution');
      check(H.rank('goaTrance', turn, { last: 79 }) > H.rank('goaTrance', turn, { last: 60 }), 'phrase seam');
      return { profiles: cues.size, count, peakBars, quoted, improved, motions, before, after };
    });
    assert.deepEqual(errors, []);
    console.log(result);
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
