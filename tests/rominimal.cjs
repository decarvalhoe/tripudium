// node tests/rominimal.cjs [URL] · isolated Chrome, muted output, no bridge, no network.
// București writes each title from an intention. Check the language added for it (room, bed of
// texture, warmth, drift, per-strip sidechain), the intention itself, the score it produces
// and the memory that keeps two neighbouring titles apart.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const url = new URL(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const p = await browser.newPage({ viewport: { width: 1366, height: 800 } });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(40000);
    await p.goto(url.href);
    assert.equal(await p.evaluate(() => studioTones.ready), true);

    const language = await p.evaluate(() => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      // Like every other strip setting, an out-of-range dip or crush is brought back into range.
      ok(compile('kick "x" dip 2 crush 4').v[0].p.dip(0) === 1, 'range');
      for (const bad of ['space lune', 'grain sable', 'grain vinyle 2', 'heat 3', 'drift -1', 'space', 'bass "0" sound tick', 'rim "x" sound bleep'])
        ok(
          (() => {
            try {
              compile(bad);
            } catch {
              return true;
            }
          })(),
          'accepted: ' + bad
        );
      const P = compile(
        'bpm 124\nspace bois\ngrain vinyle .4\nheat .3\ndrift .2\nkick "x*4" sound soft\nbass "~ 0 ~ 0" sound pure dip .6 bend "[0!3 2 0!12]"\nrim "x(3,8)" sound tok vary .8 sway 6 crush .3'
      );
      ok(P.space === 'bois' && P.grain.name === 'vinyle' && P.grain.level === 0.4 && P.heat === 0.3 && P.drift === 0.2, 'globals');
      ok(P.v[0].sound === 'soft' && P.v[1].p.dip(0) === 0.6 && P.v[2].p.sway(0) === 6, 'voice settings');
      // The formatter keeps the new lines with the other global settings, above the voices.
      const text = pretty('kick "x*4"\nspace bois\nheat .3');
      ok(text.indexOf('space') < text.indexOf('kick') && text.indexOf('heat') < text.indexOf('kick'), 'layout');
      // A shared sway never moves an onset before its bar or past its end.
      const late = compile('bpm 124\nswing .4\nhat "x*16" sway 24 pocket 1.5');
      for (let c = 0; c < 12; c++) ok(cyc(late.v[0], late, c).every(e => e.b >= 0 && e.b < 1), 'sway range');
      return Object.keys(SPACES).length + Object.keys(GRAINS).length;
    });
    assert.equal(language, 11);

    const audio = await p.evaluate(async () => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      const rate = 48000;
      const render = async (code, seconds, bars = 1) => {
        const x = new OfflineAudioContext(2, rate * seconds, rate),
          u = mk(x, 77),
          P = compile(code);
        u.vol.gain.value = 0;
        u.lpf.connect(x.destination);
        syncEcho(u, P.bpm, 0);
        setGains(P, {}, 0, true, u);
        const bar = 240 / P.bpm;
        for (let c = 0; c < bars; c++) for (const v of P.v) for (const e of cyc(v, P, c)) hit(u, P, v, e, 0.02 + (c + e.b) * bar, bar, c + e.b, bus(v, u));
        const b = await x.startRendering();
        return [b.getChannelData(0), b.getChannelData(1)];
      };
      const rms = (a, from, to) => {
        let s = 0;
        for (let i = Math.round(from * rate); i < Math.round(to * rate); i++) s += a[i] * a[i];
        return Math.sqrt(s / Math.max(1, Math.round((to - from) * rate)));
      };
      // Rooms: same send, same order of steady energy, very different lengths.
      const tails = {};
      for (const name of Object.keys(SPACES)) {
        const [l] = await render('bpm 120\nspace ' + name + '\nrim "x ~ ~ ~" gain 1 room 1 delay 0', 4);
        ok(l.every(Number.isFinite), 'finite ' + name);
        // Just after the dry hit, where even the shortest room still answers, then far into the tail.
        tails[name] = [rms(l, 0.08, 0.25), rms(l, 1.2, 1.6)];
        ok(tails[name][0] > 0.0001, 'room silent: ' + name + ' ' + tails[name][0]);
      }
      ok(tails.studio[1] < tails.cave[1] * 0.05 && tails.bois[1] < tails.plaque[1] * 0.3, 'room lengths ' + JSON.stringify(tails));
      // The bed of texture plays under a programme and stops with a programme that has none.
      const [bed] = await render('bpm 120\ngrain pluie 1\nrim "x ~ ~ ~" gain .01', 3);
      const [dry] = await render('bpm 120\nrim "x ~ ~ ~" gain .01', 3);
      ok(rms(bed, 1.5, 2.5) > 0.0008 && rms(dry, 1.5, 2.5) < 0.00005, 'bed');
      // dip hollows the bass alone; the hat on the same bus keeps its level.
      // Both renders hold the same kick, so their difference is what the bass lost.
      const low = 'bpm 120\nduck 0\nkick "x ~ ~ ~" sound soft\nbass "0" sound pure gain 1 decay 1.5 gate 1 ';
      const [held] = await render(low, 2.4);
      const [dipped] = await render(low + 'dip .8', 2.4);
      const [alone] = await render('bpm 120\nbass "0" sound pure gain 1 decay 1.5 gate 1', 2.4);
      const lost = held.map((v, i) => v - dipped[i]);
      ok(rms(lost, 0.03, 0.07) > rms(alone, 0.03, 0.07) * 0.5 && rms(lost, 0.6, 0.9) < rms(alone, 0.6, 0.9) * 0.1, 'dip ' + rms(lost, 0.03, 0.07) + ' ' + rms(alone, 0.03, 0.07));
      // heat adds harmonics on the drum bus without changing an untouched programme.
      const [cold] = await render('bpm 120\nkick "x ~ ~ ~" sound deep gain 1', 1.5);
      const [same] = await render('bpm 120\nheat 0\nkick "x ~ ~ ~" sound deep gain 1', 1.5);
      const [hot] = await render('bpm 120\nheat .8\nkick "x ~ ~ ~" sound deep gain 1', 1.5);
      let diff = 0,
        changed = 0;
      for (let i = 0; i < cold.length; i++) {
        diff = Math.max(diff, Math.abs(cold[i] - same[i]));
        changed = Math.max(changed, Math.abs(cold[i] - hot[i]));
      }
      // Two renders of different texts already differ by about -80 dB in this engine.
      ok(diff < 0.001 && changed > 0.01, 'heat ' + diff + ' ' + changed);
      // A struck sound without noise is the same twice without vary, never with it.
      const [fixed] = await render('bpm 120\nrim "x ~ x ~" sound pop gain 1 pan 0 vary 0', 2.4);
      const [loose] = await render('bpm 120\nrim "x ~ x ~" sound pop gain 1 pan 0 vary 1', 2.4);
      const delta = a => {
        let d = 0;
        for (let i = 0; i < 9600; i++) d = Math.max(d, Math.abs(a[Math.round(0.02 * rate) + i] - a[Math.round(1.02 * rate) + i]));
        return d;
      };
      ok(delta(fixed) < 0.02 && delta(loose) > 0.05, 'vary ' + delta(fixed) + ' ' + delta(loose));
      return true;
    });
    assert.equal(audio, true);

    const score = await p.evaluate(() => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      const personas = new Set(),
        signs = new Set(),
        events = new Set();
      for (let seed = 1; seed < 400; seed++) {
        const a = roCraft.identity(seed);
        ok(a === roCraft.identity(seed) && roCraft.distance(a, a) === 0, 'stable');
        ok(Math.abs(roCraft.distance(a, roCraft.identity(seed + 1)) - roCraft.distance(roCraft.identity(seed + 1), a)) < 1e-9, 'symmetric');
        ok(a.cast.every((s, i) => s === '-' || studioTones.options(['kick', 'clap', 'hat', 'bass', 'dub', 'wood', 'haze', 'rim'][i]).includes(s)), 'cast ' + a.cast);
        ok(typeof roCraft.describe(seed) === 'string' && roCraft.describe(seed).includes(a.label), 'describe');
        personas.add(a.persona);
        signs.add(a.sign);
        events.add(a.event);
      }
      ok(personas.size === 8 && signs.size === 7 && events.size === 7, 'range of intentions');
      let titles = 0;
      for (const length of [64, 128, 256]) {
        for (let k = 0; k < 6; k++) {
          const run = liveLab.create('roDub', length, 4000 + k * 104729 + length, ['story', 'deep', 'peak'][k % 3]);
          for (const e of run.entries) {
            const r = e.recipe,
              id = roCraft.identity(r.seed);
            let cast = null,
              room = null,
              kickless = 0;
            ok(r.mode === id.mode && r.swing === id.swing, 'scale and swing of the intention');
            for (let i = 0; i < length / 8; i++) {
              const P = compile(phraseCode(r, i));
              ok(P.v.length === 8 && P.bpm === 124, 'eight strips');
              const names = P.v.map(v => v.sound || v.kind).join();
              ok((cast ??= names) === names && (room ??= P.space) === P.space, 'one ensemble and one room per title');
              for (let b = 0; b < 8; b++) {
                const hits = P.v.map(v => cyc(v, P, b));
                ok(hits.flat().length, 'empty bar');
                // The kick stays on the beat, apart from a quiet ghost. A whole phrase never loses it.
                ok(hits[0].every(h => Math.round(h.b * 16) % 4 === 0 || h.v === 'o'), 'kick off the beat');
                if (!hits[0].length) kickless++;
                // The bass keeps one octave: 41 to 78 Hz.
                for (const h of hits[3]) {
                  const note = midi(h.v, P, P.v[3], 0);
                  ok(note >= 28 && note <= 39, 'bass register ' + note);
                }
              }
            }
            ok(kickless <= 4, 'kick missing in ' + kickless + ' bars');
            titles++;
          }
        }
      }
      return titles;
    });
    assert.equal(score, 72);

    const balance = await p.evaluate(async () => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      // Gains follow the score of the title: the kick is the reference, every other strip moves
      // within its limits, and the same title always gets the same trims.
      const run = liveLab.create('roDub', 128, 5150, 'deep'),
        levels = [];
      for (const e of run.entries) {
        const trim = roBalance(e.recipe);
        ok(trim.length === 8 && trim[0] === 0 && trim.every(v => Number.isFinite(v) && v >= -7 && v <= 10), 'trims ' + trim);
        ok(roBalance(structuredClone(e.recipe)) === trim, 'one balance per title');
        // The agent hears four bars of the title off line and brings it to the common level.
        await e.check;
        ok(Number.isFinite(e.heard) && e.heard > -30 && e.heard < -8 && Math.abs(e.level) <= 3.5, 'soundcheck ' + e.heard + ' ' + e.level);
        ok(writeSetPhrase(e, e.start + 24).mix.kick.db === e.level, 'trim on the strips');
        levels.push(e.heard + e.level);
      }
      return Math.max(...levels) - Math.min(...levels);
    });
    assert.ok(balance < 2.5, 'titles within 2.5 LU of each other after the soundcheck: ' + balance);

    const memory = await p.evaluate(() => {
      // Forty titles in a row: neighbours never share a persona, a signature played by the same
      // instrument, or a bass gesture, and stay at a distance two ears can tell apart.
      const run = liveLab.create('roDub', 128, 90210, 'story'),
        ids = [];
      for (let c = 0; ids.length < 40 && c < 6000; c += 8) {
        planSetBar(run, c);
        const { item } = locateSet(run, c);
        const id = roCraft.identity(item.recipe.seed);
        if (ids.at(-1) !== id) ids.push(id);
      }
      let near = 0,
        min = Infinity,
        sum = 0;
      for (let i = 1; i < ids.length; i++) {
        const d = roCraft.distance(ids[i], ids[i - 1]);
        min = Math.min(min, d);
        sum += d;
        if (ids[i].persona === ids[i - 1].persona || (ids[i].sign === ids[i - 1].sign && ids[i].lead === ids[i - 1].lead)) near++;
      }
      return { titles: ids.length, near, min, mean: sum / (ids.length - 1), personas: new Set(ids.map(i => i.persona)).size };
    });
    console.log(memory);
    assert.equal(memory.titles, 40);
    assert.ok(memory.near === 0 && memory.min >= 7 && memory.personas === 8, JSON.stringify(memory));

    const ear = await p.evaluate(async () => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      // What the agent hears of a title: its level, a fingerprint, and each strip on its own.
      const run = liveLab.create('roDub', 64, 31337, 'story'),
        first = run.entries.map(e => e.recipe.seed),
        h = await hearTitle(run.entries[0].recipe);
      ok(h.print.mfcc.length === 13 && h.print.chroma.length === 12 && h.print.grid.length === 48 && h.print.bands.length === 7, 'fingerprint');
      ok(Object.values(h.print).flat().every(Number.isFinite), 'finite fingerprint');
      ok(h.stems.length === 8 && h.stems[0] > 0 && h.stems[3] > 0, 'stems');
      ok(h.tilt.length === 8 && h.tilt[0] === 0 && h.tilt.every(v => v >= -4 && v <= 3.5), 'tilt ' + h.tilt);
      ok(hearTitle(structuredClone(run.entries[0].recipe)) === hearTitle(run.entries[0].recipe), 'one listening per title');
      const other = await hearTitle(run.entries[1].recipe),
        same = earDistance(h.print, h.print),
        far = earDistance(h.print, other.print),
        back = earDistance(other.print, h.print);
      ok(same.timbre < 1e-9 && same.rhythm < 1e-9 && same.harmony < 1e-9, 'a title is at no distance from itself');
      ok(far.timbre > 1 && Math.abs(far.timbre - back.timbre) < 1e-9 && Math.abs(far.rhythm - back.rhythm) < 1e-9, 'two titles stand apart, both ways');
      // The audition: the title drawn from intentions may give way to a candidate that sounds
      // further from what precedes it. The set list, the memory and the mixer follow.
      await Promise.all(run.entries.map(e => e.check));
      const f = run.flow;
      let changed = 0;
      for (const e of run.entries) {
        const note = f.cast.get(e.serial),
          t = run.list.tracks[e.index];
        ok(t.seed === e.recipe.seed && t.mode === e.recipe.mode && t.hook.join() === e.recipe.hook.join(), 'set list follows the title');
        ok(note.print && note.identity.id === roCraft.identity(e.recipe.seed), 'memory follows the title');
        ok(f.arrangements.includes(note.identity), 'intention memory follows the title');
        ok(Number.isFinite(e.heard) && e.tilt.length === 8, 'heard');
        const mix = writeSetPhrase(e, e.start + 24).mix;
        ok(Math.abs(mix.bass.db - (e.level + e.tilt[3])) < 1e-9, 'tilt on the strips');
        for (let i = 0; i < 8; i++) ok(compile(phraseCode(e.recipe, i)).v.length === 8, 'eight strips after the audition');
        if (!e.serial) ok(!note.audition && e.recipe.seed === first[0], 'the title on air is never replaced');
        else {
          ok(note.audition.heard >= 2 && note.audition.heard <= 6, 'candidates heard ' + note.audition.heard);
          ok(note.audition.changed === (e.recipe.seed !== first[e.index]), 'audition told');
          ok(!note.audition.changed || note.audition.far > note.audition.before - 0.5 || note.audition.hollow[1] < note.audition.hollow[0], 'the replacement sounds further or fuller');
          changed += note.audition.changed;
        }
      }
      // Neighbours still never share a family: the ear only chooses among accepted candidates.
      const ids = run.entries.map(e => roCraft.identity(e.recipe.seed));
      for (let i = 1; i < ids.length; i++) ok(ids[i].persona !== ids[i - 1].persona, 'neighbours of one family');
      // Same seed, same set: the choice does not depend on the speed of the machine.
      const again = liveLab.create('roDub', 64, 31337, 'story');
      await Promise.all(again.entries.map(e => e.check));
      ok(again.entries.map(e => e.recipe.seed).join() === run.entries.map(e => e.recipe.seed).join(), 'deterministic audition');
      // A title about to play, or one commissioned from outside, keeps its place.
      const late = liveLab.create('roDub', 64, 777, 'deep'),
        kept = late.entries.map(e => e.recipe.seed),
        bar = nextBar;
      late.entries[2].external = true;
      nextBar = late.entries[1].start - 8;
      await Promise.all(late.entries.map(e => e.check));
      nextBar = bar;
      ok(late.entries[1].recipe.seed === kept[1] && late.entries[2].recipe.seed === kept[2], 'no replacement inside sixteen bars or of a commissioned title');
      ok(Number.isFinite(late.entries[1].heard), 'still heard and levelled');
      // A written set hears its titles the first time a phrase is asked for.
      const plan = { bpm: 124, length: 64, tracks: studies.roDub.plan(8, 4321, 'wave').slice(0, 2) },
        entry = setTimeline(plan, 0, 0)[0];
      writeSetPhrase(entry, 0);
      await hearTitle(entry.recipe, null);
      await new Promise(next => setTimeout(next, 0));
      ok(Number.isFinite(entry.heard) && entry.tilt?.length === 8 && writeSetPhrase(entry, 24).mix.kick.db === entry.level, 'written set heard');
      // A title already on air keeps the mix it started with. The listening is already in memory, so
      // its answer arrives before the page draws another frame.
      const air = setTimeline(plan, 0, 0)[1],
        was = [playing, showRun, nextBar];
      await hearTitle(air.recipe, null);
      playing = true;
      showRun = { entries: [air] };
      nextBar = air.start + 5;
      writeSetPhrase(air, air.start);
      await Promise.resolve();
      await Promise.resolve();
      const mid = [air.heard, air.level];
      [playing, showRun, nextBar] = was;
      ok(Number.isFinite(mid[0]) && mid[1] === undefined, 'no step in the middle of a title ' + mid);
      // A percussion held under its peak ceiling rings longer instead of playing louder, within limits;
      // the late hat plays the last sixteenth of each beat at full strength.
      let stretched = 0,
        lateHats = 0;
      for (let seed = 1; seed < 400; seed++) {
        const id = roCraft.identity(seed),
          r = setRecipe({ bpm: 124, length: 64 }, { style: 'roDub', seed, root: 'a', mode: id.mode, swing: id.swing, energy: 3, blend: 'dub' }),
          code = phraseCode(r, 3),
          hat = /^hat .* decay ([\d.]+)\.\.([\d.]+)\/4 /m.exec(code),
          clap = /^clap .* decay ([\d.]+)\.\.([\d.]+)\/8 /m.exec(code);
        ok(hat && +hat[1] >= 0.06 && +hat[2] <= 0.18 * 3.2 + 1e-9 && +clap[2] <= 0.16 * 2.2 + 1e-9, 'body within limits ' + seed);
        if (+hat[2] > 0.19) stretched++;
        if (id.hatFig === 'late') {
          const P = compile(code),
            hits = [0, 1].flatMap(b => cyc(P.v[2], P, b));
          ok(hits.length && hits.every(h => Math.round(h.b * 16) % 4 === 3 && h.v === 'x'), 'late hat ' + seed);
          lateHats++;
        }
      }
      ok(stretched > 40 && lateHats > 20, 'stretched ' + stretched + ', late ' + lateHats);
      // The shared soundcheck applies the selected title’s own, bounded corrections to deep techno.
      const tek = liveLab.create('deepTek', 64, 2024, 'story');
      await Promise.all(tek.entries.map(e => e.check));
      for (const e of tek.entries) {
        const h = await hearTitle(e.recipe);
        ok(tek.flow.cast.get(e.serial).print && Number.isFinite(e.heard) && e.level === h.trim && Math.abs(e.level) <= 3.5, 'other niche heard');
        ok(e.tilt?.length === 8 && e.tilt[0] === 0 && e.tilt.every((v, i) => v === h.tilt[i] && v >= -2.75 && v <= 1.8), 'other niche strips');
        ok(tek.list.tracks[e.index].seed === e.recipe.seed, 'other niche set list');
      }
      return { changed, tek: tek.entries.filter(e => tek.flow.cast.get(e.serial).audition?.changed).length };
    });
    console.log('audition', ear);
    assert.deepEqual(errors, []);
    console.log('OK · language, rooms, texture, sidechain, warmth, intentions, scores, balance, soundcheck, listening and set memory');
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
