'use strict';
// Exercise real loopback listeners with a private clock. No production port,
// key, model or subscription is used. The machine's clock is never altered.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { fork } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs/promises');

const host = '127.0.0.1';
const studio = 'http://127.0.0.1:17857';
const preload = [
  'const timers=[];let offset=0;const now=Date.now;Date.now=()=>now()+offset;',
  'const interval=global.setInterval;',
  'global.setInterval=(fn,ms,...args)=>{',
  ' if(ms!==60000)return interval(fn,ms,...args);',
  ' timers.push(fn);return {unref(){}};',
  '};',
  'process.on("message",m=>{if(m!=="night")return;offset+=9*3600000;timers.forEach(f=>f());process.send("morning")});',
  'global.fetch=async url=>{',
  ' if(url==="http://127.0.0.1:11434/api/tags")return Response.json({models:[{name:"test:1",digest:"a",size:1}]});',
  ' if(url==="http://127.0.0.1:11434/api/show")return Response.json({capabilities:["completion"]});',
  ' if(url==="https://api.anthropic.com/v1/models?limit=100")return Response.json({data:[{id:"claude-test",display_name:"Test"}]});',
  ' throw Error("Unexpected provider");',
  '};'
].join('\n');

async function main() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tripu-nuit-'));
  const children = new Set(),
    ports = new Map(),
    reserved = [];
  const app = path.join(dir, 'src');
  const post = async (n, route, token, method = 'POST') =>
    fetch('http://' + host + ':' + ports.get(n) + '/' + route, {
      method,
      redirect: 'error',
      headers: { Origin: studio, 'X-Tripudium': token, 'Content-Type': 'application/json' },
      body: method === 'POST' ? '{}' : undefined,
      signal: AbortSignal.timeout(3000)
    });
  const launch = async (name) => {
    const child = fork(path.join(app, name), [], {
      cwd: dir,
      windowsHide: true,
      silent: true,
      env: { ...process.env, TRIPUDIUM_MANAGED: '1' },
      execArgv: ['--require', path.join(dir, 'clock.cjs')]
    });
    children.add(child);
    let stderr = '';
    child.stderr.on('data', (b) => {
      stderr += b;
    });
    await once(child.stdout, 'data', { signal: AbortSignal.timeout(8000) }).catch(() => {
      throw Error(stderr || 'Pas de démarrage');
    });
    return child;
  };
  const shutdown = async (child) => {
    if (child.exitCode == null && child.signalCode == null) {
      const exit = once(child, 'exit');
      child.kill();
      await exit;
    }
    children.delete(child);
  };
  try {
    await fs.mkdir(app);
    for (const n of [17848, 17854, 17855]) {
      const sock = net.createServer().listen(0, host);
      await once(sock, 'listening');
      reserved.push(sock);
      ports.set(n, sock.address().port);
    }
    await fs.writeFile(path.join(dir, 'clock.cjs'), preload);
    await fs.writeFile(path.join(dir, 'index.html'), '<html><head></head></html>');
    await fs.writeFile(path.join(dir, 'fixture.txt'), ['sk', 'ant', 'q'.repeat(50)].join('-'));
    for (const name of ['abonnements', 'ollama', 'claude', 'anthropic']) {
      const txt = await fs.readFile(path.join(__dirname, '../src', name + '.cjs'), 'utf8');
      await fs.writeFile(
        path.join(app, name + '.cjs'),
        txt.replace(/\b(?:17848|17854|17855)\b/g, (s) => String(ports.get(+s)))
      );
    }
    await fs.writeFile(path.join(app, 'api.cjs'), "require('./claude.cjs').serve({filename:'fixture.txt'});");
    await Promise.all(reserved.map((s) => new Promise((resolve) => s.close(resolve))));
    const [local] = await Promise.all(['ollama.cjs', 'abonnements.cjs', 'api.cjs'].map(launch));
    const session = async (n, route) => {
      const res = await post(n, route, 'models');
      assert.equal(res.status, 200);
      const { session } = await res.json();
      assert.ok(session);
      return session;
    };
    const a = await session(17854, 'local-models'),
      b = await session(17848, 'models');
    await Promise.all(
      [...children].map(async (child) => {
        const ack = once(child, 'message', { signal: AbortSignal.timeout(5000) });
        child.send('night');
        assert.equal((await ack)[0], 'morning');
      })
    );
    assert.equal((await post(17855, 'linked', 'invalid', 'OPTIONS')).status, 204);
    for (const [port, route, old] of [
      [17854, 'local-models', a],
      [17848, 'models', b]
    ]) {
      assert.equal((await post(port, 'linked', old)).status, 403);
      const fresh = await session(port, route);
      assert.notEqual(old, fresh);
      assert.equal((await post(port, 'linked', fresh)).status, 200);
    }
    await shutdown(local);
    const { createServer } = require('../src/demarrage.cjs');
    let starts = 0;
    const probe = async () => ({
      ollama: await post(17854, 'linked', 'models', 'OPTIONS').then(
        (r) => r.status === 204,
        () => false
      )
    });
    const server = createServer(
      async () => {
        starts++;
        await launch('ollama.cjs');
      },
      probe,
      undefined,
      (r) => r.ollama
    );
    server.listen(0, host);
    await once(server, 'listening');
    ports.set(17856, server.address().port);
    try {
      const replies = await Promise.all([1, 2, 3].map(() => post(17856, 'start', 'start').then((r) => r.json())));
      assert.ok(replies.every((r) => r.ollama));
      assert.equal(starts, 1);
      await session(17854, 'local-models');
    } finally {
      server.closeAllConnections();
      server.close();
    }
    console.log(
      'OK · 9 heures simulées, relais actifs, sessions expirées puis renouvelées, reprise après coupure et trois demandes simultanées.'
    );
  } finally {
    for (const s of reserved) if (s.listening) s.close();
    await Promise.all([...children].map(shutdown));
    await fs.rm(dir, { recursive: true, force: true });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
