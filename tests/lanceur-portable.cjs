// No installed launcher, credential, client or model. Assign the four loopback
// ports in a disposable copy to avoid disturbing an ongoing performance.
'use strict';
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const net = require('node:net');
const { spawn, execFile } = require('node:child_process');
const exec = require('node:util').promisify(execFile);
const host = '127.0.0.1';
async function reserve() {
  const s = net.createServer().listen(0, host);
  await once(s, 'listening');
  return s;
}

async function main() {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'Tripudium test '));
  const folder = path.join(temp, 'Studio portable');
  const files = ['abonnements.cjs', 'anthropic.cjs', 'atelier.cjs', 'claude.cjs', 'demarrage.cjs', 'ollama.cjs'];
  const ports = [17848, 17854, 17855, 17856, 17859, 11434], sockets = [];
  let child, messages = '';
  try {
    const { build } = require('../outils/paquet-relais.cjs');
    build(folder);
    assert.throws(() => build(folder), { code: 'EEXIST' });
    assert.deepEqual((await fs.readdir(folder)).sort(), ['LIRE-MOI.md', 'Relancer-Tripudium.cmd', 'index.html', 'src']);
    assert.deepEqual((await fs.readdir(path.join(folder, 'src'))).sort(), files);
    for (const port of ports) sockets.push(await reserve());
    const assigned = new Map(ports.map((p, i) => [p, sockets[i].address().port]));
    const base = port => 'http://' + host + ':' + assigned.get(port);
    for (const name of files) {
      const source = await fs.readFile(path.join(folder, 'src', name), 'utf8');
      await fs.writeFile(path.join(folder, 'src', name),
        source.replace(/\b(?:17848|17854|17855|17856|17859|11434)\b/g, s => assigned.get(+s)));
    }
    const html = (await fs.readFile(path.join(folder, 'index.html'), 'utf8'))
      .replace('178(?:48|49|5[0-36])', String(assigned.get(17856)))
      .replace(/\b(?:17848|17854|17855|17856)\b/g, s => assigned.get(+s));
    await fs.writeFile(path.join(folder, 'index.html'), html);
    await Promise.all(sockets.map(s => new Promise(resolve => s.close(resolve))));
    const opts = { cwd: folder, windowsHide: true }, args = ['src/demarrage.cjs', '--repair'];
    child = spawn(process.execPath, args, { ...opts, stdio: ['ignore', 'pipe', 'pipe'] });
    child.stderr.on('data', b => { messages += b; });
    child.stdout.on('data', b => { messages += b; });
    const wait = async () => {
      for (let i = 0; i < 100 && child.exitCode == null; i++) {
        if (messages.includes('Abonnements')) return;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      throw Error('Le lanceur ne répond pas. ' + messages);
    };
    await wait();
    const studio = base(17856);
    const inbox = await fetch(base(17859) + '/avis', {method: 'OPTIONS', headers: {Origin: studio}});
    assert.equal(inbox.status, 204);
    assert.equal(inbox.headers.get('access-control-allow-origin'), studio);
    const home = await fetch(studio);
    assert.equal(home.headers.get('x-tripudium-launcher'), '1');
    assert.match(html, /id="mixRetry"/);
    assert.equal(await home.text(), html);
    const result = await exec(process.execPath, args, { ...opts, timeout: 15000 });
    assert.match(result.stdout, /Prêt\s+Abonnements/);
    const post = (port, route, key, origin = studio) => fetch(base(port) + route, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000), body: '{}',
      headers: { Origin: origin, 'X-Tripudium': key, 'Content-Type': 'application/json' }
    });
    const check = () => post(17856, '/start', 'start');
    const result1 = await (await check()).json();
    assert.deepEqual(result1, { launcher: 1, ollama: true, subscriptions: true, api: false, engine: false });
    const ableton='http://127.0.0.1:17857';
    for (const [port,route] of [[17856,'start'],[17854,'local-models'],[17855,'linked']]) {
      const res=await fetch(base(port)+'/'+route,{method:'OPTIONS',headers:{Origin:ableton}});
      assert.equal(res.status,204);
      assert.equal(res.headers.get('access-control-allow-origin'),ableton);
    }
    assert.equal((await post(17856,'/start','start','http://127.0.0.1:17858')).status,403);
    assert.equal((await post(17856, '/start', 'start', 'https://example.org')).status, 403);
    for (const p of [17854, 17855]) {
      const res = await post(p, '/linked', 'invalid');
      assert.equal(res.status, 403);
      assert.equal(res.headers.get('access-control-allow-origin'), studio);
    }
    if (process.argv.includes('--chrome')) {
      const { chromium } = require('playwright-core');
      const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
      try {
        const page = await browser.newPage();
        const seen = [];
        page.setDefaultTimeout(9000);
        await page.route(/^https?:/, route => {
          const url = new URL(route.request().url());
          seen.push(url.pathname);
          return url.origin === studio ? route.continue() : route.abort();
        });
        await page.goto(studio + '/?live=1');
        await page.click('#lcAgent');
        await page.click('#mixRetry');
        await page.waitForFunction(() => document.getElementById('mixNote').textContent.includes('Relais ouverts'));
        assert.match(await page.innerText('#mixNote'), /Ollama \(moteur ou modèles indisponibles\) · Abonnements/);
        assert.equal(await page.inputValue('#mixStart'), '');
        assert.ok(seen.includes('/start') && !seen.includes('/direct') && !seen.includes('/plan'));
        console.log('OK · Chrome · studio livré, bouton réel et réponse du lanceur, aucun modèle activé');
      } finally {
        await browser.close();
      }
    }
    assert.equal(child.exitCode, null);
    const { alongside } = require(path.join(folder,'src/demarrage.cjs'));
    const fallback = () => alongside(path.join(folder,'index.html'));
    const [busy] = await once(fallback(),'error');
    assert.equal(busy.code,'EADDRINUSE');
    assert.equal((await check()).status,200);
    const exit = once(child,'exit');
    child.kill(); await exit;
    child = null;
    const embedded = fallback();
    await once(embedded,'listening');
    try {
      const res=await post(17856,'/start','start',ableton);
      assert.equal(res.status,200);
      const status=await res.json();
      assert.ok(status.ollama && status.subscriptions && !status.api);
    } finally {
      embedded.closeAllConnections();
      await new Promise(resolve=>embedded.close(resolve));
    }
    console.log('OK · ' + process.platform + ' · dossier avec espaces, ouverture, seconde relance, relais, isolation');
    // The native edition uses the same modules and adds a private input pipe.
    // A second window must leave the first alone. HTTP can never stop it.
    const worker = 'src/bureau.cjs';
    const source = await fs.readFile(path.join(__dirname, '..', worker), 'utf8');
    await fs.writeFile(path.join(folder, worker),
      source.replace(/\b17856\b/g, String(assigned.get(17856))));
    child = spawn(process.execPath, [worker], { cwd: folder, stdio: 'pipe' });
    const rows = require('node:readline').createInterface({ input: child.stdout });
    const report = async () => JSON.parse((await once(rows, 'line', {signal: AbortSignal.timeout(8000)}))[0]);
    const cold = await report();
    assert.equal(cold.state, 'listening');
    assert.ok(!cold.last && !cold.ollama && !cold.subscriptions);
    await assert.rejects(exec(process.execPath, [worker], {cwd: folder, timeout: 6000}),
      e => e.code === 1 && e.stdout.includes('"busy"'));
    assert.equal((await post(17856, '/stop', 'start')).status, 404);
    const pending = report();
    child.stdin.write('start\n');
    const awake = await pending;
    assert.ok(awake.ollama && awake.subscriptions && awake.last && !awake.api);
    const closed = once(child, 'exit', {signal: AbortSignal.timeout(6000)});
    child.stdin.end('stop\n');
    assert.equal((await closed)[0], 0);
    child = null;
    for (const port of [17854, 17855, 17856]) await assert.rejects(fetch(base(port)));
    console.log('OK · pont de bureau, attente, second lancement, commande locale et fermeture');
  } finally {
    for (const s of sockets) if (s.listening) s.close();
    if (child?.pid && child.exitCode == null && !child.signalCode) {
      const closed = once(child, 'exit');
      child.kill();
      await closed;
    }
    for (const name of [...files, 'bureau.cjs']) await fs.rm(path.join(folder, 'src', name), { force: true });
    for (const name of ['index.html', 'LIRE-MOI.md', 'Relancer-Tripudium.cmd'])
      await fs.rm(path.join(folder, name), { force: true });
    await fs.rmdir(path.join(folder, 'src'));
    await fs.rmdir(folder);
    await fs.rmdir(temp);
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
