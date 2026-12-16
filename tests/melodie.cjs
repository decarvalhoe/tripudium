'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const result = await page.evaluate(async () => {
      const check = (ok, text) => { if (!ok) throw Error(text); };
      await studioTones.ready;
      const C = songCraft, report = { hooks: 0, beds: 0, tied: 0, quoted: 0, phrases: 0 };

      // Motifs: few pitches, a stable landing, the same one for the same title.
      for (const style of Object.keys(styles)) {
        const mode = niches[style]?.mode ?? styles[style].mode ?? 'minor';
        for (let seed = 1; seed <= 24; seed++) {
          const r = { style, seed, bpm: styles[style].bpm, root: 'd', mode, energy: 3, variation: 3, length: 64 };
          const kind = C.bearing(r), hook = writeHook(r), tones = new Set(hook.filter(d => d != null).map(d => scalePitch(SC[mode], d)));
          check(hook.join() === writeHook(structuredClone(r)).join(), 'reproducible ' + style);
          check(hook.length === 8 && tones.size >= 2 && tones.size <= C.habits[kind].pitches[1] + 1, 'pitches ' + style + ' ' + hook);
          check(C.judge(hook, { scale: SC[mode], mode, kind }).score > (style === 'roDub' ? -3 : -1.2), 'weak motif ' + style + ' ' + hook);
          report.hooks++;
        }
      }

      // A phrase says its motif again on the same sixteenths. Only its ending may turn.
      for (const style of ['hypnotic', 'acidTek', 'house', 'melodicTek', 'rawTrance']) {
        const r = { style, seed: 8, bpm: styles[style].bpm, root: 'a', mode: 'minor', variation: 3, chords: [0, 5, 2, 6], hook: [0, null, null, 2, 3, null, 2, null] };
        const bars = C.phrase(r), grid = b => bars[b].map(n => n[0]).join();
        check([1, 2, 3, 4, 5, 6, 7].filter(b => grid(b) === grid(0)).length >= 3, 'motif lost ' + style);
        check(bars.at(-1).length && bars.flat().every(([t, d, n]) => t >= 0 && t < 16 && Number.isInteger(d) && n > 0), 'notes ' + style);
        // Silence belongs to the arrangement.
        const holes = C.phrase(r, { bars: [1, 0, 1, 0, 1, 0, 1, 0].map(Boolean) });
        check(holes.every((bar, b) => Boolean(bar.length) === (b % 2 === 0)), 'arrangement ' + style);
      }

      // Beds: eight bars per voice, common notes tied, no voice far from its last note.
      for (const [style, kind, low] of [['hypnotic', 'haze', 50], ['melodicTek', 'satin', 52], ['psychill', 'pad', 50]])
        for (const chords of [[0, 0, 0, 0], [0, 5, 2, 6], [0, 0, 1, 0], [0, 3, 0, 4]]) {
          const r = { style, seed: 12, bpm: 120, root: 'f', mode: niches[style].mode, variation: 3, chords };
          const rows = C.bed(r, kind, low, 3), text = C.spellBed(rows);
          const P = compile('scale f ' + r.mode + '\n' + kind + ' "' + text + '" slow 8');
          const E = Array.from({ length: 8 }, (_, b) => cyc(P.v[0], P, b)).flat();
          check(rows.length === 3 && rows.every(row => row.length === 8), 'bed size');
          check(Math.abs(E.reduce((s, e) => s + e.d, 0) - 24) < 1e-6, 'bed covers its bars');
          for (const row of rows) for (let b = 1; b < 8; b++)
            check(Math.abs(scalePitch(SC[r.mode], row[b]) - scalePitch(SC[r.mode], row[b - 1])) <= 7, 'voice leap ' + style);
          if (E.some(e => e.d >= 4)) report.tied++;
          const cut = compile('scale f ' + r.mode + '\n' + kind + ' "' + C.part(text) + '" slow 8 mask "<x x x x ~ ~ ~ ~>"');
          const left = Array.from({ length: 8 }, (_, b) => cyc(cut.v[0], cut, b).map(e => b + e.b + e.d)).flat();
          check(left.length && left.every(end => end <= 4 + 1e-6), 'a rest can end a bed');
          report.beds++;
        }

      // A fragment or an echo still quotes: two attacks out of three in common.
      const close = (a, b) => { const x = a.split(','), y = b.split(','), n = x.filter(t => y.includes(t)).length; return n / Math.min(x.length, y.length) >= 0.66; };
      // The live set quotes the title: the theme keeps its attacks from one phrase to the next.
      for (const style of ['hypnotic', 'minimalTek', 'melodicTek', 'parisCut', 'forestPsy']) {
        const run = liveLab.create(style, 128, 5327, 'story'), e = run.entries[0], seen = [];
        showRun = run;
        for (const bar of [40, 48, 88, 96]) {
          const d = artDirection.direct(run, e, bar, writeSetPhrase(e, bar, true), 'story');
          const v = d.P.v.find(v => v.kind === artDirection.portraits[style].voice);
          seen.push(Array.from({ length: 8 }, (_, b) => cyc(v, d.P, bar + b).map(x => Math.round(x.b * 16)).join()).filter(Boolean));
        }
        const heard = seen.filter(a => a.length);
        for (const bars of heard.slice(1)) { report.phrases++; if (bars.some(b => heard[0].some(a => close(a, b)))) report.quoted++; }
        showRun = null;
      }

      // Agents: a scale or a scatter is brought back to a motif, a good one is left alone.
      const good = { style: 'melodicTek', mode: 'minor', hook: [4, null, null, 5, 4, null, 2, null] };
      check(C.polish(good).hook.join() === good.hook.join(), 'good proposal kept');
      for (const hook of [[0, 1, 2, 3, 4, 5, 6, 7], [0, 12, -3, 9, 1, null, 6, -4], [3, 3, 3, 3, 3, 3, 3, 3]]) {
        const bad = { style: 'melodicTek', mode: 'minor', hook }, opts = { scale: SC.minor, mode: 'minor', kind: 'song' };
        const fixed = C.polish(bad).hook;
        check(fixed.length === 8 && fixed.filter(d => d != null).length >= 2, 'repaired shape');
        check(C.judge(fixed, opts).score > C.judge(hook, opts).score + 2 && C.judge(fixed, opts).score > -0.5, 'repaired ' + fixed);
      }
      check(agentPrompt().includes('degrés conjoints') && agentSetPrompt().includes('degrés conjoints') && agentPrompt().length < 18000, 'agent rules');

      // Held notes: a written length is a heard length, from a pad to a piano asked to hold.
      const level = async line => {
        const P = compile('bpm 120\nscale a minor\nduck 0\n' + line), x = new OfflineAudioContext(2, 22050 * 10, 22050), u = mk(x, 341);
        u.vol.gain.value = 0.7;
        setGains(P, {}, 0, true, u);
        hit(u, P, P.v[0], cyc(P.v[0], P, 0)[0], 0.05, 2, 0, bus(P.v[0], u));
        const out = await x.startRendering(), d = out.getChannelData(0), q = out.getChannelData(1);
        return t => { let z = 1e-12; for (let i = Math.floor(t * 22050), n = i + 6000; i < n; i++) z += d[i] ** 2 + q[i] ** 2; return 10 * Math.log10(z / 12000); };
      };
      for (const line of ['pad "0" slow 4 sound silk', 'haze "0" slow 4', 'lead "0" slow 4', 'bass "0" slow 4 sound pure', 'pad "0" slow 4 sound piano hold .8', 'pluck "0" slow 4 hold 1']) {
        const at = await level(line);
        check(at(7) > -45 && at(2) - at(7) < 9 && at(9.6) < at(7) - 12, 'not held ' + line + ' ' + [at(2), at(7), at(9.6)].map(v => v.toFixed(1)));
      }
      for (const line of ['pluck "0" slow 4', 'pad "0" slow 4 sound silk hold 0', 'lead "0" slow 4 decay .3']) check((await level(line))(6) < -80, 'should decay ' + line);
      // A held note follows the score while it sounds, and moves by itself unless told not to.
      const spread = at => { const l = Array.from({ length: 11 }, (_, i) => at(2 + i * 0.5)); return Math.max(...l) - Math.min(...l); };
      const fade = await level('pad "0" slow 4 sound silk alive 0 gain "<.8 .8 .2 .2>"');
      check(fade(2.5) - fade(6) > 8, 'held gain follows the score ' + (fade(2.5) - fade(6)));
      const still = spread(await level('pad "0" slow 4 sound silk alive 0')), moving = spread(await level('pad "0" slow 4 sound silk alive 1'));
      check(moving > still + 1, 'alive moves the note ' + still + ' ' + moving);

      // In the score, a bed bends under the kick and never blinks for one bar.
      for (const style of ['vienna', 'berlinArc', 'croydon']) {
        const run = liveLab.create(style, 128, 5327, 'story');
        for (const bar of [16, 40, 56]) for (const line of writeSetPhrase(run.entries[0], bar, true).code.split('\n').filter(songCraft.isBed)) {
          check(/ dip /.test(line), 'bed under the kick ' + line);
          check(!/[\d] ~ [-\d]/.test(line), 'blinking bed ' + line);
          report.settled = (report.settled ?? 0) + 1;
        }
      }
      return report;
    });
    assert.ok(result.tied >= result.beds / 2, 'common notes are tied');
    assert.ok(result.quoted >= result.phrases * 0.8, 'titles keep their theme ' + JSON.stringify(result));
    assert.ok(result.settled > 3, 'beds in the scores');
    assert.deepEqual(errors, []);
    console.log('mélodie', result);
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exit(1); });
