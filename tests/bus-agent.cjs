// node tests/bus-agent.cjs — real audio clock with a muted isolated Chrome, no device.
'use strict';
const assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url'),
  { gunzipSync } = require('node:zlib');
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await b.newPage({ viewport: { width: 1460, height: 1000 } }),
      errors = [];
    p.on('pageerror', e => errors.push(e.message.slice(0, 180)));
    p.setDefaultTimeout(11000);
    await p.route(/^https?:/, r => r.abort());
    await p.goto(
      pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=acidTek&set=128.peak.141425'
    );
    const read = (deck = 'A') => p.evaluate(deck => TripudiumLive.request({ op: 'knobs.read', deck }), deck);
    const play = async (a, paths, bars = 4) =>
      p.evaluate(
        ({ a, paths, bars }) => {
          const { session, title, token, revision, deck } = a;
          return TripudiumLive.request({
            op: 'knobs.play',
            session,
            title,
            token,
            revision,
            deck,
            paths,
            bars
          });
        },
        { a, paths, bars }
      );
    const find = (a, name, key) => a.knobs.findIndex(([v, k]) => name === v && key === k) + 1;
    const stats = () =>
      p.evaluate(() => ({
        raw: [mix.hat?.echo ?? 0, consoleMix[0].mid, sound.feedback, sound.time],
        view: [mixStrip(0, 'hat', mix.hat).echo, mixDeck(0).mid, mixMaster().feedback, mixMaster().time],
        graph: [
          R.tracks.get('hat').echo.gain.value,
          R.mid.gain.value,
          R.feedback[0].gain.value,
          R.taps[0].delayTime.value
        ],
        cue: [R.pfl.gain.value, R.tracks.get('hat').cue.gain.value, consoleMix[0].cue, phones, blend],
        playing,
        active: isDirecting()
      }));
    await p.click('#auto');
    await p.waitForFunction(
      () => playing && isDirecting() && curBar >= 0 && live.origin && R.tracks.get('hat')
    );
    await p.keyboard.press('F8');
    assert.equal(await p.getAttribute('#stTake', 'aria-pressed'), 'true');
    await p.click('#lcAgent');
    await p.click('#duetDesk > summary');
    await p.selectOption('#duetMode0', 'direct');
    let a = await read();
    assert.ok(!a.mix.bus && !a.mix.effects && !find(a, 'hat', 'busecho'));
    await p.check('#mixGrant0');
    await p.selectOption('#fxGrant', 'A');
    assert.equal((await play(a, [[1, 10]])).error.reason, 'stale');
    a = await read();
    assert.ok(a.mix.bus && a.mix.effects);
    assert.ok(
      a.mix.groups.kit.includes('hat') && a.mix.groups.lowend.includes('bass'),
      JSON.stringify(a.mix)
    );
    assert.ok(
      !a.knobs.some(([n, k]) => ['cue', 'on', 'mute', 'solo', 'volume', 'cross'].includes(k)),
      JSON.stringify(a.knobs)
    );
    const addr = (name, key) => find(a, name, key);
    const echo = addr('hat', 'busecho'),
      pan = addr('hat', 'buspan'),
      kit = addr('kit', 'grouppan'),
      eq = addr('deck', 'mid'),
      fx = addr('master', 'feedback'),
      time = addr('master', 'time');
    assert.ok([echo, pan, kit, eq, fx, time].every(Boolean), JSON.stringify(a.knobs));
    assert.equal(
      (
        await play(a, [
          [kit, 10],
          [pan, -12]
        ])
      ).error.reason,
      'paths'
    );
    assert.equal((await read('B')).mix.effects, false);
    const start = await stats();
    const result = await play(
      a,
      [
        [echo, 20, 20],
        [kit, 10, 10],
        [eq, -10, -10],
        [fx, 18, 18],
        [time, -40, -40]
      ],
      2
    );
    assert.equal(result.status, 'applied', JSON.stringify(result));
    assert.ok(result.paths.filter(([, k]) => k === 'buspan').length > 1);
    await p.waitForFunction(
      () =>
        R.tracks.get('hat').echo.gain.value > 0.12 && R.mid.gain.value < -1 && R.feedback[0].gain.value > 0.47
    );
    const mid = await stats();
    assert.deepEqual(start.raw, mid.raw);
    assert.deepEqual(start.cue, mid.cue);
    assert.notEqual(mid.view[3], mid.raw[3]);
    assert.ok([0.25, 0.5, 0.75, 1].includes(mid.view[3]));
    console.log('Audio', mid);
    await p.evaluate(() => {
      setDeck(0, 'mid', -1.91);
      deckStrip(
        0,
        live.P.v.findIndex(v => v.name === 'hat'),
        'pan',
        -0.3
      );
    });
    const partial = await stats();
    assert.ok(partial.active && partial.playing);
    assert.equal(partial.view[1], -1.91);
    assert.ok(partial.view[2] > 0.47);
    assert.equal((await play(a, [[eq, 5]])).error.reason, 'held_by_dj');
    a = await read();
    assert.equal(find(a, 'hat', 'buspan'), 0);
    assert.equal(find(a, 'deck', 'mid'), 0);
    assert.equal(find(a, 'hat', 'busecho') > 0, true);
    await p.waitForFunction(
      () => mixMaster().feedback === sound.feedback && mixStrip(0, 'hat', mix.hat).echo === mix.hat.echo
    );
    const end = await stats();
    assert.deepEqual(end.view, end.raw);
    assert.deepEqual(start.cue, end.cue);
    assert.equal(await p.evaluate(() => mix.hat.pan), -0.3);
    await p.click('#mixBack0');
    a = await read();
    assert.ok(find(a, 'deck', 'mid'));

    await p.selectOption('#duetMode1', 'direct');
    await p.selectOption('#fxGrant', 'B');
    assert.ok(!(await read()).mix.effects && (await read('B')).mix.effects);
    await p.uncheck('#mixGrant0');
    assert.ok(!(await read()).mix.bus);
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !$('lcDesk').open);
    await p.waitForFunction(() => curBar >= 3);
    await p.keyboard.press('F8');
    await p.waitForFunction(() => $('takeShelf').querySelector('button'));
    await p.evaluate(() => modSurface.open(0, 'hat'));
    await p.click('#mrBus');
    await p.selectOption('#mrTeam', 'texture');
    await p.evaluate(() => $('mixGrant0').click());
    assert.ok((await read()).mix.groups.texture.includes('hat'));
    await p.keyboard.press('Shift+Escape');
    await p.keyboard.press('Shift+F8');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#takeExport')]);
    const take = JSON.parse(gunzipSync(await fs.readFile(await dl.path())));
    const indices = await p.evaluate(() => ({
      fx: 1 + 2 * (1 + Object.keys(deckLimits).length) + Object.keys(masterLimits).indexOf('feedback'),
      echo:
        1 +
        2 * (1 + Object.keys(deckLimits).length) +
        Object.keys(masterLimits).length +
        live.P.v.findIndex(v => v.name === 'hat') * 7 +
        5
    }));
    const max = k =>
      Math.max(
        ...take.bars.flatMap(row => [
          row[4][k],
          ...row[5].flatMap(change =>
            change.flatMap((v, i) => (i % 2 === 1 && v === k ? [change[i + 1]] : []))
          )
        ])
      );
    assert.ok(max(indices.fx) > 0.47 && max(indices.echo) > 0.12, JSON.stringify(indices));
    console.log('F8', take.bars.length, 'mesures · retours et envois', max(indices.fx), max(indices.echo));
    assert.deepEqual(errors, []);
    console.log('OK · groupes, mix, FX, mandat unique, reprise par réglage, CUE et F8');
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e.stack.slice(0, 730));
  process.exitCode = 1;
});
