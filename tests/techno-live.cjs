// node tests/techno-live.cjs [index.html] [--mesure]
// Keep the full planner in this bench. A good source can still be crowded by a live edit.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function inspect(measure) {
  await studioTones.ready;
  function check(ok, msg) {
    if (!ok) throw Error(msg);
  }
  const pos = (b, e) => b * 16 + Math.floor(e.b * 16 + 1e-6);
  const events = (P, v, at) =>
    Array.from({ length: 8 }, (_, b) =>
      cyc(v, P, at + b).map(e => ({
        pos: pos(b, e),
        bar: b,
        end: 16 * (b + e.b + e.d),
        midi: midi(e.v, P, v, 0),
        gain: (v.p.gain?.(at + b + e.b) ?? 1) * (e.velocity ?? 1)
      }))
    ).flat();
  if (!measure) {
    const ticks = (src, index = 1) => {
      const P = compile(src);
      return cyc(P.v[index], P, 0)
        .map(e => pos(0, e))
        .join();
    };
    const row = 'fm "0*16" avoid ping';
    const melody = 'ping "2 ~ 0 ~"';
    check(ticks(melody + '\n' + row) === '1,2,3,4,5,6,7,9,10,11,12,13,14,15', 'Avoid attacks');
    check(ticks('ping "0*4" mask "x ~ ~ ~"\n' + row).split(',').length === 15, 'Mask');
    check(ticks('ping "0*4" gain "0 1 0 1"\n' + row).split(',').length === 14, 'Gain');
    check(ticks('ping "0" late .125\n' + row).startsWith('0,1,3,'), 'Rotation');
    check(
      ticks('_' + melody + '\n' + row).split(',').length === 16 && ticks(row, 0).split(',').length === 16,
      'Mute and removal'
    );
    check(ticks(row + '\n' + melody, 0) === ticks(melody + '\n' + row), 'Order');
    check(ticks('ping "0*2" avoid fm\nfm "0*4" avoid ping') === '4,12', 'Nonrecursive');
    check(ticks('ping2 "0*2"\nfm "0*4" avoid ping2') === '4,12', 'Numbered voice');
    check(ticks('ping "0*2"\nfm "0*4"') === '0,4,8,12', 'Manual score');
    check(ticks('ping "0*2"\nfm "0*4" avoid ping') === '4,12', 'Independent score');
    for (const code of ['fm "0" avoid fm', 'fm "0" avoid absent']) {
      let invalid = false;
      try {
        compile(code);
      } catch {
        invalid = true;
      }
      check(invalid, 'Invalid target ' + code);
    }
  }
  const result = {};
  const seeds = [918, 319, 603, 4242, 1171, ...Array.from({ length: 27 }, (_, i) => 5327 + i * 173)];
  const ages = [32, 40, 48, 56, 64, 72, 80, 88, 96, 104];
  for (const style of ['peakTek', 'hypnotic']) {
    const peak = style === 'peakTek';
    const m = {
      phrases: 0,
      calls: 0,
      overlap: 0,
      onChord: 0,
      endings: 0,
      feedback: 0,
      cycles: 0,
      seconds: 0,
      padBars: 0,
      padPairs: 0,
      padBusy: 0,
      muted: 0,
      bypass: 0,
      profiles: []
    };
    const timbres = new Set();
    for (const seed of seeds) {
      const run = liveLab.create(style, 128, seed, 'story'),
        e = run.entries[0],
        r = e.recipe;
      const id = peak ? peakCraft.identity(r.seed) : null;
      for (const at of ages) {
        const { P, trace, code } = liveLab.score(run, e, at, false);
        const mark = style + ' ' + seed + ' @' + at;
        check(P.v.length === 8 && P.bpm === r.bpm, mark + ' clock');
        if (!P.liveInfo || trace?.state === 'bypass') m.bypass++;
        const replay = compile(code);
        const [bed, call, hand, orbit] = P.v.slice(4);
        const ping = events(P, call, at),
          pad = events(P, bed, at);
        if (ping.length) timbres.add(call.sound || call.kind);
        const slots = new Set(ping.map(n => n.pos));
        const chord = P.liveInfo?.harmony?.chords || r.chords;
        const last = ping.at(-1);
        if (last) {
          const root = chord[last.bar >> 1];
          m.endings++;
          if ([0, 2, 4].some(k => (last.midi - P.root - scalePitch(P.scale, root + k)) % 12 === 0)) m.onChord++;
        }
        m.phrases++;
        m.calls += slots.size;
        if (peak) {
          const used = new Set(ping.map(n => n.bar));
          m.overlap += pad.filter(n => used.has(n.bar)).length;
          if (id.sign === 'none') check(!ping.length, mark + ' Solo over percussion');
          if (id.motif === 'nappe' && at !== 64 && at !== 72) {
            for (let b = 0; b < 8; b++) {
              const hits = pad.filter(n => n.bar === b);
              if (!hits.length) continue;
              m.padBars++;
              if (hits.length > 2) m.padBusy++;
              if (hits.length === 2) m.padPairs++;
            }
          }
          if (seed === 918 && at === 48) m.feedback = pad.length;
        } else {
          const fm = events(P, orbit, at),
            tom = events(P, hand, at);
          m.cycles += fm.length;
          m.overlap += fm.concat(tom).filter(n => slots.has(n.pos)).length;
          m.seconds += fm.filter(n =>
            ping.some(p => Math.abs(n.pos - p.pos) <= 1 && [1, 11].includes(Math.abs(n.midi - p.midi) % 12))
          ).length;
          if (!measure) {
            check(hand.p.snap?.(at) > 0, mark + ' tuned attack');
            check(P.v[1].sound !== 'drip', mark + ' pitched rim in front of ping');
            check(orbit.avoid === 'ping' && hand.avoid === 'ping', mark + ' missing coordination');
            check(JSON.stringify(fm) === JSON.stringify(events(replay, replay.v[7], at)), mark + ' replay');
          }
        }
        if (!ping.length) m.muted++;
      }
      run.active = false;
    }
    m.profiles = [...timbres].sort();
    result[style] = m;
  }
  return result;
}
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await browser.newPage(),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    const file = process.argv.slice(2).find(x => !x.startsWith('--')) || path.join(__dirname, '../index.html');
    const measure = process.argv.includes('--mesure');
    await p.goto(pathToFileURL(path.resolve(file)).href);
    const report = await p.evaluate(inspect, measure);
    console.log(JSON.stringify(report));
    assert.deepEqual(errors, []);
    if (!measure) {
      const { peakTek: p, hypnotic: h } = report;
      assert.equal(p.bypass + h.bypass, 0, 'Silent fallback');
      assert.equal(p.overlap, 0, 'Chord against solo');
      assert.equal(p.onChord, p.endings, 'Unresolved Peak Time phrase');
      assert(p.profiles.includes('cuivre') && h.profiles.includes('ceramique'), 'New sounds never played');
      assert.equal(h.overlap, 0, 'Simultaneous attacks');
      assert(p.feedback > 0 && p.feedback <= 16, 'Impact Zone');
      assert(h.calls > 1200 && h.cycles > 4000, 'Missing voice');
      assert(p.profiles.length >= 6 && h.profiles.length >= 5, 'Sound palette');
    }
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
