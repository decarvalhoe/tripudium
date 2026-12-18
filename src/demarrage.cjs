'use strict';
// Windows, par utilisateur. Le site ne fournit ni chemin, ni commande, ni argument.
const http = require('node:http');
const net = require('node:net');
const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const host = '127.0.0.1';
const port = 17856;
const script = 'Demarrer-Tripudium-Agents.cmd';
const origins = new Set([
  'https://decarvalhoe.github.io',
  'http://127.0.0.1:17856',
  ...[17848, 17849, 17850, 17851, 17852, 17853].map(n => 'http://' + host + ':' + n)
]);

function listening(port) {
  return new Promise(resolve => {
    const socket = net.createConnection({ host, port });
    function done(ok) {
      socket.destroy();
      resolve(ok);
    }
    socket.setTimeout(600);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

async function status() {
  const [ollama, subscriptions, api] = await Promise.all([17854, 17855, 17848].map(listening));
  return { ollama, subscriptions, api };
}

function run(directory) {
  if (!fs.statSync(path.join(directory, script)).isFile()) throw Error('Script absent');
  return new Promise((resolve, reject) => {
    const child = spawn(path.join(process.env.SystemRoot, 'System32', 'cmd.exe'),
      ['/d', '/c', '.\\' + script, '--check'],
      { cwd: directory, shell: false, windowsHide: true, stdio: 'ignore', timeout: 28000 });
    child.once('error', reject);
    child.once('exit', (code) => code === 0 ? resolve() : reject(Error('Démarrage incomplet')));
  });
}

function createServer(start, probe = status, home) {
  let pending, next = 0;
  // Double clic, reprise et plusieurs onglets partagent le même démarrage.
  async function wake() {
    const ready = await probe();
    if (ready.ollama && ready.subscriptions && ready.api && await listening(11434)) return ready;
    if (Date.now() < next) return ready;
    next = Date.now() + 10000;
    await start();
    return probe();
  }
  return http.createServer({ requestTimeout: 5000, headersTimeout: 4000 }, async (req, res) => {
    const send = (code, data = {}) => {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Vary': 'Origin' });
      res.end(JSON.stringify(data));
    };
    const origin = req.headers.origin;
    if (req.headers.host !== host + ':' + req.socket.localPort) return send(403);
    if (home && req.method === 'GET' && /^\/(?:\?[^#]*)?$/.test(req.url)) {
      try {
        const html = await fs.promises.readFile(home);
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Tripudium-Launcher': '1',
          'Cross-Origin-Resource-Policy': 'same-origin', 'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
        });
        return res.end(html);
      } catch { return send(404); }
    }
    if (!origins.has(origin)) return send(403);
    if (req.url !== '/start') return send(404);
    res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'POST');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Tripudium');
      res.setHeader('Access-Control-Allow-Private-Network', 'true');
      return send(204);
    }
    if (req.method !== 'POST' || req.headers['x-tripudium'] !== 'start' ||
        req.headers['content-type'] !== 'application/json' || req.headers['content-length'] !== '2') return send(403);
    try {
      let body = '';
      for await (const chunk of req) body += chunk;
      if (body !== '{}') return send(400);
      pending ??= wake().finally(() => { pending = null; });
      return send(200, { launcher: 1, ...await pending });
    } catch {
      return send(503);
    }
  });
}

if (require.main === module) {
  const dir = process.argv[2];
  if (process.platform !== 'win32' || !dir || !path.isAbsolute(dir) || !fs.existsSync(path.join(dir, script)))
    throw Error('Indique le dossier local de ' + script);
  const server = createServer(() => run(dir), status, path.join(dir, 'Tripudium-IA', 'index.html'));
  const open = process.argv[3] === '--open';
  const address = 'http://' + host + ':' + port + '/?live=1#agents';
  const show = () => spawn(path.join(process.env.SystemRoot, 'explorer.exe'), [address],
    { shell: false, stdio: 'ignore' }).unref();
  server.on('error', async e => {
    if (open && e.code === 'EADDRINUSE') {
      try {
        const res = await fetch(address, { redirect: 'error', signal: AbortSignal.timeout(3000) });
        await res.body.cancel();
        if (res.ok && res.headers.get('x-tripudium-launcher') === '1') return show();
      } catch {}
    }
    console.error(e.code === 'EADDRINUSE' ? 'Port 17856 déjà occupé.' : 'Lanceur indisponible.');
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    console.log('Tripudium · ' + address + '\nGarde cette fenêtre ouverte pendant le mix. Ctrl+C pour fermer le lanceur.');
    if (open) show();
  });
}
module.exports = { createServer, run };
