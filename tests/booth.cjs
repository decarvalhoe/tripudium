// node tests/booth.cjs [URL] · Test an actual handover in Chrome. FLX4 messages are simulated.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url'),
  path = require('node:path'),
  assert = require('node:assert/strict');
async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(32000);
    await p.goto(process.argv[2] || pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href);
    const click = id => p.locator('#' + id).click(),
      ev = fn => p.evaluate(fn),
      wait = s => p.waitForFunction(s);
    await click('setLink');
    await p.selectOption('#setRoute', 'roDub');
    assert.equal(await ev('showList.length'), 256);
    assert.equal(await ev('showList.bpm'), 124);
    const audit = await ev(() => {
      const check = (c, m) => {
        if (!c) throw Error(m);
      };
      const set = buildSet('roDub', 8, 124, 256, 513, 'wave');
      check(setBars(set) === 1824, '256 bar duration');
      check(
        set.tracks.every((t, i, a) => t.style === 'roDub' && (!i || titleOf(t) !== titleOf(a[i - 1]))),
        'track identity'
      );
      const run = { list: set, entries: setTimeline(set, 0, 0) };
      const a = run.entries[0],
        b = run.entries[1];
      check(b.start === 224 && b.span === 32, 'overlap');
      const fingerprints = new Set();
      // The kick may leave for two bars, once or twice in a title. It never goes missing longer.
      let lost = 0;
      for (let c = 0; c < 256; c += 8) {
        const [a] = planSetBar(run, c);
        const names = a.P.v.map(v => v.name).join();
        check(names === 'kick,clap,hat,bass,dub,wood,haze,rim', 'voice order');
        fingerprints.add(a.code.split('\n').slice(-8).join('\n'));
        for (let n = 0; n < 8; n++) {
          const hits = a.P.v.map(v => cyc(v, a.P, n));
          if (hits[0].length < 2) lost++;
          check(lost <= 4, 'lost club pulse');
          check(!hits[3].some(e => e.b < 0 || e.b >= 1 || !Number.isFinite(e.velocity)), 'bass timeline');
        }
      }
      check(fingerprints.size === 32, 'identical phrase');
      check(planSetBar(run, 224)[1].mix.clap.db < planSetBar(run, 240)[1].mix.clap.db, 'percussion handoff');
      check(planSetBar(run, 232)[0].mix.dub.echo > 0.25, 'echo return');
      check(mixFrame(run, 239).low[0] === 0 && mixFrame(run, 241).low[1] === 0, 'bass handoff');
      const cycle = { list: set, entries: setTimeline(set, 0, 0), repeat: true };
      extendSet(cycle, 1784);
      check(cycle.entries[8].start === 1792, 'loop transition');
      const gain = consoleMix.map(d => d.level);
      return [setBars(set), fingerprints.size, gain];
    });
    console.log(audit);
    // Reproduce the live test at a fast clock with a short first transition.
    await p.selectOption('#setRoute', 'club');
    await p.fill('#setCount', '3');
    await p.press('#setCount', 'Tab');
    await p.fill('#setTempo', '190');
    await p.press('#setTempo', 'Tab');
    await p.selectOption('#setList [aria-label="Transition 02"]', 'swap');
    await click('setGo');
    await wait('playing&&isDirecting()&&mark');
    await click('seeMix');
    await click('liveUp');
    await wait('showRun.entries[0].energyTarget>0');
    await click('liveNext');
    await wait('showRun.entries[1].start===8');
    await wait('cross>.2&&cross<.45');
    const captured = await ev(() => {
      window.fauxFLX = (...data) => midiMessage({ data, target: { name: 'DDJ-FLX4' } });
      fauxFLX(144, 88, 127);
      const held = cross;
      if (isDirecting() || !playing) throw Error('did not yield');
      fauxFLX(182, 31, 127);
      if (held !== cross) throw Error('jump at pickup');
      fauxFLX(182, 31, Math.round(127 * cross));
      fauxFLX(182, 31, 88);
      if (showRun.resumeIndex !== 1) throw Error('dominant deck not tracked');
      const seed = deckB.origin.recipe.seed;
      fauxFLX(145, 96, 127);
      if (!showRun.join.continuing || showRun.entries[0].side !== 1 || showRun.entries[0].index !== 1 || !playing)
        throw Error('old title repeated');
      return { held, seed, position: cross, start: showRun.join.until };
    });
    assert.ok(Math.abs(captured.position - 88 / 127) < 0.001);
    await wait('curBar>=' + captured.start + '&&cross>.995');
    assert.deepEqual(await ev('[live.origin.index,deckB.origin.index,deckB.origin.recipe.seed,deckB.age]'), [
      2,
      1,
      captured.seed,
      8
    ]);
    assert.ok(
      await ev(
        "Math.max(...peaks)>.01&&isDirecting()&&$('liveFrom').innerText.includes(titleOf(deckB.origin.recipe))"
      )
    );
    await p.keyboard.press('m');
    assert.ok(await ev("!isDirecting()&&playing&&$('liveMode').textContent==='Manuel'"));
    await p.keyboard.press('Shift+m');
    await wait('isDirecting()');
    await click('setTake');
    await click('cutB');
    await p.keyboard.press('Control+Alt+2');
    assert.equal(await ev('editorSide'), 1);
    // The panel may fold A to another width. Its words must not change.
    const words = "flatten(live.code).replace(/\\s+/g, ' ')",
      a = await ev(words),
      code = 'bpm 123\nkick "x*4"\nbass "0 2 4 0"';
    await p.fill('#codeB', code);
    await p.selectOption('#editTarget', '0');
    await p.selectOption('#editTarget', '1');
    assert.equal(await p.inputValue('#codeB'), code);
    await click('run');
    await wait("deckB.name==='Code B'");
    assert.ok(await ev('playing&&live.P.bpm===190&&deckB.P.bpm===123'));
    assert.equal(await ev(words), a);
    await click('play');
    await p.fill('#codeB', 'un brouillon');
    await ev('saveNow()');
    await p.reload();
    assert.ok(await ev("!playing&&!showRun&&dirtyB&&tb.value==='un brouillon'&&deckB.name==='Code B'"));
    assert.deepEqual(errors, []);
    console.log('OK · 256 bars, 32-bar mix, FLX4 pickup, handback, independent editor drafts', captured);
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
