'use strict';
// Explicit hardware test. Refuse occupied ports, never borrow a running
// launcher or its credentials. No browser profile or API key is loaded.
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const assert = require('node:assert/strict');
const { createInterface } = require('node:readline');
const net = require('node:net');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { setTimeout: sleep } = require('node:timers/promises');
const origin = 'http://127.0.0.1:17856';
const ports = [17856, 17854, 17855, 17848];
const cwd = path.resolve(__dirname, '..');

async function free() {
  for (const port of ports) {
    const s = net.createServer().listen(port, '127.0.0.1');
    await once(s, 'listening');
    await new Promise((resolve) => s.close(resolve));
  }
}
async function bridge() {
  await free();
  const child = spawn(process.execPath, ['src/bureau.cjs'], { cwd, shell: false, stdio: 'pipe' });
  const done = once(child, 'close');
  let row;
  createInterface({ input: child.stdout }).on('line', (data) => {
    if (data.startsWith('{')) row = JSON.parse(data);
  });
  child.stderr.resume();
  async function until(check) {
    for (let i = 0; i < 150 && child.exitCode === null; i++) {
      if (row && check(row)) return;
      await sleep(100);
    }
    throw Error('Pas de confirmation du processus du pont');
  }
  async function close(eof) {
    child.stdin.end(eof ? '' : 'stop\n');
    const deadline = setTimeout(() => child.kill(), 5500);
    const [code] = await done;
    clearTimeout(deadline);
    assert.equal(code, 0);
    await free();
  }
  try {
    await until((r) => r.state === 'listening');
    assert.ok(!row.last && !row.ollama && !row.subscriptions && !row.api);
    assert.ok(row.engine, 'Ollama avec un modèle local est requis');
    return { close, ready: () => until((r) => r.last && r.ollama && r.subscriptions && !r.api) };
  } catch (e) {
    await close();
    throw e;
  }
}

async function main() {
  if (!process.argv.includes('--poste')) return console.log('Essai réel sur demande avec --poste');
  const model = process.argv.find((arg) => arg.startsWith('--modele='))?.slice(9);
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  let runtime;
  try {
    runtime = await bridge();
    const p = await browser.newPage({ viewport: { width: 1450, height: 930 } });
    await p.clock.install();
    p.setDefaultTimeout(21000);
    let starts = 0,
      lists = 0,
      checks = 0,
      other = 0;
    let directing = false,
      responses = 0;
    p.on('response', (r) => {
      if (r.url() === 'http://127.0.0.1:17854/direct' && r.request().method() === 'POST' && r.ok()) responses++;
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.name));
    await p.route(/^https?:/, (route) => {
      const r = route.request(),
        u = new URL(r.url());
      if (r.method() === 'GET' && u.origin === origin && u.pathname === '/') return route.continue();
      if (u.hostname !== '127.0.0.1') return route.abort();
      if (r.method() === 'POST') {
        if (u.port === '17856' && u.pathname === '/start') starts++;
        else if (u.port === '17854' && u.pathname === '/local-models') lists++;
        else if (u.port === '17854' && u.pathname === '/linked') checks++;
        else if (directing && u.port === '17854' && u.pathname === '/direct' && r.postDataJSON().model === model)
          return route.continue();
        else {
          other++;
          return route.abort();
        }
      }
      return route.continue();
    });
    const connected = () =>
      p.waitForFunction(
        () =>
          playing &&
          isDirecting() &&
          !$('mixRetry').disabled &&
          $('mixNote').textContent.includes('Connecté · Ollama') &&
          $('localModel').value &&
          !showRun.flow.pilot
      );
    await p.goto(origin + '/?live=1#pont');
    assert.equal(await p.inputValue('#mixStart'), 'ready');
    assert.equal(starts, 0);
    await p.click('#auto');
    await connected();
    await runtime.ready();
    const n = await p.locator('#localModel option').count();
    assert.equal(lists, 1);
    await p.evaluate(() => {
      window.qaSet = showRun;
      window.qaFlow = showRun.flow;
    });
    console.log('OK · mix 1, relais Ollama et abonnements en écoute, modèles locaux :', n);
    await runtime.close(true);
    runtime = null;
    await p.clock.fastForward(31000);
    await p.waitForFunction(() => !$('mixRetry').disabled && !$('localModel').value);
    assert.ok(checks > 0);
    runtime = await bridge();
    await p.clock.fastForward(11000);
    await connected();
    await runtime.ready();
    assert.ok(await p.evaluate(() => qaSet === showRun && qaFlow === showRun.flow));
    assert.equal(await p.locator('#localModel option').count(), n);
    console.log('OK · perte réelle des relais, nouveau processus, même mix, catalogue restauré');
    await p.evaluate(() => stop());
    await runtime.close();
    runtime = null;
    runtime = await bridge();
    const previous = lists;
    await p.click('#auto');
    await connected();
    await runtime.ready();
    assert.equal(lists, previous + 1);
    await p.evaluate(() => stop());
    assert.equal(other, 0);
    assert.deepEqual(errors, []);
    console.log('OK · mix 2, nouvelle connexion, aucune génération ni API', { starts, lists, checks });
    if (model) {
      await p.click('#lcAgent');
      await p.click('#pilotLocal');
      await p.selectOption('#localModel', model);
      await p.selectOption('#mixStart', 'local');
      await p.click('#localStart');
      await p.click('#lcDesk [data-close]');
      await p.reload();
      assert.equal(await p.inputValue('#mixStart'), 'local');
      directing = true;
      await p.click('#auto');
      await p.waitForFunction(
        (id) => showRun?.flow?.pilot?.model === id && showRun.flow.pilot.plan.size > 0,
        model,
        { timeout: 100000 }
      );
      const plan = await p.evaluate(() => [...showRun.flow.pilot.plan.values()].map((s) => s.move));
      assert.ok(responses > 0);
      await p.evaluate(() => stop());
      assert.equal(other, 0);
      assert.deepEqual(errors, []);
      console.log('OK · mix 3, démarrage automatique du directeur local', { model, responses, plan });
    }
  } finally {
    await browser.close();
    if (runtime) await runtime.close();
  }
}
main().catch((e) => {
  console.error(
    e.message.slice(0, 500),
    e.stack.split('\n').find((s) => s.includes('pont-poste.cjs'))
  );
  process.exitCode = 1;
});
