// node tests/transport.cjs vienna [URL]
// Play a real-time transition at the route tempo using the console's Avancer button.
// Check event dispatch on both decks. This does not measure DAC or MIDI hardware latency.
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await chrome.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const url = new URL(process.argv[3] || pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href);
    url.searchParams.set('ecoute', process.argv[2] || 'vienna');
    await page.goto(url.href);
    if (await page.locator('#daDlg[open]').count()) await page.click('#daSet');
    const settings = await page.evaluate(() => {
      if (!demoStyle || playing) throw Error('not an idle demo');
      const make = makeBar,
        play = hit;
      const events = new Map(),
        violations = [],
        headroom = [],
        costs = [];
      const bpm = showList.bpm,
        span = overlap(showList.tracks[1]);
      const state = (window.transportReport = {
        span,
        bpm,
        events,
        violations,
        headroom,
        costs,
        changes: [],
        sides: [0, 0]
      });
      makeBar = (c, t) => {
        const start = performance.now();
        make(c, t);
        costs.push(performance.now() - start);
        if (c < 8 || c >= 8 + span) return;
        state.changes.push(c);
        for (const n of plan.notes) {
          if (events.has(n.e)) violations.push('duplicate event in plan');
          events.set(n.e, { t: n.t, side: n.side, voice: n.V.name, c });
        }
      };
      hit = (unit, p, v, e, ...args) => {
        const event = events.get(e);
        const result = play(unit, p, v, e, ...args);
        if (event) {
          if (event.done || event.side !== unit.side || !result?.length)
            violations.push([event.c, event.voice, unit.side]);
          event.done = true;
          state.sides[unit.side]++;
          headroom.push(1000 * (event.t - unit.x.currentTime));
        }
        return result;
      };
      return { bpm, span };
    });
    await page.click('#setGo');
    await page.waitForFunction('playing&&mark&&isDirecting()&&Math.max(...peaks)>.005');
    await page.click('#liveNext');
    await page.waitForFunction('showRun.entries[1].start===8');
    const seconds = ((9 + settings.span) * 240) / settings.bpm;
    await page.waitForFunction('playing&&agentPosition()>8+transportReport.span+.15', null, {
      timeout: Math.ceil(seconds * 1300) + 6000
    });
    const stats = await page.evaluate(() => {
      const { span, bpm, events, violations, sides, headroom, costs, changes } = transportReport;
      const missing = [...events.values()].filter(e => !e.done);
      return {
        span,
        bpm,
        sides,
        violations,
        missing: missing.length,
        changes,
        late: headroom.filter(n => n < 0).length,
        shortestMs: Math.round(Math.min(...headroom) * 10) / 10,
        slowestBarMs: Math.round(Math.max(...costs) * 10) / 10,
        deck: masterSide(),
        visible: showRun.visual?.side,
        audible: Math.max(...peaks) > 0.001,
        playing
      };
    });
    console.log(stats);
    // Simulate the hardware messages at the real route tempo after the measured transition.
    const held = await page.evaluate(() => {
      const control = (...data) => midiMessage({ data, target: { name: 'DDJ-FLX4' } });
      const seed = deckB.origin.recipe.seed;
      control(145, 88, 127);
      const before = cross;
      control(182, 31, 0);
      if (isDirecting() || cross !== before || !playing) throw Error('pickup jump');
      control(182, 31, Math.round(before * 127));
      control(182, 31, 92);
      if (showRun.resumeIndex !== 1 || Math.abs(cross - 92 / 127) > 0.0001) throw Error('manual fader');
      const info = resumeSource(showRun);
      control(145, 96, 127);
      if (!showRun.join?.continuing || showRun.entries[0].side !== 1 || !isDirecting())
        throw Error('manual takeover');
      return { until: showRun.join.until, age: info.offset, seed };
    });
    await page.waitForFunction(until => curBar >= until && cross > 0.99, held.until, {
      timeout: Math.ceil(2400000 / settings.bpm) + 4500
    });
    const resumed = await page.evaluate(() => [
      deckB.origin.recipe.seed,
      deckB.age,
      live.origin?.index,
      masterSide(),
      playing
    ]);
    assert.deepEqual(resumed, [held.seed, held.age, 2, 1, true]);
    console.log('OK · simulated FLX4, next phrase on B, title 3 ready on A', held);
    await page.click('#play');
    assert.deepEqual(errors, []);
    assert.deepEqual(
      stats.changes,
      Array.from({ length: settings.span }, (_, i) => i + 8)
    );
    assert.deepEqual(stats.violations, []);
    assert.equal(stats.missing, 0);
    assert.equal(stats.late, 0);
    assert.ok(
      stats.playing && stats.audible && stats.sides.every(n => n > 20) && stats.deck === 1 && stats.visible === 1
    );
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
