'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { music, output } = require('../src/abonnements.cjs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage({ viewport: { width: 1400, height: 910 } }),
      errors = [],
      calls = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(15000);
    const moves = ['bass', 'keep', 'rest'].map((move) => ({ move, brief: 'deep' }));
    await p.route(/^https?:/, async (r) => {
      const req = r.request(),
        url = new URL(req.url());
      if (url.port !== '17854') return r.abort();
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST',
        'access-control-allow-headers': 'Content-Type,X-Tripudium',
        'access-control-allow-private-network': 'true'
      };
      if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      if (url.pathname === '/local-models')
        return r.fulfill({ headers, json: { session: 'qa', models: [{ id: 'demo' }] } });
      calls.push(req.postDataJSON());
      return r.fulfill({ headers, json: { moves, touch: 1 } });
    });
    await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=acidTek&set=128.peak.141425');
    const read = () => p.evaluate(() => TripudiumLive.inspect('A'));
    assert.equal((await read()).access, 'observe');
    const check = await p.evaluate(() => {
      const a = TripudiumLive.check('bpm 120\nkick "x*4"\nacid "a3 ~ a4 ~"', 2);
      const err = TripudiumLive.check('bpm 140\n// bad\nnope "x"');
      const b = TripudiumLive.inspect('B');
      return [a.attacks, a.events[0].column, a.events[1].midi, err.error.line, b.deck, b.access];
    });
    assert.deepEqual(check, [12, 7, 57, 3, 'B', 'observe']);
    await p.click('#auto');
    await p.waitForFunction(() => playing && isDirecting() && live.origin && showRun.flow.history.length);
    const grant = (mode) => p.selectOption('#duetMode0', mode);
    await p.click('#lcAgent');
    await p.click('#duetDesk > summary');
    await grant('suggest');
    await p.click('#duetTry0');
    const before = await read();
    assert.equal(before.pending.status, 'waiting');
    await p.click('#duetYes0');
    const q = (await read()).pending;
    assert.equal(q.status, 'ready');
    await p.waitForFunction(() => !TripudiumLive.inspect('A').pending);
    await p.waitForFunction(q=>TripudiumLive.inspect('A').recent.some(n=>n.bar>=q.bar && n.voice===q.voice),q);
    const applied = await read();
    assert.ok(applied.recent.length<=64);
    assert.ok(applied.recent.some(n=>n.voice===q.voice && n.bar===q.bar && n.controls[q.param]===q.to));
    assert.equal(await p.evaluate(()=>TripudiumLive.inspect('B').recent.length),0);
    const find = (s, q) => s.score.voices.find((v) => v.name === q.voice).controls.find((t) => t.param === q.param);
    assert.equal(find(applied, q).owner, 'agent', applied.status);
    assert.notEqual(find(applied, q).effective, find(applied, q).written);
    await grant('observe');
    assert.equal(find(await read(), q).owner, 'score');
    await grant('direct');
    await p.click('#duetTry0');
    const touch = (await read()).pending;
    await p.click('#lcDesk [data-close]');
    const intervene = async (touch) =>
      p.evaluate((q) => {
        modSurface.open(0, q.voice);
        const node = $('mrDials').querySelector('[data-key="' + q.param + '"] .knobFace');
        node.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
      }, touch);
    await intervene(touch);
    assert.equal(find(await read(), touch).owner, 'dj');
    await p.waitForFunction(() => !TripudiumLive.inspect('A').pending);
    const interrupted = await read();
    assert.equal(find(interrupted, touch).owner, 'dj');
    assert.match(interrupted.status, /main du DJ/);
    assert.equal(await p.evaluate(() => playing && isDirecting()), true);
    await p.click('#lcAgent');
    await p.click('#pilotLocal');
    await p.click('#localList');
    await p.click('#localStart');
    await p.waitForFunction(() => showRun.flow.pilot?.plan.size === 3);
    const s = await read(),
      data = calls.at(-1);
    assert.ok(data.duet, JSON.stringify(Object.keys(data)));
    assert.equal(s.history.at(-1).status, 'ready');
    assert.ok(s.history.some((h) => h.status === 'held_by_dj'));
    assert.ok(data.duet.hands.some(([name, key]) => name === touch.voice && key === touch.param));
    assert.ok(!data.duet.choices.some(([name, key]) => name === touch.voice && key === touch.param));
    assert.equal(s.pending?.voice, data.duet.choices[0][0], s.status);
    assert.ok(!JSON.stringify(data.duet).includes('raw'));
    assert.ok(data.duet.played.some(([name,n])=>name==='kick'&&n>0));
    assert.ok(data.duet.played.every(v=>v.length===2 && typeof v[1]==='number'));
    const task = music(data, false);
    assert.equal(output({ moves, touch: 1 }, task).touch, 1);
    assert.equal(output({ moves, touch: 999 }, task).touch, 0);
    assert.throws(() => music({ ...data, duet: { ...data.duet, choices: [['kick', 'master', 0, 100]] } }));
    await grant('observe');
    assert.equal((await read()).pending, null);
    // A proposal must not travel to another title or survive a revoked grant.
    await grant('direct');
    const cases = await p.evaluate(() => {
      const a = modSurface.agreement,
        run = showRun,
        pilot = run.flow.pilot;
      const order = [...pilot.plan.values()][0];
      const menu = a.options(run, pilot, order);
      const first = a.propose(menu, 1, order);
      const same = a.propose(menu, 1, order);
      const wrong = a.land(order.bar, 0, { ...live, origin: {} });
      const late = a.options(run, pilot, order);
      a.propose(late, 1, order);
      const missed = a.land(order.bar + 1, 0, live);
      const stale = a.options(run, pilot, order);
      a.reset();
      const expired = a.propose(stale, 1, order);
      return [same.id === first.id, wrong.status, missed.status, expired.status, TripudiumLive.inspect('A').pending];
    });
    assert.deepEqual(cases, [true, 'title_changed', 'late', 'revoked', null]);
    await p.keyboard.press('Shift+Escape');
    assert.deepEqual(errors, []);
    console.log(
      'OK · partition, A/B, proposition, programmation, révocation, priorité du DJ, relais simulé',
      s.pending
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
