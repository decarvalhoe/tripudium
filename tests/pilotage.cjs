// Node + Playwright. All loopback traffic is intercepted, including the paid bridge.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    const errors = [],
      calls = [];
    const memory = 'tripudium.dj.memory.1';
    let fault = false,
      delay = false;
    p.on('pageerror', (e) => errors.push(e.stack?.slice(0,550)));
    p.setDefaultTimeout(12000);
    const moves = [
      { move: 'drums', brief: 'peak' },
      { move: 'bass', brief: 'deep' },
      { move: 'hook', brief: 'story' }
    ];
    await p.route(/^http:\/\/127\.0\.0\.1:/, async (r) => {
      const req = r.request(),
        url = new URL(req.url());
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST',
        'access-control-allow-headers': 'Content-Type,X-Tripudium',
        'access-control-allow-private-network': 'true'
      };
      if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      const body = req.postDataJSON();
      calls.push({ body, port: url.port, path: url.pathname });
      const send = async (json, status = 200) => r.fulfill({ headers, json, status }).catch(() => {});
      if (url.pathname === '/local-models')
        return send({ session: 'only-local', models: [{ id: 'qa:one' }, { id: 'qa:two' }] });
      if (url.pathname === '/models')
        return send({ session: 'only-cloud', models: [{ id: 'claude-test', label: 'Test' }], live: true });
      if (url.pathname === '/direct') {
        assert.equal(req.headers()['x-tripudium'], 'only-local');
        if (delay) await new Promise((ok) => setTimeout(ok, 480));
        return fault ? send({}, 503) : send({ moves });
      }
      assert.equal(url.port, '17852');
      assert.equal(req.headers()['x-tripudium'], 'only-cloud');
      assert.equal(body.live, true);
      if (body.prompt.includes('"moves"')) return send({ text: JSON.stringify({ moves }) });
      const t = JSON.parse(body.prompt.slice(body.prompt.lastIndexOf('{')));
      t.chords = [0, 1, 2, 3];
      t.hook = [0, 1, 2, null, 0, null, 3, 4];
      return send({ text: JSON.stringify(t) });
    });
    await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=roDub');
    const click = (id) => p.click('#' + id);
    const back = () => p.click('#lcDesk [data-close]');
    const start = async () => {
      await click('auto');
      await p.waitForFunction(() => isDirecting() && playing && showRun.flow.history.length);
    };
    await click('lcAgent');
    await click('pilotLocal');
    assert.equal(calls.length, 0);
    await click('localList');
    await p.selectOption('#localModel', 'qa:two');
    await click('localStart');
    assert.equal(calls.length, 1);
    await back();
    await start();
    await p.waitForFunction(() => showRun.flow.pilot?.plan.size === 3);
    await click('lcAgent');
    assert.equal(calls[1].body.model, 'qa:two');
    assert.equal(calls[1].port, '17854');
    assert.equal(calls[1].body.cues.length, 3);
    assert.match(calls[1].body.guide, /degrés/);
    const first = await p.evaluate(() => [...showRun.flow.pilot.plan.values()][0]);
    const unchanged = await p.evaluate(() => live.code);
    await click('pilotReject');
    assert.equal(await p.evaluate(() => live.code), unchanged);
    await click('pilotMemory');
    await p.selectOption('#memWhy', 'repeat');
    await p.fill('#memNote', 'CommentairePerso');
    await p.evaluate(() => $('memForm').requestSubmit());
    assert.equal(await p.evaluate(() => duo.refusals('roDub').count), 1);
    assert.equal(await p.evaluate(() => duo.refusals('house').count), 0);
    assert.ok(await p.evaluate((q) => duo.refusals('roDub').blocked(q.part).includes(q.move), first));
    await click('lcDisable');
    await click('pilotLocal');
    await click('localStart');
    await p.waitForFunction(() => showRun.flow.pilot?.plan.size);
    assert.equal(calls.at(-1).body.refusals[0][1], 'repeat');
    assert.ok(calls.at(-1).body.cues[0][2].includes(first.move));
    assert.equal(await p.evaluate((q) => showRun.flow.pilot.plan.has(q.bar), first), false);
    await back();
    await click('lcCues [data-lc="drums"]');
    assert.equal(
      await p.evaluate(() => {
        const r = showRun,
          c = r.flow.directive.at,
          e = locateSet(r, c).item;
        return liveLab.score(r, e, c, false).P.liveInfo.used;
      }),
      'drums'
    );
    await click('lcAgent');
    await click('lcDisable');
    await p.reload();
    await p.waitForSelector('#lcStyle');
    assert.equal(await p.evaluate(() => duo.refusals('roDub').count), 1);
    assert.equal(calls.length, 3);
    await start();
    await click('lcAgent');
    await click('pilotLocal');
    await click('localList');
    await p.waitForFunction(() => $('localModel').value === 'qa:two');
    fault = true;
    await click('localStart');
    await p.waitForFunction(() => showRun.flow.pilot?.error);
    assert.equal(await p.evaluate(() => isDirecting() && playing && duo.refusals('roDub').count === 1), true);
    await click('lcDisable');
    fault = false;
    delay = true;
    await click('pilotLocal');
    await click('localStart');
    await p.waitForFunction(() => showRun.flow.pilot?.job != null);
    await click('lcDisable');
    await p.waitForTimeout(550);
    assert.equal(await p.evaluate(() => !!showRun.flow.pilot), false);
    assert.ok(calls.every((c) => c.port === '17854'));
    console.log(
      'OK · activation explicite, modèle, silence réseau, refus, priorité du DJ, panne, annulation et persistance'
    );
    await click('pilotCloud');
    await p.selectOption('#lcBridge', 'duo');
    await click('lcConnect');
    await p.selectOption('#lcLimit', 'live');
    const before = await p.evaluate(() => JSON.stringify(showRun.entries[1].recipe));
    const quoteMatches = () => p.evaluate(() => {
      const target = showRun.entries[2], entry = showRun.entries[1];
      const notes = h => h.filter(v=>v!=null).slice(0,2);
      const reference = notes(entry.subject).slice(0,notes(target.recipe.hook).length);
      return target.role===2 && reference.length>0 && notes(target.recipe.hook).join()===reference.join() &&
        target.recipe.hook.join()===showRun.list.tracks[target.index].hook.join();
    });
    await click('lcEnable');
    await p.waitForFunction(() => showRun.entries[1].external);
    assert.equal(await p.evaluate(() => showRun.flow.pilot.kind), 'cloud');
    assert.equal(await quoteMatches(), true, 'réponse au thème retenu');
    await click('pilotNoTheme');
    assert.equal(await p.evaluate(() => JSON.stringify(showRun.entries[1].recipe)), before);
    assert.equal(await quoteMatches(), true, 'rappel restauré après le veto');
    assert.equal(await p.evaluate(() => duo.refusals('roDub').count), 2);
    await click('lcDisable');
    await click('pilotCloud');
    await p.selectOption('#lcLimit', 'live');
    await click('lcEnable');
    await p.waitForFunction(() => showRun.flow.message.includes('déjà refusé'));
    assert.equal(await p.evaluate(() => showRun.entries.some((e) => e.external)), false);
    // Advance the planning clock independently of the real sound card.
    await p.evaluate(() => {
      worker?.terminate();
      clearInterval(timer);
    });
    for (let i = 1; i <= 60; i++) {
      await p.evaluate((i) => {
        const bar = i * 8;
        curBar = nextBar = bar;
        atBeat = bar * 4;
        if (mark) mark = { ...mark, c: bar, t: R.x.currentTime };
        marks = [];
        planSetBar(showRun, bar);
        nextBar = bar + 1;
      }, i);
      await p.waitForFunction(() => !showRun.flow.pilot?.job && !showRun.flow.remote);
    }
    assert.ok(calls.filter((c) => c.path === '/score').length > 8);
    assert.ok(calls.some((c) => c.body.prompt?.includes('repeat')));
    assert.ok(!JSON.stringify(calls).includes('CommentairePerso'));
    assert.ok(!(await p.evaluate(() => JSON.stringify(localStorage).includes('only-cloud'))));
    await p.evaluate(() => takeControl('test'));
    assert.ok(
      await p.evaluate(() => !showRun.flow.pilot && !showRun.flow.remote && !showRun.flow.requests && playing)
    );
    assert.equal(await p.locator('#lcLimit').inputValue(), '1');
    const count = calls.length;
    await p.reload();
    await p.waitForSelector('#lcStyle');
    assert.equal(calls.length, count);
    assert.ok(
      await p.evaluate(
        (memory) => JSON.parse(localStorage.getItem(memory)).some((x) => x.decision?.move === 'theme'),
        memory
      )
    );
    await click('lcAgent');
    await click('pilotMemory');
    await click('memForget');
    assert.equal(await p.evaluate(() => duo.refusals('roDub').count), 1);
    assert.equal(await p.inputValue('#memScope'), 'here');
    await click('memReset');
    await click('memCancel');
    assert.equal(await p.evaluate(() => duo.refusals('roDub').count), 1);
    await click('memReset');
    await click('memReset');
    assert.equal(await p.evaluate(() => duo.refusals('roDub').count), 0);
    assert.deepEqual(errors, []);
    console.log(
      'OK · Claude simulé en continu, thème réversible, veto, aucun commentaire envoyé, arrêt et oubli ciblé'
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(
    String(e).slice(0, 500),
    e.stack.split('\n').find((s) => s.includes('pilotage.cjs'))
  );
  process.exitCode = 1;
});
