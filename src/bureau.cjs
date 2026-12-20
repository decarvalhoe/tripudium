'use strict';
// Transport between the visible window and its own Node process. Only the
// private input pipe can stop the service. No HTTP endpoint controls the PC.
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const { createServer, portable, status } = require('./demarrage.cjs');
const host = '127.0.0.1';
const port = 17856;
const base = 'http://' + host + ':' + port;
const home = path.resolve(__dirname, '..', 'index.html');

function run(args) {
  if (args.length && (args.length !== 2 || args[0] !== '--claude' || !path.isAbsolute(args[1])))
    throw Error('Option locale invalide');
  if (!fs.statSync(home).isFile()) throw Error('Studio absent');
  const runtime = portable(args[1]);
  const server = createServer(runtime.start, status, home, runtime.ready);
  const input = readline.createInterface({ input: process.stdin, terminal: false });
  let closed = false,
    serial = 0,
    last = 0,
    timer,
    starting = false;
  const send = (data) => process.stdout.write(JSON.stringify(data) + '\n');
  async function refresh() {
    const current = ++serial;
    const report = await status();
    if (!closed && current === serial) send({ state: 'listening', last, ...report });
  }
  function close(code) {
    if (closed) return;
    closed = true;
    clearInterval(timer);
    input.close();
    process.stdin.pause();
    server.close();
    server.closeAllConnections();
    runtime.close();
    // Bound shutdown even with an outstanding probe or a slow model.
    process.exitCode = code;
    setTimeout(() => process.exit(code), 1500).unref();
  }
  server.on('error', (e) => {
    send({ state: e.code === 'EADDRINUSE' ? 'busy' : 'unavailable' });
    close(1);
  });
  server.on('request', (req, res) => {
    if (req.method !== 'POST' || req.url !== '/start') return;
    res.once('finish', () => {
      if (res.statusCode !== 200 || closed) return;
      last = Date.now();
      refresh();
    });
  });
  input.on('close', () => close(0));
  process.stdout.on('error', () => close(1));
  input.on('line', async (line) => {
    if (line === 'stop') return close(0);
    if (line !== 'start' || closed || starting || !server.listening) return;
    starting = true;
    try {
      // Same lock and same fixed empty request as the browser.
      const r = await fetch(base + '/start', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
        headers: { Origin: base, 'Content-Type': 'application/json', 'X-Tripudium': 'start' },
        body: '{}'
      });
      await r.body?.cancel();
      if (!r.ok) throw Error('Relais');
    } catch {
      if (!closed) send({ state: 'retry' });
    } finally {
      starting = false;
    }
  });
  server.listen(port, host, () => {
    refresh();
    timer = setInterval(refresh, 15000);
  });
}

if (require.main === module) run(process.argv.slice(2));
