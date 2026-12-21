// node tests/set.cjs [URL]. Uses headless Chrome with the system output muted.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [],
      click = s => p.click(s),
      ev = s => p.evaluate(s),
      wait = s => p.waitForFunction(s);
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(22000);
    await p.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    await click('#setLink');
    const counts = await ev(() => {
      function check(condition, message) {
        if (!condition) throw Error(message);
      }
      const old = structuredClone(snapshot());
      delete old.studio.showList;
      validate(old);
      const original = live.code;
      for (const invalid of [
        null,
        { tracks: [] },
        { ...showList, bpm: 0 },
        { ...showList, level: 2 },
        { ...showList, tracks: Array(34).fill(showList.tracks[0]) },
        ...[
          { blend: 'jump' },
          { style: 'constructor' },
          { root: 'ab' },
          { energy: 9 },
          { seed: 0 },
          { hook: [99] },
          { mix: {} },
          { code: 'bad' },
          { url: 'other' }
        ].map(fields => ({ ...showList, tracks: [showList.tracks[0], { ...showList.tracks[1], ...fields }] }))
      ]) {
        let rejected = false;
        try {
          parseSetPlan(JSON.stringify(invalid));
        } catch {
          rejected = true;
        }
        check(rejected, 'invalid plan');
      }
      check(
        buildSet('twoStep', 4, 134, 64, 42, 'wave').tracks.every(t => ['garage', 'house', 'breaks'].includes(t.style)),
        'legacy Deux temps route'
      );
      for (const id of Object.keys(studies)) {
        check(setRoutes[id].pool.join() === id && styles[id] === studies[id], 'study route');
        for (let seed = 1; seed <= 64; seed++) {
          const { tracks } = buildSet(id, 32, studies[id].bpm, 64, seed, 'wave');
          // The Goa catalogue is six authored titles, including two pairs
          // with the same name in G and D. Check every sliding rotation.
          const goa = id === 'goaTrance', window = goa ? 6 : 8;
          const labels = tracks.map(goa ? goaEdition.label : titleOf);
          if (goa) check(tracks.every(t=>goaEdition.family(t.seed)>=0),'unpublished Goa title');
          for (let n = window; n <= labels.length; n++)
            check(new Set(labels.slice(n-window,n)).size===window, 'duplicate name in ' + id);
        }
      }
      const themeGap = (a, b) => Math.min(...Object.keys(a).filter(k => b[k] && FAMILY(k.replace(/\d+$/, '')) === 'melodie').map(k => a[k].db - b[k].db));
      const transitions = new Set();
      let bars = 0;
      for (const route of Object.keys(setRoutes))
        for (const length of [64, 128]) {
          const list = buildSet(route, 6, 128, length, 119, 'wave');
          check(
            JSON.stringify(list) === JSON.stringify(buildSet(route, 6, 128, length, 119, 'wave')),
            'repeatability'
          );
          const run = { list, entries: setTimeline(list, 0, 0) };
          check(endMeasure(run) === setBars(list), 'set length');
          for (let b = 0; b < endMeasure(run); b += 8) {
            const { item, blending, out } = locateSet(run, b),
              pair = planSetBar(run, b);
            check(pair[item.side]?.P.v.length === 8 && pair[item.side].P.bpm === 128, 'phrase');
            check(pair[item.side].P.offset === item.start, 'local phase');
            if (blending) {
              transitions.add(item.blend);
              if (item.blend === 'dubplate') {
                const entered = b >= item.start + 8;
                const [a, bed] = (entered ? [item, out] : [out, item]).map(d => pair[d.side].mix);
                check(item.span === 16 && a.bass.db - bed.bass.db > 21, 'Face B rhythm change');
                // Niches borrow this handoff without its clavinet: their theme steps back instead.
                if (bed.clav && bed.tine) check(bed.clav.hp >= 330 && bed.clav.db > bed.tine.db + 15, 'clavinet over the other record');
                else if (!bed.clav) check(themeGap(a, bed) >= 9, 'dubplate theme');
                const pos = [5, 7, 8, 11].map(q => {
                  const m = mixFrame(run, item.start + q);
                  check(Math.max(...m.low) >= -3.02, 'Face B low shelf');
                  return item.side ? m.cross : 1 - m.cross;
                });
                check(Math.abs(pos[0] - pos[1]) < 1e-6 && Math.abs(pos[2] - 0.5) < 1e-6 && pos[3] > 0.66, 'Face B hold');
              }
              if (item.blend === 'duel') {
                const deck = item.side;
                let switches = 0, prior = false;
                for (let k = 0; k <= 512; k++) {
                  const m = mixFrame(run, item.start + k / 64);
                  const f = deck ? m.cross : 1 - m.cross;
                  if (prior !== (f >= 0.5)) switches++;
                  prior = f >= 0.5;
                  check(Math.max(...m.low) >= -3.02, 'duel bass');
                }
                check(switches === 1 && item.span === 8, 'duel focus');
              }
              if (item.blend === 'tape') {
                const active = b - item.start < 8 ? out.side : item.side;
                const a = pair[active].mix, other = pair[1 - active].mix;
                check(item.span === 16 && a.bass.db - other.bass.db >= 16, 'tape bass transition');
                check(a.kick.db - other.kick.db >= 16 && other.reel.hp >= 400, 'tape tone separation');
                const mid = mixFrame(run, item.start + 8);
                check(Math.abs(mid.cross - 0.5) < 0.00001 && Math.min(...mid.low) >= -3.02, 'tape midpoint');
              }
              if (item.blend === 'corte') {
                const frames = [3.81, 3.91, 4].map(delta => mixFrame(run, item.start + delta));
                const front = frames.map(m => item.side ? m.cross : 1 - m.cross);
                check(item.span === 8 && front[0] < 0.14 && front[2] >= 0.86, 'corte timing');
                check(Math.abs(front[1] - 0.5) < 0.01, 'corte crossover');
                for (const m of frames) {
                  const power = m.low.reduce((sum, db) => sum + 10 ** (db / 10), 0);
                  check(power >= 0.9999 && power <= 1.0011, 'corte bass relay');
                }
                check(frames[2].low[item.side] === 0 && frames[2].filter[item.side] === 0, 'corte downbeat');
              }
              if (item.blend === 'piano') {
                const main = b < item.start + 16 ? out.side : item.side;
                const a = pair[main].mix, other = pair[1 - main].mix;
                check(item.span === 32 && a.bass.db - other.bass.db >= 20, 'log drum handoff');
                check((a.felt ? a.felt.db - other.felt.db >= 18 : themeGap(a, other) >= 9) && other.hat.db > -11, 'piano handoff');
                const mid = mixFrame(run, item.start + 16);
                check(Math.abs(mid.cross - 0.5) < 0.0001 && Math.min(...mid.low) > -3.02, 'piano alignment');
              }
              if (item.blend === 'drop') {
                const main = b < item.start + 8 ? out.side : item.side;
                const a = pair[main].mix, other = pair[1 - main].mix;
                check(a.bass.db - other.bass.db >= 17 && (a.throat ? a.throat.db - other.throat.db >= 10 : themeGap(a, other) >= 9), 'double drop');
                for (let n = -32; n <= 32; n++) {
                  const m = mixFrame(run, item.start + 8 + n / 64);
                  const power = m.low.reduce((sum, db) => sum + 10 ** (db / 10), 0);
                  check(power >= 0.9999 && power <= 1.0011, 'sub handoff');
                }
              }
              if (item.blend === 'splice') {
                const main = b - item.start < 8 ? out.side : item.side;
                const a = pair[main].mix, other = pair[1 - main].mix;
                check(a.snare.db - other.snare.db >= 16 && a.kick.db - other.kick.db >= 16, 'break collision');
                check(a.bass.db - other.bass.db >= 10 && other.hat.db > -5, 'break handoff');
                const mid = mixFrame(run, item.start + 8);
                check(Math.abs(mid.cross - 0.5) < 0.0001, 'splice alignment');
              }
              if (item.blend === 'vinyl') {
                const front = b - item.start < 8 ? out.side : item.side;
                check(pair[front].mix.bass.db - pair[1 - front].mix.bass.db >= 7, 'vinyl bass doubling');
                check(pair[1 - front].mix.chank.hp >= 300, 'vinyl chord separation');
                const opening = mixFrame(run, item.start), middle = mixFrame(run, item.start + 8);
                check(opening.filter[item.side] < -0.45 && middle.filter[item.side] > -0.02, 'filter sweep');
                check(Math.max(...middle.low) >= -3.02, 'vinyl low end');
              }
              if (item.blend === 'reply') {
                const front = b - item.start < 8 ? out.side : item.side;
                const back = 1 - front;
                check(pair[front].mix.bass.db > pair[back].mix.bass.db + 6, 'bass phrase relay');
                check(pair[front].mix.vowel.db > pair[back].mix.vowel.db + 10, 'syllable relay');
                for (let tick = 0; tick < 96; tick++) {
                  const {low} = mixFrame(run, b + tick / 12);
                  check(Math.max(...low) >= -3.02, 'relay bass dip');
                }
              }
              check(pair[out.side]?.P.v.length === 8 && out.side !== item.side, 'independent decks');
            }
            for (let t = b; t < b + 8; t += 0.25) {
              const m = mixFrame(run, t);
              check(
                m.cross >= 0 &&
                  m.cross <= 1 &&
                  m.low.every(v => v >= -30 && v <= 0) &&
                  m.filter.every(v => v >= -1 && v <= 1),
                'bounds'
              );
              check(
                m.low.some(v => v >= -13),
                'low end'
              );
              check(blending || m.cross === item.side, 'fade leaked past transition');
            }
            bars += 8;
          }
          check(mixFrame(run, endMeasure(run)).tail === 0, 'end fade');
          const loop = { list, entries: setTimeline(list, 0, 0), repeat: true };
          for (let cycle = 0; cycle < 4; cycle++) {
            const prev = loop.entries.at(-1),
              time = endMeasure(loop) - 32;
            extendSet(loop, time);
            const first = loop.entries.find(e => e.round === prev.round + 1);
            check(
              first.side !== prev.side && first.start === prev.start + length - first.span &&
              (route==='goaTrance' ? goaEdition.matches(first.recipe) && !first.recipe.lanes &&
                first.recipe.seed===list.tracks[0].seed : first.recipe.lanes),
              'continuous loop'
            );
            check(loop.entries.length <= list.tracks.length * 2, 'unbounded history');
          }
        }
      check(['long', 'swap', 'filter', 'dub', 'reply', 'vinyl', 'splice', 'drop', 'piano', 'corte', 'tape', 'duel', 'dubplate'].every(type => transitions.has(type)) && original === live.code && !playing, 'plan side effect');
      return { bars, transitions: [...transitions] };
    });
    console.log(counts);
    await click('#setAgent');
    await click('#exampleScore');
    await click('#acceptSet');
    assert.ok(await ev("pageStudio==='set'&&!showRun&&!playing"));
    await p.fill('#setTempo', '190');
    await p.press('#setTempo', 'Tab');
    await click('#setGo');
    await wait('playing&&mark&&isDirecting()&&Math.max(...peaks)>.01');
    assert.ok(await ev('live.P.bpm===190&&deckB.P.v.length===8&&cross===0'));
    await click('#liftSet');
    assert.ok(await ev('showRun.entries[0].energyTarget===showRun.entries[0].recipe.energy+1'));
    await p.selectOption('#setList .showRow:nth-child(2) .inMix', 'filter');
    await p.selectOption('#setList [aria-label="Style 02"]', 'breaks');
    assert.ok(
      await ev(
        "showRun.entries[1].recipe.style==='breaks'&&showRun.entries[1].span===8&&showRun.entries[1].start===56"
      )
    );
    await ev(() => {
      const send = (window.send = (...data) => midiMessage({ data, target: { name: 'DDJ-FLX4' } }));
      send(144, 84, 127);
      send(182, 12, 48);
      send(182, 13, 66);
      send(182, 8, 90);
    });
    assert.ok(await ev('consoleMix[0].cue&&isDirecting()'));
    await click('#setSkip');
    assert.equal(await ev('showRun.entries[1].start'), 8);
    await wait('cross>.1&&cross<.6');
    const frozen = await ev(() => {
      const f = cross;
      send(182, 31, 127);
      if (cross !== f || !isDirecting()) throw Error('fader took over before pickup');
      const match = Math.round(f * 127);
      send(182, 31, match);
      if (isDirecting() || Math.abs(cross - f) > .5 / 127 + 1e-6) throw Error('fader pickup failed');
      return JSON.stringify([cross, consoleMix, live.code, deckB.code]);
    });
    await p.waitForTimeout(500);
    assert.equal(await ev('JSON.stringify([cross,consoleMix,live.code,deckB.code])'), frozen);
    assert.ok(await ev('playing&&Math.max(...peaks)>.01'));
    await ev('send(182,31,51)');
    assert.ok(Math.abs((await ev('cross')) - 51 / 127) < 0.001);
    await ev('send(145,96,127)');
    assert.ok(await ev('isDirecting()&&showRun.entries[0].start%8===0&&showRun.join!==null'));
    await ev('send(144,88,127)');
    assert.ok(await ev('playing&&!isDirecting()'));
    await ev(() => {
      send(144, 96, 127);
      const low = consoleMix[0].low, pos = norm('low', low);
      send(176, 15, pos >= .5 ? 0 : 127);
      if (!isDirecting() || consoleMix[0].low !== low) throw Error('bass took over before pickup');
      send(176, 15, Math.round(pos * 127));
      if (isDirecting() || Math.abs(norm('low', consoleMix[0].low) - pos) > 1 / 127)
        throw Error('bass pickup failed');
    });
    assert.ok(await ev('playing&&!isDirecting()'));
    await click('#setGo');
    await click('#manual');
    assert.ok(await ev('!isDirecting()&&playing'));
    await click('#setGo');
    await p.keyboard.press('m');
    assert.ok(await ev('!isDirecting()&&playing'));
    await click('#deskPlay');
    assert.ok(await ev('!playing&&!showRun'));
    // Intercept a future phrase just inside the Web Audio lookahead window.
    await click('#setGo');
    await wait('playing&&isDirecting()&&mark');
    await click('#setSkip');
    await wait(() => {
      if (!marks.some(m => m.c === 8 && m.changeB?.agentEntry && m.t > R.x.currentTime)) return false;
      window.holdCodes = [live.code, deckB.code].join('|');
      send(144, 88, 127);
      return true;
    });
    await wait('curBar>=8');
    assert.ok(await ev("playing&&!isDirecting()&&holdCodes===[live.code,deckB.code].join('|')"));
    await click('#setGo');
    await ev('saveNow()');
    const stored = await ev('JSON.stringify(showRun.list)');
    await p.reload();
    assert.ok(await ev('!showRun&&!playing&&!starting'));
    assert.equal(await ev('JSON.stringify(showList)'), stored);
    assert.deepEqual(errors, []);
    console.log(
      'OK · set, loop, live changes, FLX4 pickup, manual release before a queued downbeat, silent restore.'
    );
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
