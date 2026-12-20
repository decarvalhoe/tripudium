'use strict';
// No real generation. --catalogue=codex or --catalogue=claude reads only
// the installed client's model list. Browser grants use a disposable directory.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { chromium } = require('playwright-core');
const launch = require('../src/demarrage.cjs');
const accounts = require('../src/abonnements.cjs');
const origin = 'https://decarvalhoe.github.io';
const url = origin + '/tripudium/?live=roDub';

async function listen(server, port = 0) {
  server.listen(port, '127.0.0.1');
  await once(server, 'listening');
  return 'http://127.0.0.1:' + server.address().port;
}
function close(server) {
  server.closeAllConnections();
  return new Promise(resolve => server.close(resolve));
}
async function boundary() {
  let calls = 0;
  const server = launch.createServer(async () => {
    calls++;
    await new Promise(resolve => setTimeout(resolve, 60));
  }, async () => ({ subscriptions: !!calls }));
  const base = await listen(server);
  const send = (headers = {}, body = '{}', route = '/start') => fetch(base + route, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Tripudium': 'start', ...headers }, body
  });
  try {
    assert.equal((await send({ Origin: 'https://example.org' })).status, 403);
    assert.equal((await send({ Origin: 'null' })).status, 403);
    assert.equal((await send({ 'X-Tripudium': '' })).status, 403);
    assert.equal((await send({}, '{"path":"anything"}')).status, 403);
    assert.equal((await send({}, '[]')).status, 400);
    assert.equal((await send({}, '{}', '/start?args')).status, 404);
    assert.equal((await fetch(base + '/start', { headers: { Origin: origin } })).status, 403);
    const preflight = await fetch(base + '/start', { method: 'OPTIONS', headers: { Origin: origin } });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
    assert.equal(calls, 0);
    const rows = await Promise.all([send(), send(), send()]);
    for (const row of rows) assert.deepEqual(await row.json(), { launcher: 1, subscriptions: true });
    await send();
    assert.equal(calls, 1);
    console.log('OK · origine, méthode, corps vide, prévol, verrou et délai');
  } finally { await close(server); }
}

async function browserTest() {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'tripudium-qa-'));
  let lists = 0, calls = 0, wakes = 0, plans = 0, hold, failed = false, paid = 0;
  let localKey = 'qa-local-private', localDown = false, probes = 0;
  const moves = ['rest', 'bass', 'drums'].map(move => ({ move, brief: 'deep' }));
  const catalogue = process.argv.find(a => a.startsWith('--catalogue='))?.split('=')[1];
  if (catalogue) assert.ok(['claude', 'codex'].includes(catalogue));
  let selected;
  const provider = {
    async list(signal) {
      lists++;
      const entry = catalogue ? (await accounts.agents.list(signal)).find(a => a.client === catalogue) :
        { client: 'codex', models: [{ id: 'qa-one' }, { id: 'qa-two' }] };
      assert.ok(entry?.models.length, 'Catalogue indisponible');
      selected ??= (entry.models[1] || entry.models[0]).id;
      if (catalogue) console.log('Catalogue du poste ·', catalogue, entry.models.length, 'modèles');
      return [entry];
    },
    async perform() { calls++; return { moves }; }
  };
  let server = accounts.createServer(provider, folder);
  const base = await listen(server);
  const html = (await fs.readFile(path.join(__dirname, '../index.html'), 'utf8')).replace('http://127.0.0.1:17855', base);
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1370, height: 930 } });
    await context.grantPermissions(['local-network-access'], { origin });
    const p = await context.newPage();
    await p.clock.install();
    const errors = [];
    p.setDefaultTimeout(12000);
    p.on('pageerror', e => errors.push(e.message));
    await p.route('**/*', async route => {
      const req = route.request(), uri = new URL(req.url());
      if (uri.origin === origin) return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
      if (uri.origin === base) return route.continue();
      if (uri.hostname !== '127.0.0.1') return route.abort();
      const send = json => route.fulfill({ json, headers: { 'Access-Control-Allow-Origin': origin } });
      if (uri.port === '17856') {
        wakes++;
        assert.equal(uri.pathname, '/start');
        assert.equal(req.headers()['x-tripudium'], 'start');
        assert.equal(req.postData(), '{}');
        if (hold) await hold;
        if (failed) return route.abort();
        if (localDown) {
          localDown = false;
          localKey = 'qa-local-renewed';
        }
        return send({ launcher: 1, ollama: true, subscriptions: true });
      }
      if (uri.port === '17854') {
        if (failed || localDown) return route.abort();
        if (uri.pathname === '/linked') {
          probes++;
          if (req.headers()['x-tripudium'] !== localKey)
            return route.fulfill({ status: 403, json: {}, headers: { 'Access-Control-Allow-Origin': origin } });
          return send({ linked: true });
        }
        if (uri.pathname === '/local-models')
          return send({ session: localKey, models: [{ id: 'qa:one' }, { id: 'qa:two' }], hints: true });
        assert.equal(uri.pathname, '/direct');
        plans++;
        return send({ moves });
      }
      if (uri.port === '17848') {
        if (uri.pathname === '/linked') {
          assert.equal(req.headers()['x-tripudium'], 'qa-cloud-private');
          return send({ linked: true });
        }
        paid++;
        if (uri.pathname === '/models')
          return send({ session: 'qa-cloud-private', models: [{ id: 'claude-test', label: 'Test' }], live: true });
        assert.equal(req.headers()['x-tripudium'], 'qa-cloud-private');
        assert.equal(req.postDataJSON().model, 'claude-test');
        return send({ text: JSON.stringify({ moves }) });
      }
      errors.push(uri.port);
      return route.abort();
    });
    const click = id => p.click('#' + id);
    const back = () => p.click('#lcDesk [data-close]');
    const launchSet = async () => {
      await click('auto');
      await p.waitForFunction(() => playing && isDirecting());
    };
    const stop = () => p.evaluate(() => stop());
    const pick = mode => p.selectOption('#mixStart', mode);
    const idle = () => p.waitForFunction(() => !/Démarrage|connexion des modèles/.test($('mixNote').textContent));
    await p.goto(url);
    assert.equal(await p.inputValue('#mixStart'), '');
    await launchSet();
    assert.equal(wakes, 0);
    await stop();
    await click('lcAgent');
    await click('mixRetry');
    await p.waitForFunction(() => !$('mixRetry').disabled && $('mixNote').textContent.includes('Relais ouverts'));
    assert.equal(wakes, 1);
    assert.equal(await p.evaluate(() => playing), false);
    assert.equal(await p.inputValue('#mixStart'), '');
    // The signed desktop edition links to #pont. The window may be opened
    // after the sound has started, even after a whole failed retry.
    await p.goto(url + '&desktop=1#pont');
    assert.equal(await p.inputValue('#mixStart'), 'ready');
    assert.equal(wakes, 1);
    failed = true;
    await launchSet();
    await idle();
    await p.waitForFunction(() => !$('mixRetry').disabled);
    failed = false;
    await p.clock.fastForward(6000);
    await p.waitForFunction(() => !$('mixRetry').disabled && $('mixNote').textContent.includes('Connecté · Ollama'));
    assert.ok(await p.evaluate(() => playing && isDirecting() && !showRun.flow.pilot));
    assert.equal(plans + paid, 0);
    await stop();
    await click('lcAgent');
    await pick('');
    const first = wakes;
    await p.reload();
    assert.equal(await p.inputValue('#mixStart'), '');
    await launchSet();
    assert.equal(wakes, first);
    await stop();
    await click('lcAgent');
    console.log('OK · ouverture tardive du pont, reprise du catalogue et choix explicite sans connexion');
    await pick('ready');
    await back();
    await launchSet();
    await p.waitForFunction(() => !$('mixRetry').disabled && $('mixNote').textContent.includes('Ollama'));
    const standby = wakes, startProbes = probes;
    await p.clock.fastForward(31000);
    await p.waitForFunction(() => !$('mixRetry').disabled);
    assert.ok(probes > startProbes);
    assert.equal(wakes, standby);
    localDown = true;
    await p.clock.fastForward(31000);
    await p.waitForFunction(() => !$('mixRetry').disabled && $('mixNote').textContent.includes('Ollama'));
    assert.equal(wakes, standby + 1);
    assert.ok(await p.evaluate(() => playing && isDirecting() && !showRun.flow.pilot));
    assert.equal(plans, 0);
    await stop();
    localKey = 'qa-local-private';
    await click('lcAgent');
    await pick('local');
    await back();
    let finish;
    hold = new Promise(resolve => { finish = resolve; });
    await launchSet();
    await p.waitForFunction(() => $('mixNote').textContent.includes('Démarrage'));
    await p.keyboard.press('m');
    finish();
    hold = null;
    await p.waitForFunction(() => playing && !isDirecting());
    assert.equal(plans, 0);
    const atHand = wakes;
    await p.keyboard.press('Shift+m');
    await p.waitForFunction(() => playing && isDirecting());
    assert.equal(wakes, atHand);
    await stop();
    await launchSet();
    await p.waitForFunction(() => showRun.flow.pilot?.kind === 'local');
    await click('lcAgent');
    await click('pilotLocal');
    await p.selectOption('#localModel', 'qa:two');
    await click('localStart');
    await back();
    await stop();
    const before = wakes;
    await p.reload();
    assert.equal(wakes, before);
    await launchSet();
    await p.waitForFunction(() => showRun.flow.pilot?.model === 'qa:two' && !$('mixRetry').disabled && !showRun.flow.pilot.job);
    const atLoss = wakes;
    await p.evaluate(() => {
      window.testFlow = showRun.flow;
      window.testPilot = showRun.flow.pilot;
      window.testPlan = testPilot.plan;
    });
    localDown = true;
    await p.clock.fastForward(31000);
    await p.waitForFunction(() => !$('mixRetry').disabled && showRun.flow.pilot.session === 'qa-local-renewed');
    assert.equal(wakes, atLoss + 1);
    assert.ok(probes > 0);
    assert.ok(await p.evaluate(() => playing && isDirecting() && showRun.flow === testFlow &&
      testFlow.pilot === testPilot && testPilot.plan === testPlan && testPilot.model === 'qa:two'));
    await stop();
    const still = wakes;
    await p.clock.fastForward(60000);
    assert.equal(wakes, still);
    failed = true;
    await launchSet();
    await p.waitForFunction(() => !$('mixRetry').disabled && $('mixNote').textContent.includes('Mix autonome'));
    assert.ok(await p.evaluate(() => playing && isDirecting() && !showRun.flow.pilot));
    failed = false;
    await click('lcAgent');
    await click('mixRetry');
    await p.waitForFunction(() => showRun.flow.pilot?.model === 'qa:two');
    await click('pilotAuto');
    assert.equal(await p.inputValue('#mixStart'), '');
    await back();
    await stop();
    console.log('OK · arrêt, M pendant le démarrage, choix local, rechargement, panne, reprise et autonome');
    await click('lcAgent');
    await pick('sub');
    await click('pilotSub');
    const [q] = await Promise.all([p.waitForEvent('popup'), click('subConnect')]);
    await q.check('#remember');
    await q.click('#yes');
    await p.waitForSelector('#subOptions');
    await p.selectOption('#subModel', selected);
    await click('subStart');
    await back();
    await launchSet();
    await idle();
    assert.equal(lists, 1);
    assert.equal(calls, 0);
    await stop();
    await p.reload();
    const oldPort = server.address().port;
    await close(server);
    server = accounts.createServer(provider, folder);
    await listen(server, oldPort);
    assert.equal(lists, 1);
    await launchSet();
    await p.waitForFunction(() => showRun.flow.pilot?.mode === 'ask');
    assert.equal(await p.evaluate(() => showRun.flow.pilot.model), selected);
    assert.equal(lists, 2);
    assert.equal(calls, 0);
    await p.waitForFunction(() => !$('mixRetry').disabled);
    const previous = await p.evaluate(() => showRun.flow.pilot.session);
    await close(server);
    server = accounts.createServer(provider, folder);
    await listen(server, oldPort);
    await p.clock.fastForward(31000);
    await p.waitForFunction(prev => showRun.flow.pilot.session !== prev, previous);
    assert.equal(lists, 3);
    assert.equal(calls, 0);
    assert.ok(await p.evaluate(id => playing && isDirecting() && showRun.flow.pilot.mode === 'ask' &&
      showRun.flow.pilot.model === id && $('subModel').value === id, selected));
    console.log('OK · coupures en plein set, session locale et abonnement rétablis, aucun renvoi de consigne');
    assert.equal(await p.evaluate(() => JSON.stringify(localStorage).includes('qa-local-private')), false);
    await click('lcAgent');
    await click('pilotSub');
    await p.selectOption('#subMode', 'live');
    await click('subStart');
    await back();
    await p.waitForFunction(() => showRun.flow.pilot.plan.size > 0);
    await stop();
    await p.reload();
    await launchSet();
    await p.waitForFunction(() => showRun.flow.pilot?.mode === 'live' && showRun.flow.pilot.plan.size > 0);
    assert.equal(lists, 4);
    assert.ok(calls >= 2);
    const post = (route, key, data = {}) => fetch(base + '/' + route, {
      method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Tripudium': key }, body: JSON.stringify(data)
    });
    const { nonce } = await (await post('challenge', 'challenge')).json();
    assert.equal((await post('pair', nonce, { proof: '0'.repeat(128) })).status, 403);
    assert.equal((await post('pair', nonce)).status, 403);
    assert.equal(lists, 4);
    await click('lcAgent');
    await click('pilotSub');
    await click('subOff');
    await back();
    await stop();
    await p.reload();
    await launchSet();
    assert.equal((await post('challenge', 'challenge')).status, 403);
    assert.ok(await p.evaluate(() => !showRun.flow.pilot));
    assert.equal(lists, 4);
    await stop();
    assert.equal(paid, 0);
    await click('lcAgent');
    await pick('cloud');
    await back();
    await launchSet();
    await idle();
    assert.equal(paid, 0);
    await click('lcAgent');
    await click('pilotCloud');
    await click('lcConnect');
    await p.waitForFunction(() => !$('lcEnable').disabled);
    await p.selectOption('#lcLimit', 'live');
    await click('lcEnable');
    await back();
    await p.waitForFunction(() => showRun.flow.pilot?.plan.size > 0);
    await stop();
    const count = paid;
    await p.reload();
    assert.equal(paid, count);
    await launchSet();
    await p.waitForFunction(() => showRun.flow.pilot?.kind === 'cloud' && showRun.flow.pilot.plan.size > 0);
    assert.ok(paid > count);
    await p.waitForFunction(() => !showRun.flow.remote && !showRun.flow.pilot.job && !$('mixRetry').disabled);
    await click('lcAgent');
    const paidBefore = paid;
    await click('mixRetry');
    await p.waitForFunction(() => !$('mixRetry').disabled && $('mixNote').textContent.includes('Relais connecté'));
    assert.equal(paid, paidBefore);
    await back();
    assert.ok(!(await p.evaluate(() => JSON.stringify(localStorage).includes('qa-cloud-private'))));
    await stop();
    const end = wakes;
    await p.goto(url + '&set=64.deep.1234');
    await launchSet();
    assert.equal(wakes, end);
    await stop();
    console.log('OK · Claude API sur activation explicite uniquement, aucun départ externe sur un lien partagé');
    assert.equal(await p.locator('#mixHelp').evaluate(el => el.hidden), true);
    await p.close();
    const filePage = await context.newPage();
    const unexpected = [];
    await filePage.route(/^https?:/, route => {
      unexpected.push(new URL(route.request().url()).origin);
      return route.abort();
    });
    await filePage.goto(require('node:url').pathToFileURL(path.join(__dirname, '../index.html')).href + '?live=roDub');
    await filePage.click('#lcAgent');
    await filePage.click('#mixHelp summary');
    assert.ok(await filePage.isVisible('#mixHelp code'));
    assert.equal(await filePage.isVisible('#mixRetry'), false);
    assert.deepEqual(unexpected, []);
    console.log('OK · veille sans direction, secours depuis le fichier HTML, aucun relais sollicité hors contexte');
    assert.deepEqual(errors, []);
    console.log('OK · autorisation, redémarrage du relais, demande seule, mode continu, preuve invalide, révocation');
  } finally {
    await browser.close();
    await close(server);
    await fs.rm(folder, { recursive: true, force: true });
  }
}

boundary().then(browserTest).catch(e => { console.error(e); process.exitCode = 1; });
