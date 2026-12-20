'use strict';
// Lanceur local par utilisateur. Le site ne fournit ni chemin, ni commande, ni argument.
const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const host = '127.0.0.1';
const port = 17856;
const script = 'Demarrer-Tripudium-Agents.cmd';
const origins = new Set([
  'https://decarvalhoe.github.io',
  'http://127.0.0.1:17856',
  'http://127.0.0.1:17857',
  ...[17848, 17849, 17850, 17851, 17852, 17853].map(n => 'http://' + host + ':' + n)
]);

// A listening TCP socket can belong to a stale WSL forwarder. Check
// Ollama's own response, without loading any weights or making a prediction.
async function engineReady() {
  try {
    const response = await fetch('http://' + host + ':11434/api/tags', {
      redirect: 'error', signal: AbortSignal.timeout(1600)
    });
    if (!response.ok) return false;
    const { models } = await response.json();
    return Array.isArray(models) && models.some(m => m?.name && m.digest && m.size > 0 &&
      !m.remote_host && !m.remote_model && !m.remote && !m.cloud && !/cloud|:\/\//i.test(m.name));
  } catch { return false; }
}

// A busy port is not necessarily a Tripudium companion. An HTTP preflight
// exercises its actual route without asking for models or forwarding a key.
async function available(n, route) {
  const origin = 'http://' + host + ':' + port;
  try {
    const res = await fetch('http://' + host + ':' + n + '/' + route, {
      method: 'OPTIONS', redirect: 'error', signal: AbortSignal.timeout(1500),
      headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' }
    });
    await res.body?.cancel();
    return res.status === 204 && res.headers.get('access-control-allow-origin') === origin;
  } catch { return false; }
}
async function status() {
  const [ollama, subscriptions, api, engine] = await Promise.all([
    available(17854, 'local-models'), available(17855, 'linked'), available(17848, 'models'), engineReady()
  ]);
  return { ollama, subscriptions, api, engine };
}

function run(directory) {
  if (!fs.statSync(path.join(directory, script)).isFile()) throw Error('Script absent');
  return new Promise((resolve, reject) => {
    const child = spawn(path.join(process.env.SystemRoot, 'System32', 'cmd.exe'),
      ['/d', '/c', '.\\' + script, '--check'],
      { cwd: directory, shell: false, windowsHide: true, stdio: 'ignore', timeout: 28000,
        env: { ...process.env, TRIPUDIUM_MANAGED: '1' } });
    child.once('error', reject);
    child.once('exit', (code) => code === 0 ? resolve() : reject(Error('Démarrage incomplet')));
  });
}

function createServer(start, probe = status, home, complete) {
  let pending, next = 0;
  const healthy = complete ?? (s => s.ollama && s.subscriptions && s.api && s.engine);
  // Double clic, reprise et plusieurs onglets partagent le même démarrage.
  async function wake() {
    const ready = await probe();
    if (healthy(ready)) return ready;
    if (Date.now() < next) return ready;
    next = Date.now() + 10000;
    await start(ready);
    const after = await probe();
    // Rate-limit failed starts only. A healthy process that dies immediately
    // after boot can be restarted on the very next user request.
    if (healthy(after)) next = 0;
    return after;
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

// The shortcut and the studio share one launch lock, even if several
// windows open at once. Never take an address, script or arguments from HTML.
async function repair(requireAPI = false) {
  const origin = 'http://' + host + ':' + port;
  const response = await fetch(origin + '/start', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(35000),
    headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Tripudium': 'start' }, body: '{}'
  });
  if (!response.ok) throw Error('Lanceur indisponible.');
  const status = await response.json();
  if (status.launcher !== 1) throw Error('Réponse inattendue.');
  for (const [name, label] of [['ollama', 'IA locale'], ['subscriptions', 'Abonnements'], ['api', 'Claude API']])
    console.log((status[name] ? 'Prêt       ' : name === 'api' && !requireAPI ? 'Facultatif ' : 'À vérifier ') + label + ' · relais');
  if (status.ollama && status.engine === false) console.log('À vérifier Moteur Ollama ou modèles locaux absents.');
  if (requireAPI && !status.api) throw Error('Relais Claude API indisponible.');
  if (!status.ollama && !status.subscriptions && !status.api) throw Error('Aucun relais accessible.');
}

// One portable process owns only listeners it opened. External bridges can
// coexist. No platform shell, downloaded command, credentials or auto-login.
function portable(claudeFile) {
  const owned = new Set();
  const start = async ready => {
    const services = {
      ollama: () => require('./ollama.cjs').createServer(),
      subscriptions: () => {
        const { createServer, agents } = require('./abonnements.cjs');
        return createServer(agents, path.join(require('node:os').homedir(), '.tripudium', 'agents'));
      },
      api: () => require('./claude.cjs').serve({
        filename: claudeFile, workspace: process.env.TRIPUDIUM_WORKSPACE_ID, keepOpen: true
      })
    };
    const open = (key, n) => new Promise(resolve => {
      if (ready[key] || (key === 'api' && !claudeFile)) return resolve();
      try {
        const s = services[key]();
        s.once('error', () => { owned.delete(s); resolve(); });
        s.once('close', () => owned.delete(s));
        s.once('listening', () => { owned.add(s); resolve(); });
        if (key !== 'api') s.listen(n, host);
      } catch {
        console.error('Relais indisponible · ' + key);
        resolve();
      }
    });
    await Promise.all([open('ollama', 17854), open('subscriptions', 17855), open('api', 17848)]);
  };
  return {
    start,
    ready: state => state.ollama && state.subscriptions && (!claudeFile || state.api),
    close() {
      for (const s of owned) s.close();
    }
  };
}

// The portable Ableton studio can carry the launcher too. Prefer an existing
// installation (it may have a private API configuration). Only start local
// services when the studio actually sends a permitted /start.
function alongside(home) {
  const runtime = portable();
  const server = createServer(runtime.start, status, home, runtime.ready);
  server.once('close', runtime.close);
  server.on('error', e => {
    if (e.code !== 'EADDRINUSE') console.error('Lanceur IA indisponible.');
  });
  server.listen(port, host);
  return server;
}

function main(args) {
  // Existing Windows installations pass an absolute directory containing
  // their own startup script. Without one the unzipped project is sufficient.
  const personal = args[0] && !args[0].startsWith('--');
  const dir = personal ? args.shift() : path.resolve(__dirname, '..');
  const open = args.includes('--open'), restart = args.includes('--repair');
  const key = args.indexOf('--claude');
  const filename = key < 0 ? null : args[key + 1];
  const options = args.filter((_, i) => key < 0 || (i !== key && i !== key + 1));
  if (options.some(arg => !['--open', '--repair'].includes(arg)) ||
      (key >= 0 && (!filename || filename.startsWith('--') || personal))) {
    throw Error('Lance node src/demarrage.cjs [--repair] [--claude fichier-de-cle]');
  }
  if (personal && (process.platform !== 'win32' || !path.isAbsolute(dir) || !fs.existsSync(path.join(dir, script))))
    throw Error('Indique le dossier local de ' + script);
  const home = path.join(personal ? path.join(dir, 'Tripudium-IA') : dir, 'index.html');
  if (!fs.existsSync(home)) throw Error('Index du studio introuvable.');
  const runtime = personal ? null : portable(filename && path.resolve(filename));
  const server = createServer(runtime?.start ?? (() => run(dir)), status, home, runtime?.ready);
  if (runtime) server.once('close', runtime.close);
  const reconnect = () => repair(!!filename).catch(() => {
    console.error('Relance incomplète. Vérifie les ports locaux et le dossier du studio.');
    process.exitCode = 1;
  });
  const address = 'http://' + host + ':' + port + '/?live=1' + (personal ? '#agents' : '');
  const show = () => {
    if (process.platform === 'win32') spawn(path.join(process.env.SystemRoot, 'explorer.exe'), [address],
      { shell: false, stdio: 'ignore' }).unref();
    else console.log(address);
  };
  server.on('error', async e => {
    if (restart && e.code === 'EADDRINUSE') {
      console.log('Lanceur déjà ouvert. Vérification de sa configuration existante.');
      if (filename) console.log('Ferme le premier lanceur avant de changer le fichier de clé.');
      return reconnect();
    }
    if (open && e.code === 'EADDRINUSE') {
      try {
        const res = await fetch(address, { redirect: 'error', signal: AbortSignal.timeout(3000) });
        await res.body.cancel();
        if (res.ok && res.headers.get('x-tripudium-launcher') === '1') return show();
      } catch {}
    }
    console.error(e.code === 'EADDRINUSE' ? 'Port 17856 déjà occupé. Utilise --repair pour vérifier le lanceur existant.' : 'Lanceur indisponible.');
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    console.log('Tripudium · ' + address + '\nGarde cette fenêtre ouverte pendant le mix. Ctrl+C pour fermer le lanceur.');
    if (restart) reconnect();
    if (open) show();
  });
}
if (require.main === module) main(process.argv.slice(2));
module.exports = { createServer, run, alongside };
