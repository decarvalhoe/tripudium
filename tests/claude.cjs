// node tests/claude.cjs · isolated loopback companion. No real key or API call.
'use strict';
const assert = require('node:assert/strict'),
  { chromium } = require('playwright-core');
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { once } = require('node:events');
const { serve } = require('../src/claude.cjs');
const home = 'http://127.0.0.1:17848',
  site = 'https://decarvalhoe.github.io';
const send = global.fetch;
(async () => {
  let browser, server;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tripudium-'));
  const filename = path.join(dir, 'test.txt'),
    fake = ['sk', 'ant', 'z'.repeat(50)].join('-');
  fs.writeFileSync(filename, fake);
  const model = 'claude-fixture',
    calls = [];
  let track, plan;
  try {
    global.fetch = async (url, opts) => {
      assert.equal(opts.headers.authorization, 'Bearer ' + fake);
      assert.equal(opts.redirect, 'error');
      const base = 'https://api.anthropic.com/v1/';
      if (url === base + 'models?limit=100')
        return Response.json({ data: [{ id: model, display_name: 'Claude Fixture' }] });
      assert.equal(url, base + 'messages');
      const body = JSON.parse(opts.body);
      assert(!opts.body.includes(fake));
      assert.equal(body.model, model);
      const prompt = body.messages[0].content;
      calls.push(prompt);
      const text =
        prompt.startsWith('Écris') || prompt.startsWith('Crée')
          ? JSON.stringify(plan)
          : prompt.startsWith('Commente')
            ? 'Contrôles réussis.'
            : prompt.includes('PROVOQUER_ERREUR')
              ? '{}'
              : JSON.stringify(track);
      return Response.json({ content: [{ type: 'text', text }] });
    };
    server = serve({ filename });
    await once(server, 'listening');
    let address = home;
    const post = (origin, route, token = 'models', body = {}) =>
      send(address + '/' + route, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Tripudium': token, Origin: origin },
        body: JSON.stringify(body)
      });
    assert.equal((await post('https://example.org', 'models')).status, 403);
    const studio='http://127.0.0.1:17857';
    assert.equal((await post(studio,'models')).status,200);
    assert.equal((await post(studio,'collection')).status,403);
    assert.equal((await post('http://127.0.0.1:17858','models')).status,403);
    assert.equal((await post(site, 'collection')).status, 403);
    assert.equal((await post(site, 'record')).status, 403);
    const listing = await post(site, 'models');
    assert.equal(listing.headers.get('access-control-allow-origin'), site);
    const data = await listing.json();
    assert.deepEqual(await (await post(site, 'linked', data.session)).json(), { linked: true });
    assert.equal((await post(site, 'linked', 'missing')).status, 403);
    assert.equal((await post(home, 'linked', data.session)).status, 403);
    assert(!JSON.stringify(data).includes(fake));
    assert.equal((await post(home, 'score', data.session, {})).status, 403);
    assert.equal(
      (await post(site, 'score', data.session, { kind: 'track', model, prompt: 'bonjour' })).status,
      400
    );
    assert.equal(
      (await post(site, 'score', data.session, { kind: 'review', model, results: {} })).status,
      400
    );
    assert.equal(calls.length, 0);
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--mute-audio', '--enable-unsafe-swiftshader']
    });
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(8500);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(home + '/?agent=claude');
    await p.waitForFunction(() => !$('clTest').disabled);
    assert.equal(await p.inputValue('#clModel'), model);
    assert(!(await p.content()).includes(fake));
    [track, plan] = await p.evaluate(() => [agentExample(), buildSet('club', 2, 124, 64, 34, 'rise')]);
    async function action(id) {
      await p.click('#' + id);
      await p.waitForFunction(() => !$('clAsk').disabled);
      assert.equal(await p.evaluate(() => playing), false);
    }
    await p.fill('#agentScore', 'EssaiPrivé');
    await action('clTest');
    assert.equal(await p.inputValue('#agentScore'), 'EssaiPrivé');
    await action('clAsk');
    assert.deepEqual(JSON.parse(await p.inputValue('#agentScore')), track);
    await p.click('#clUndo');
    assert.equal(await p.inputValue('#agentScore'), 'EssaiPrivé');
    await p.fill('#idea', 'PROVOQUER_ERREUR');
    await action('clAsk');
    assert.equal(await p.inputValue('#agentScore'), 'EssaiPrivé');
    await p.fill('#idea', 'Plan musical');
    await p.selectOption('#agentKind', 'set');
    await action('clAsk');
    assert.deepEqual(JSON.parse(await p.inputValue('#agentScore')), plan);
    await action('clDiag');
    assert.match(await p.textContent('#clReport'), /6 contrôles réussis/);
    assert.deepEqual(JSON.parse(await p.inputValue('#agentScore')), plan);
    // A rejected model proposal must not produce false negatives for
    // compilation, audio automation or handoff. Force this case without a key.
    let observed;
    await p.route('**/score', async (route) => {
      const request = route.request().postDataJSON();
      if (request.kind === 'review') observed = request.results;
      await route.fulfill({ json: { text: request.kind === 'scenario' ? '{}' : 'Plan témoin.' } });
    });
    await action('clDiag');
    assert.deepEqual(observed, {
      plan: false,
      compilation: true,
      alternance: true,
      fondu: true,
      sortie: true,
      interface: true
    });
    assert.match(await p.textContent('#clReport'), /plan témoin[\s\S]*5 contrôles réussis/);
    assert.equal(calls.length, 6);
    const commission = { kind: 'track', model, live: true, prompt: 'Compose une partition originale pour Tripudium.' };
    assert.equal(data.live, false);
    assert.equal((await post(site, 'score', data.session, commission)).status, 429);
    await new Promise(resolve => server.close(resolve));
    address = 'http://127.0.0.1:17849';
    server = serve({ filename, port: 17849, live: true });
    await once(server, 'listening');
    const unlocked = await (await post(site, 'models')).json();
    assert.equal(unlocked.live, true);
    for (let i = 0; i < 10; i++)
      assert.equal((await post(site, 'score', unlocked.session, commission)).status, 200);
    assert.equal((await post('https://example.org', 'score', unlocked.session, commission)).status, 403);
    assert.equal((await post(site, 'score', data.session, commission)).status, 403);
    for (let i = 0; i < 7; i++)
      assert.equal((await post(site, 'score', unlocked.session, { ...commission, live: false })).status, i < 6 ? 200 : 429);
    assert(!calls.some((x) => x.includes('EssaiPrivé')));
    assert(!(await p.evaluate(() => JSON.stringify(localStorage))).includes(fake));
    assert.deepEqual(errors, []);
    console.log(
      'OK · modèles, origine, isolation de la banque, test, composition, annulation, validation, set et diagnostic sans facturation.'
    );
  } finally {
    await browser?.close();
    server?.close();
    global.fetch = send;
    fs.unlinkSync(filename);
    fs.rmdirSync(dir);
  }
})().catch((err) => {
  console.error(
    err.name,
    err.stack
      .split('\n')
      .filter((l) => l.includes(' at '))
      .slice(0, 3)
  );
  process.exitCode = 1;
});
