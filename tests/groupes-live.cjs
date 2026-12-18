// node tests/groupes-live.cjs · no physical MIDI, no server.
'use strict';
const assert = require('node:assert/strict'),
  path = require('node:path');
const fs = require('node:fs/promises'),
  { gunzipSync } = require('node:zlib');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await b.newPage({ viewport: { width: 1400, height: 870 } }),
      errors = [];
    p.on('pageerror', e => {
      console.error(e.stack.slice(0, 168));
      errors.push(e.message.slice(0, 153));
    });
    await p.route(/^https?:/, r => r.abort());
    await p.addInitScript(() => {
      const port = { name: 'DJ', manufacturer: 'QA', id: 'virtual' };
      const midi = { inputs: new Map([[port.id, port]]) };
      Object.defineProperty(navigator, 'requestMIDIAccess', { value: async () => midi });
      window.strike = n => {
        port.onmidimessage({ target: port, data: [144, n, 116] });
        port.onmidimessage({ target: port, data: [128, n, 0] });
      };
    });
    p.setDefaultTimeout(10000);
    await p.goto(
      pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=acidTek&set=128.peak.141425'
    );
    const click = id => p.click('#' + id);
    await p.evaluate(() => {
      routeMode = 'split';
    });
    await click('auto');
    await p.waitForFunction(() => playing && isDirecting() && live.origin && R.tracks.get('hat'));
    await p.keyboard.press('F8');
    assert.equal(await p.getAttribute('#stTake', 'aria-pressed'), 'true');
    await click('lcAgent');
    await p.click('#duetDesk > summary');
    await p.selectOption('#duetMode0', 'direct');
    await p.check('#mixGrant0');
    await p.keyboard.press('Escape');
    await p.evaluate(() => modSurface.open(0, 'hat', 'bus'));
    const read = () => p.evaluate(() => TripudiumLive.request({ op: 'knobs.read', deck: 'A' }));
    const snapshot = () =>
      p.evaluate(() => {
        const voice = live.P.v.find(v => v.name === 'hat');
        const state = mixMotion.sections.state(0, voice);
        const gain = (n, side = 0) => {
          const t = (side ? R.other : R).tracks.get(n);
          if (!t) return;
          return [
            t.main.gain.value,
            t.room.gain.value,
            t.delay.gain.value,
            t.cue.gain.value,
            t.echo.gain.value
          ];
        };
        return {
          ...state,
          hat: gain('hat'),
          kick: gain('kick'),
          bass: gain('bass'),
          b: gain('hat', 1),
          raw: mix.hat.db,
          effective: mixStrip(0, 'hat', mix.hat).db,
          active: isDirecting(),
          playing,
          phones,
          blend
        };
      });
    assert.equal(await p.inputValue('#mrTeam'), 'kit');
    await p.selectOption('#mrBars', '1');
    for (const [short, key] of [
      ['groupFade', 60],
      ['groupCue', 61]
    ]) {
      await p.selectOption('#mrPad', short);
      await p.waitForFunction(() => $('mrMidi').getAttribute('aria-pressed') === 'true');
      await p.evaluate(n => strike(n), key);
    }
    const start = await snapshot();
    assert.ok(start.hat[0] > 0.01 && start.kick[0] > 0.01 && start.bass[0] > 0.01);
    await p.evaluate(() => strike(61));
    await p.waitForFunction(() => R.tracks.get('hat').cue.gain.value > 0.99);
    const cued = await snapshot();
    assert.ok(cued.kick[3] > 0.96 && cued.bass[3] === 0 && cued.hat[0] > 0.01);
    const out = await p.evaluate(() => {
      const a = TripudiumLive.request({ op: 'knobs.read', deck: 'A' });
      const at = (n, k) => a.knobs.findIndex(r => r[0] === n && r[1] === k) + 1;
      return TripudiumLive.request({
        ...a,
        op: 'knobs.play',
        paths: [
          [at('kit', 'groupdb'), -8, 0],
          [at('hat', 'busecho'), 10, 20, 4]
        ],
        bars: 6
      });
    });
    assert.equal(out.status, 'applied', JSON.stringify(out));
    await p.waitForFunction(() => curBar >= 1);
    await p.evaluate(() => strike(60));
    await p.waitForFunction(
      () => R.tracks.get('hat').main.gain.value < 0.6 && R.tracks.get('hat').main.gain.value > 0.21
    );
    const mid = await snapshot();
    assert.ok(mid.active && mid.level > 0 && mid.level < 1 && mid.hat[4] > 0.01);
    assert.equal(mid.raw, start.raw);
    if (process.env.TRIPU_SCREEN) await p.locator('#modRack').screenshot({ path: process.env.TRIPU_SCREEN });
    await p.waitForFunction(() => R.tracks.get('kick').main.gain.value < 0.00001);
    const end = await snapshot();
    assert.ok(
      end.hat.slice(0, 3).every(x => x < 0.0001) &&
        end.hat[3] > 0.99 &&
        end.bass[0] > 0.01 &&
        end.effective === -60
    );
    assert.equal(end.phones, start.phones);
    assert.equal(end.blend, start.blend);
    assert.ok(end.b?.[3] === 0 || !end.b);
    const after = await read();
    assert.ok(
      !after.knobs.some(([n, k]) => (n === 'kit' && k === 'groupdb') || (n === 'hat' && k === 'busdb'))
    );
    assert.ok(after.knobs.some(([n, k]) => n === 'hat' && k === 'busecho'));
    assert.equal(after.mix.fades.kit.position, 0);
    assert.equal(after.mix.fades.kit.bars, 1);
    console.log(
      'Batterie',
      end.voices,
      'gain',
      start.hat[0],
      mid.hat[0],
      end.hat[0],
      'CUE',
      end.hat[3],
      'basse',
      end.bass[0]
    );
    await click('mrCue');
    await click('mrFade');
    await p.waitForFunction(
      () => R.tracks.get('hat').main.gain.value > 0.9 && R.tracks.get('hat').cue.gain.value < 0.001
    );
    await p.waitForFunction(() => !mixMotion.sections.any());
    assert.equal((await snapshot()).effective, start.raw);
    for (const width of [1280, 880, 620, 400]) {
      await p.setViewportSize({ width, height: 760 });
      const overflow = await p.locator('#mrGroup').evaluate(el => el.scrollWidth - el.clientWidth);
      assert.ok(overflow <= 1, JSON.stringify({ width, overflow }));
      if (width === 400 && process.env.TRIPU_SCREEN)
        await p.locator('#modRack').screenshot({ path: process.env.TRIPU_SCREEN + '.small.png' });
    }
    await p.setViewportSize({ width: 1400, height: 870 });
    // Turn around partway through a long fade, then grab one fader.
    await p.selectOption('#mrBars', '4');
    await click('mrFade');
    await p.waitForFunction(() => R.tracks.get('hat').main.gain.value < 0.89);
    const reversal = await snapshot();
    await click('mrFade');
    const reverse = await snapshot();
    assert.ok(!reverse.down && Math.abs(reverse.level - reversal.level) < 0.11);
    await click('mrFade');
    await p.evaluate(() =>
      deckStrip(
        0,
        live.P.v.findIndex(v => v.name === 'hat'),
        'db',
        -5
      )
    );
    await p.waitForFunction(() => Math.abs(R.tracks.get('hat').main.gain.value - dbAmp(-5)) < 0.01);
    const one = await snapshot();
    assert.equal(one.effective, -5);
    assert.equal(one.down, true);
    await click('mrCue');
    await p.evaluate(() =>
      soloCue(
        0,
        live.P.v.findIndex(v => v.name === 'bass')
      )
    );
    await p.waitForFunction(
      () => R.tracks.get('hat').cue.gain.value < 0.001 && R.tracks.get('bass').cue.gain.value > 0.99
    );
    await p.keyboard.press('F8');
    await p.waitForFunction(() => $('takeShelf').querySelector('button'));
    const key = await p.evaluate(
      () =>
        1 +
        2 * (1 + Object.keys(deckLimits).length) +
        Object.keys(masterLimits).length +
        live.P.v.findIndex(v => v.name === 'kick') * 7
    );
    const changedTitle = await p.evaluate(() => {
      const first = live.origin;
      try {
        live.origin = { ...first };
        mixMotion.tick();
        return !mixMotion.sections.any() && mixStrip(0, 'kick', mix.kick).db === mix.kick.db;
      } finally {
        live.origin = first;
      }
    });
    assert.ok(changedTitle);
    // Advance the musical clock in isolation to check long ramps without a timer.
    const sweeps = await p.evaluate(() => {
      const real = atBeat,
        saved = routeMode;
      const v = live.P.v.find(v => v.name === 'hat'),
        groups = mixMotion.sections;
      const levels = [];
      try {
        for (const bars of [1, 4, 8, 16]) {
          atBeat = 32;
          groups.toggle(0, v, false, bars);
          atBeat += bars * 2;
          mixMotion.tick();
          const middle = groups.state(0, v).level;
          atBeat += bars * 2;
          mixMotion.tick();
          const end = groups.state(0, v).level;
          groups.toggle(0, v, false, bars);
          atBeat += bars * 4;
          mixMotion.tick();
          levels.push([middle, end, groups.state(0, v).level, !groups.any()]);
        }
        routeMode = 'main';
        groups.toggle(0, v, true);
        if (groups.any()) throw Error('CUE actif sans casque');
        return levels;
      } finally {
        routeMode = saved;
        atBeat = real;
        groups.clear();
      }
    });
    assert.deepEqual(sweeps, Array(4).fill([0.5, 0, 1, true]));
    await p.evaluate(() => stop(true));
    assert.ok(await p.evaluate(() => !mixMotion.sections.any() && !playing));
    await p.keyboard.press('Shift+F8');
    const [dl] = await Promise.all([p.waitForEvent('download'), click('takeExport')]);
    const take = JSON.parse(gunzipSync(await fs.readFile(await dl.path())));
    const db = take.bars.flatMap(row => [
      row[4][key],
      ...row[5].flatMap(change => change.flatMap((v, i) => (i % 2 === 1 && v === key ? [change[i + 1]] : [])))
    ]);
    assert.ok(
      db.includes(-60) && db.some(x => x < -0.5 && x > -40) && db.lastIndexOf(-60) < db.length - 1,
      JSON.stringify(db.slice(0, 16))
    );
    console.log('F8 · batterie', db.length, 'points, extrêmes', Math.min(...db), Math.max(...db));
    assert.deepEqual(errors, []);
    console.log(
      'OK · groupe au casque, départ et retour, reprise indépendante, changement de titre, pads MIDI simulés'
    );
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e.stack.slice(0, 500));
  process.exitCode = 1;
});
