// No real accounts, CLI commands or paid providers. Real popup, loopback and Chrome.
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs'),
  { once } = require('node:events');
const { createServer, music, output } = require('../src/abonnements.cjs');
const base = 'https://decarvalhoe.github.io/tripudium/';
const calls = [],
  errors = [],
  unexpected = [];
let fault = 0,
  hold = false,
  aborted = 0,
  models = 0;
const fixture = {
  async list() {
    models++;
    return [
      { client: 'codex', models: [{ id: 'qa-one', preferred: true }, { id: 'qa-two' }] },
      { client: 'claude', models: [{ id: 'sonnet', preferred: true }] }
    ];
  },
  async perform({ client, model, task }, signal) {
    calls.push({ client, model, data: task.data });
    if (hold)
      await new Promise((_, no) =>
        signal.addEventListener(
          'abort',
          () => {
            aborted++;
            no(Error());
          },
          { once: true }
        )
      );
    if (fault) throw Object.assign(Error(), { status: fault });
    if (task.data.transitions) {
      return {
        chords: [0, 1, 2, 3],
        hook: [0, 1, 2, null, 0, null, 3, 4],
        blend: task.data.transitions[0],
        private: 'never'
      };
    }
    return { moves: ['rest', 'bass', 'drums'].map((move) => ({ move, brief: 'deep', private: 'never' })) };
  }
};
async function test() {
  const server = createServer(fixture).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const companion = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const context = await browser.newContext({ viewport: { width: 1370, height: 930 } });
    await context.grantPermissions(['local-network-access'], { origin: new URL(base).origin });
    const p = await context.newPage();
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.stack.slice(0, 230));
    });
    p.setDefaultTimeout(8500);
    const html = fs
      .readFileSync(path.join(__dirname, '../index.html'), 'utf8')
      .replace('http://127.0.0.1:17855', companion);
    await p.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(companion + '/')) return route.continue();
      if (url === 'http://127.0.0.1:17856/start') {
        assert.equal(route.request().method(), 'POST');
        assert.equal(route.request().postData(), '{}');
        return route.fulfill({ json: {launcher:1, subscriptions:true}, headers:{'Access-Control-Allow-Origin':new URL(base).origin} });
      }
      if (url.startsWith(base)) return route.fulfill({ body: html, contentType: 'text/html; charset=utf-8' });
      if (url.startsWith('http')) unexpected.push(new URL(url).hostname);
      return route.abort();
    });
    const c = (id) => p.click('#' + id),
      back = () => p.click('#lcDesk [data-close]');
    const opened = async () => {
      const [q] = await Promise.all([p.waitForEvent('popup'), c('subConnect')]);
      q.setDefaultTimeout(5500);
      return q;
    };
    const ready = () =>
      p.waitForFunction(
        () => showRun?.flow.pilot?.plan.size > 0 && !showRun.flow.pilot.job && !showRun.flow.remote
      );
    const shot = async (id, file) => {
      if (process.env.TRST) await p.locator('#' + id).screenshot({ path: path.join(process.env.TRST, file) });
    };
    await p.goto(base + '?live=roDub');
    await c('lcAgent');
    await c('pilotSub');
    assert.equal(calls.length, 0);
    assert.equal(models, 0);
    let q = await opened();
    await q.click('#no');
    await p.waitForFunction(() => $('subMsg').textContent.includes('annulée'));
    assert.equal(models, 0);
    q = await opened();
    await q.click('#yes');
    try {
      await p.waitForSelector('#subOptions');
    } catch (e) {
      console.log(await p.innerText('#subMsg'));
      throw e;
    }
    await shot('lcDesk', 'subDesk.png');
    assert.equal(models, 1);
    assert.equal(calls.length, 0);
    await p.selectOption('#subModel', 'qa-two');
    await c('subStart');
    await back();
    await c('auto');
    await p.waitForFunction(() => playing && showRun?.flow?.pilot?.kind === 'sub' && !!mark);
    assert.equal(calls.length, 0);
    assert.ok(await p.isDisabled('#aiScope option[value="stay"]'));
    await p.fill('#aiHint', 'Respiration test');
    await p.press('#aiHint', 'Enter');
    await ready();
    assert.equal(calls.length, 1);
    assert.equal(calls[0].client, 'codex');
    assert.equal(calls[0].model, 'qa-two');
    assert.equal(calls[0].data.hint, 'Respiration test');
    const advance = () =>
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
    for (let i = 0; i < 5; i++) await advance();
    assert.equal(calls.length, 1);
    await c('lcAgent');
    await p.selectOption('#subAccount', 'claude');
    await p.selectOption('#subMode', 'themes');
    await shot('lcDesk', 'subDeskTheme.png');
    await c('subStart');
    try {
      await p.waitForFunction(() => showRun?.entries.some((e) => e.external));
    } catch (e) {
      console.log('theme', calls.length, await p.innerText('#pilotStatus'));
      throw e;
    }
    await ready();
    assert.equal(calls.length, 3);
    assert.ok(calls.slice(1).every((c) => c.client === 'claude' && c.model === 'sonnet' && !c.data.hint));
    assert.ok(calls[2].data.transitions.length);
    assert.match(await p.innerText('#pilotHead'), /Claude Code/);
    await c('pilotNoTheme');
    assert.ok(await p.evaluate(() => !showRun.entries.some((e) => e.external)));
    await back();
    await p.selectOption('#aiScope', 'stay');
    await p.fill('#aiHint', 'Reste deep');
    await p.press('#aiHint', 'Enter');
    await ready();
    await advance();
    await advance();
    await p.waitForFunction(() => !showRun.flow.pilot.job);
    assert.equal(calls.at(-1).data.hint, 'Reste deep');
    assert.ok(!(await p.evaluate(() => showRun.flow.billed)));
    fault = 429;
    await p.fill('#aiHint', 'Pause');
    await p.press('#aiHint', 'Enter');
    await p.waitForFunction(() => showRun.flow.pilot.error.includes('Limite'));
    const exhausted = calls.length;
    await advance();
    await advance();
    await advance();
    assert.equal(calls.length, exhausted);
    assert.ok(await p.evaluate(() => playing));
    fault = 0;
    hold = true;
    await p.fill('#aiHint', 'Nouveau plan');
    await p.press('#aiHint', 'Enter');
    await p.waitForTimeout(300);
    await p.keyboard.press('m');
    await p.waitForFunction(() => !showRun.flow.pilot && playing);
    await p.waitForTimeout(200);
    assert.equal(aborted, 1);
    await c('play');
    await c('lcAgent');
    await c('pilotSub');
    await p.setViewportSize({ width: 390, height: 840 });
    await shot('lcDesk', 'subDeskPhone.png');
    assert.ok(
      await p.evaluate(
        () =>
          $('lcDesk').scrollWidth <= $('lcDesk').clientWidth + 1 &&
          $('subPane').scrollWidth <= $('subPane').clientWidth + 1
      )
    );
    await c('subOff');
    assert.ok(await p.isHidden('#subOptions'));
    assert.ok(!(await p.evaluate(() => /Respiration test|Reste deep|qa-two/.test(JSON.stringify(localStorage)))));
    assert.deepEqual(errors, []);
    assert.deepEqual(unexpected, []);
    console.log(
      'OK · autorisation, demande unique, direction continue, thème réversible, modèles, refus, quota, M, déconnexion et mobile'
    );
    const original = calls[0].data;
    assert.match(original.guide, /degrés/);
    assert.equal(music(original, false).data.guide, original.guide);
    assert.throws(() => music({ ...original, guide: 'x'.repeat(221) }, false));
    assert.throws(() => music({ ...original, guide: 'bad\nline' }, false));
    const task = music({ ...original, junk: 'secret', prompt: 'secret' }, false);
    assert.ok(!JSON.stringify(task.data).includes('secret'));
    assert.throws(() => music({ ...original, hint: 'abc\nxyz' }, false));
    assert.throws(() => music({ ...original, cues: [[1, 1, []]] }, false));
    assert.throws(() => output({ moves: [{ move: 'URL', brief: 'deep' }] }, task));
    assert.throws(() => output({ chords: [8, 8, 8, 8], hook: [], blend: 'swap' }, music(calls[2].data, true)));
    const post = (route, id, body = {}, origin = new URL(base).origin) =>
      fetch(companion + route, {
        method: 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Tripudium': id },
        body: JSON.stringify(body)
      });
    assert.equal((await post('/pair', 'invalid')).status, 403);
    assert.equal((await post('/plan', 'invalid')).status, 403);
    const page = await fetch(companion + '/autoriser');
    assert.equal(page.headers.get('access-control-allow-origin'), null);
    const id = (await page.text()).match(/value:'([a-f0-9]{48})'/)[1];
    assert.equal((await post('/pair', id, {}, 'https://example.org')).status, 403);
    const { session } = await (await post('/pair', id)).json();
    assert.ok(session);
    assert.equal((await post('/pair', id)).status, 403);
    assert.equal(
      (await post('/plan', session, { ...original, client: 'codex', model: 'unexpected' })).status,
      409
    );
    assert.equal(
      (await post('/plan', session, { ...original, client: 'codex', model: 'qa-one', hint: 'x'.repeat(241) }))
        .status,
      400
    );
    assert.equal((await post('/close', session)).status, 200);
    assert.equal((await post('/plan', session)).status, 403);
    console.log('OK · origine, autorisation à usage unique, filtrage des données, contrôle du modèle, clôture');
  } finally {
    await browser.close();
    server.close();
    server.closeAllConnections();
  }
}
test().catch((e) => {
  console.error(e.stack.slice(0, 600));
  process.exitCode = 1;
});
