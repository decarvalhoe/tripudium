// Chrome isolated from local and paid services. Exercise the UI and response ordering.
'use strict';
const assert = require('node:assert/strict'),
  { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [],
      direct = [],
      score = [];
    let wait = 0,
      inflight = 0,
      max = 0,
      hints = true;
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.stack.slice(0, 300));
    });
    p.setDefaultTimeout(10000);
    const pause = (ms) => new Promise((done) => setTimeout(done, ms));
    await p.route(/^http:\/\/127\.0\.0\.1:/, async (r) => {
      const req = r.request(),
        url = new URL(req.url()),
        headers = {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': 'Content-Type,X-Tripudium',
          'access-control-allow-methods': 'POST',
          'access-control-allow-private-network': 'true'
        };
      if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      const body = req.postDataJSON(),
        send = (json) => r.fulfill({ headers, json }).catch(() => {});
      if (url.pathname === '/local-models') return send({ session: 'local', hints, models: [{ id: 'qa:small' }] });
      if (url.pathname === '/models')
        return send({ session: 'cloud', live: true, models: [{ id: 'claude-test', label: 'Test' }] });
      max = Math.max(++inflight, max);
      const moves = Array.from({ length: 3 }, () => ({
        move: body.hint === 'Ancienne' ? 'drums' : 'rest',
        brief: 'deep'
      }));
      if (url.pathname === '/direct') {
        direct.push(body);
        if (wait) await pause(wait);
        inflight--;
        return send({ moves });
      }
      inflight--;
      score.push(body);
      if (body.prompt.includes('"moves"')) return send({ text: JSON.stringify({ moves }) });
      const t = JSON.parse(body.prompt.slice(body.prompt.lastIndexOf('{')));
      t.hook = [0, 1, 2, null, 0, null, 3, 4];
      t.chords = [0, 1, 2, 3];
      return send({ text: JSON.stringify(t) });
    });
    const home = process.argv.includes('--online')
      ? 'https://decarvalhoe.github.io/tripudium/'
      : pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    await p.goto(home + '?live=roDub');
    const c = (id) => p.click('#' + id),
      back = () => p.click('#lcDesk [data-close]');
    assert.equal(await p.isVisible('#aiLive'), false);
    await c('lcAgent');
    await c('pilotLocal');
    await c('localList');
    await c('localStart');
    await back();
    await c('takes');
    await c('takeRoll');
    await c('auto');
    await p.waitForFunction(() => playing && showRun?.flow.pilot?.plan.size === 3);
    const send = async (text, scope = 'once') => {
      await p.selectOption('#aiScope', scope);
      await p.fill('#aiHint', text);
      await p.press('#aiHint', 'Enter');
    };
    const ready = () =>
      p.waitForFunction(
        () => showRun?.flow.pilot?.plan.size === 3 && !showRun.flow.pilot.job && !showRun.flow.remote
      );
    const next = () =>
      p.evaluate(() => {
        worker?.terminate();
        clearInterval(timer);
        marks = [];
        const bar = Math.ceil(nextBar / 8) * 8;
        curBar = nextBar = bar;
        atBeat = bar * 4;
        mark = { ...mark, c: bar, t: R.x.currentTime };
        planSetBar(showRun, bar);
        nextBar = bar + 1;
      });
    assert.equal(direct.length, 1);
    assert.ok(!direct[0].hint);
    await p.focus('#aiHint');
    await p.keyboard.type('m m ');
    assert.equal(await p.inputValue('#aiHint'), 'm m ');
    await send('sk-ant-exemple');
    assert.equal(direct.length, 1);
    wait = 650;
    await send('Ancienne');
    await p.waitForFunction(() => !!showRun.flow.pilot.job);
    await send('Confidentiel A');
    await send('Confidentiel B');
    await ready();
    wait = 0;
    assert.equal(max, 1);
    assert.deepEqual(
      direct.map((d) => d.hint),
      [undefined, 'Ancienne', 'Confidentiel B']
    );
    assert.ok(
      await p.evaluate(
        () => !showRun.flow.pilot.hint && [...showRun.flow.pilot.plan.values()].every((q) => q.move === 'rest')
      )
    );
    assert.match(await p.innerText('#aiReport'), /Plan reçu/);
    await next();
    await next();
    await p.waitForFunction(() => !showRun.flow.pilot.job);
    assert.equal(direct.length, 4);
    assert.ok(!direct.at(-1).hint);
    await send('Confidentiel C', 'stay');
    await ready();
    await next();
    await next();
    await p.waitForFunction(() => !showRun.flow.pilot.job);
    assert.equal(direct.filter((d) => d.hint === 'Confidentiel C').length, 2);
    if (process.env.TRST) await p.screenshot({ path: path.join(process.env.TRST, 'prompt-wide.png') });
    for (const width of [1024, 680, 390, 1440]) {
      await p.setViewportSize({ width, height: 870 });
      await p.waitForTimeout(110);
      if (process.env.TRST && width === 390)
        await p.screenshot({ path: path.join(process.env.TRST, 'prompt-phone.png') });
      const dims = await p.evaluate(() =>
        ['aiLive', 'aiHint', 'aiSend'].map((id) => {
          const e = $(id),
            r = e.getBoundingClientRect();
          return [id, r.width, r.right, innerWidth, e.scrollWidth - e.clientWidth];
        })
      );
      assert.ok(
        dims.every(([, w, r, max]) => w > 20 && r <= max + 1),
        JSON.stringify(dims)
      );
    }
    await c('aiClear');
    assert.ok(await p.evaluate(() => !showRun.flow.pilot.hint && !showRun.flow.pilot.plan.size));
    await send('Confidentiel D', 'stay');
    await ready();
    await c('lcAgent');
    await c('lcDisable');
    assert.equal(await p.isVisible('#aiLive'), false);
    await c('pilotCloud');
    await p.selectOption('#lcBridge', 'duo');
    await c('lcConnect');
    await p.selectOption('#lcLimit', 'live');
    await c('lcEnable');
    await ready();
    await back();
    assert.equal(await p.inputValue('#aiHint'), '');
    assert.equal(await p.inputValue('#aiScope'), 'once');
    await send('Accords espacés', 'stay');
    await ready();
    assert.ok(score.at(-1).prompt.includes('Accords espacés'));
    assert.ok(score.every((s) => s.live && !s.prompt.includes('Confidentiel')));
    assert.ok(
      await p.evaluate(
        () =>
          !JSON.stringify(localStorage).includes('Confidentiel') &&
          !JSON.stringify(localStorage).includes('Accords espacés')
      )
    );
    await c('lcAgent');
    await c('lcDisable');
    hints = false;
    await c('pilotLocal');
    await c('localList');
    await c('localStart');
    await back();
    await p.waitForFunction(() => $('aiHint').disabled);
    await c('play');
    assert.equal(await p.isVisible('#aiLive'), false);
    const count = direct.length + score.length;
    await c('takes');
    await p.waitForSelector('#takeShelf button');
    const [file] = await Promise.all([p.waitForEvent('download'), c('takeExport')]);
    const data = require('node:zlib')
      .gunzipSync(await require('node:fs/promises').readFile(await file.path()))
      .toString();
    assert.ok(!/Confidentiel|Accords espacés|qa:small|claude-test|sk-ant/.test(data));
    await c('takeListen');
    await p.waitForFunction(() => codeTakes.playing && playing && mark);
    await c('play');
    assert.equal(direct.length + score.length, count);
    assert.deepEqual(errors, []);
    console.log(
      'OK · consignes ponctuelles, continues, obsolètes, effacement, mobile, relais ancien, isolation et arrêt'
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 800));
  process.exitCode = 1;
});
