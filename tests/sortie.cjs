// node tests/sortie.cjs [--online] · isolated profiles and an offline Ollama fixture
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const base = 'https://decarvalhoe.github.io/tripudium/';
const file = path.join(__dirname, '..', 'index.html');
const key = 'tripudium.stage.1',
  memory = 'tripudium.dj.memory.1';
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const errors = [],
      requests = [];
    async function makeContext() {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 880 }, serviceWorkers: 'block' });
      ctx.setDefaultTimeout(10000);
      ctx.on('page', (p) => p.on('pageerror', (e) => errors.push(e.message)));
      if (!process.argv.includes('--online'))
        await ctx.route(base + '**', (r) => r.fulfill({ path: file, contentType: 'text/html; charset=utf-8' }));
      await ctx.route(/^http:\/\/127\.0\.0\.1:/, (r) => {
        const req = r.request(),
          u = new URL(req.url()),
          headers = {
            'access-control-allow-origin': '*',
            'access-control-allow-headers': 'content-type,x-tripudium',
            'access-control-allow-methods': 'POST',
            'access-control-allow-private-network': 'true'
          };
        if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
        if (u.port !== '17854') {
          errors.push('Unexpected bridge');
          return r.abort();
        }
        requests.push(u.pathname);
        return r.fulfill({
          headers,
          json:
            u.pathname === '/local-models'
              ? { session: 'fixture-session', models: [{ id: 'fixture:9b' }] }
              : {
                  moves: [
                    { move: 'bass', brief: 'story' },
                    { move: 'hook', brief: 'peak' },
                    { move: 'rest', brief: 'deep' }
                  ]
                }
        });
      });
      return ctx;
    }
    const ctx = await makeContext(),
      main = await ctx.newPage();
    await main.goto(base + '?live=roDub');
    await main.evaluate(() => {
      scenes[0].name = 'STUDIO AVANT';
      saveNow();
    });
    await main.evaluate(
      (m) =>
        localStorage.setItem(
          m,
          JSON.stringify([
            {
              voice: 'bass',
              title: 'Test',
              style: 'roDub',
              reason: 'exact',
              raw: 'bass "~"',
              good: false,
              note: 'privé',
              id: 'original',
              side: 0,
              grid: []
            }
          ])
        ),
      memory
    );
    const p = await ctx.newPage();
    await p.goto(base + '?tuto=1');
    await p.click('#tourExit');
    assert.ok(await p.isVisible('#leavePractice'));
    assert.equal(await p.evaluate(() => duo.refusals('roDub').count), 0);
    await p.click('#lcAgent');
    await p.click('#pilotLocal');
    await p.click('#localList');
    await p.click('#localStart');
    await p.click('#lcDesk [data-close]');
    await p.click('#auto');
    await p.waitForFunction(
      () => isDirecting() && playing && showRun.flow.pilot?.plan.size && Math.max(...peaks) > 0.001
    );
    await p.click('#lcAgent');
    await p.click('#pilotReject');
    await p.click('#lcDesk [data-close]');
    await p.evaluate(() => {
      scenes[0].name = 'SET ACTUEL';
      $('practiceKeep').addEventListener(
        'click',
        () => {
          window.savedRef = [showRun, showRun.flow.pilot, R.x, live.P, deckB.P];
        },
        { capture: true, once: true }
      );
    });
    const before = await p.evaluate(() => ({ ...localStorage }));
    await p.click('#leavePractice');
    assert.ok(await p.isVisible('#practicePrevious'));
    await p.click('#exitPractice .actions [data-close]');
    assert.deepEqual(await p.evaluate(() => ({ ...localStorage })), before);
    assert.ok(await p.evaluate(() => practice && !canSave));
    await p.click('#leavePractice');
    await p.click('#practiceKeep');
    assert.ok(await p.isHidden('#exitPractice'), await p.locator('#practiceError').textContent());
    assert.equal(p.url(), base);
    const state = await p.evaluate(
      ([key, memory]) => ({
        active: playing && isDirecting() && canSave && !temporaryStudio && !practice && R.x.state === 'running',
        same: window.savedRef.map((ref, i) => ref === [showRun, showRun.flow.pilot, R.x, live.P, deckB.P][i]),
        model: showRun.flow.pilot?.model,
        hidden: $('sharedNotice').hidden,
        choices: JSON.parse(localStorage.getItem(memory)).length,
        saved: JSON.parse(localStorage.getItem(key)).scenes[0].name,
        original: JSON.parse(localStorage.getItem(key + '.before-practice')).scenes[0].name,
        private: !JSON.stringify(localStorage).includes('fixture-session')
      }),
      [key, memory]
    );
    assert.deepEqual(state, {
      active: true,
      same: [true, true, true, true, true],
      model: 'fixture:9b',
      hidden: true,
      choices: 2,
      saved: 'SET ACTUEL',
      original: 'STUDIO AVANT',
      private: true
    });
    assert.deepEqual(requests, ['/local-models', '/direct']);
    await main.waitForFunction(() => !canSave, undefined, { polling: 100, timeout: 2000 });
    await main.close();
    await p.click('#menu');
    assert.ok((await p.isHidden('#sessionLeave')) && (await p.isVisible('#previousStudio')));
    await p.reload();
    assert.ok(
      await p.evaluate(
        () =>
          !playing && canSave && !practice && scenes[0].name === 'SET ACTUEL' && duo.refusals('roDub').count === 2
      )
    );
    assert.ok(await p.isHidden('#firstMix'));
    assert.equal(requests.length, 2);
    console.log('OK · même audio, agent, deux platines, sauvegarde, fusion des refus, studio précédent protégé');
    await ctx.close();
    const phone = await makeContext(),
      q = await phone.newPage();
    await q.goto(base + '?tuto=1');
    await q.setViewportSize({ width: 320, height: 650 });
    await q.click('#tourExit');
    assert.ok(
      await q.locator('#leavePractice').evaluate((b) => {
        const r = b.getBoundingClientRect();
        return (
          r.x >= 0 &&
          r.right <= innerWidth &&
          b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        );
      })
    );
    await q.click('#menu');
    await q.click('#sessionLeave');
    assert.ok(await q.isHidden('#practicePrevious'));
    assert.ok(await q.locator('#exitPractice').evaluate((d) => d.scrollWidth <= d.clientWidth + 1));
    await q.click('#practiceKeep');
    assert.ok(await q.evaluate(() => !practice && canSave && !playing && !document.querySelector('dialog[open]')));
    await q.reload();
    assert.ok(await q.isHidden('#firstMix'));
    await q.goto(base + '?live=roDub&set=128.deep.541');
    assert.ok((await q.isHidden('#leavePractice')) && (await q.isVisible('#sharedLaunch')));
    await q.goto(base + '?tuto=1');
    await q.click('#tourExit');
    await q.click('#leavePractice');
    const saved = await q.evaluate(() => ({ ...localStorage }));
    await q.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === SESSION_KEY) throw Error('quota');
        return original.call(this, k, v);
      };
    });
    await q.click('#practiceKeep');
    assert.ok(await q.isVisible('#practiceError'));
    assert.ok(await q.evaluate(() => practice && !canSave && location.search.includes('tuto=1')));
    assert.deepEqual(await q.evaluate(() => ({ ...localStorage })), saved);
    const [normal] = await Promise.all([q.waitForEvent('popup'), q.click('#exitPractice a')]);
    await normal.waitForLoadState('load');
    assert.ok(
      await normal.evaluate(() => !practice && !temporaryStudio && canSave && !playing && $('firstMix').hidden)
    );
    assert.deepEqual(errors, []);
    console.log('OK · sortie sur mobile, isolement du partage, échec de stockage et ouverture séparée du studio');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 1100));
  process.exitCode = 1;
});
