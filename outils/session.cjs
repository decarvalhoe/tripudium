'use strict';
// Optional stdio client. Only a browser can poll the loopback endpoint.
// Score commands arrive on stdin, never in an HTTP request.
const http = require('node:http');
const { randomBytes } = require('node:crypto');
const { createInterface } = require('node:readline');

const host = '127.0.0.1';
const nonce = () => randomBytes(24).toString('hex');
const error = (reason, message) => ({ version: 1, ok: false, error: { reason, message } });
const allowed = origin =>
  origin === 'null' ||
  origin === 'https://decarvalhoe.github.io' ||
  /^http:\/\/127\.0\.0\.1:178(?:48|49|5[0-36])$/.test(origin);
function start() {
  let ticket = nonce(),
    session,
    origin,
    portal,
    peer,
    pending,
    seq = 0,
    ending = false,
    idle;
  const queue = [];
  const write = obj => process.stdout.write(JSON.stringify(obj) + '\n');
  const log = text => process.stderr.write(text + '\n');
  const lines = createInterface({ input: process.stdin, terminal: false, crlfDelay: Infinity });
  const server = http.createServer({ requestTimeout: 10000, headersTimeout: 8000 }, async (req, res) => {
    const answer = (status, body = {}) => {
      if (res.destroyed || res.writableEnded) return;
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      res.end(JSON.stringify(body));
    };
    try {
      const source = req.headers.origin;
      if (
        ending ||
        req.headers.host !== portal ||
        !allowed(source) ||
        !['/pair', '/next', '/end'].includes(req.url)
      )
        return answer(403);
      res.setHeader('Access-Control-Allow-Origin', source);
      res.setHeader('Vary', 'Origin');
      if (req.method === 'OPTIONS') {
        res.setHeader('Access-Control-Allow-Methods', 'POST');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Tripudium');
        res.setHeader('Access-Control-Allow-Private-Network', 'true');
        return answer(204);
      }
      const token = req.headers['x-tripudium'];
      if (req.method !== 'POST' || !token || req.headers['content-type'] !== 'application/json') return answer(403);
      const pair = req.url === '/pair';
      if (pair ? token !== ticket || session : token !== session || source !== origin) return answer(403);
      req.setEncoding('utf8');
      let data = '';
      for await (const chunk of req) {
        if ((data += chunk).length > (pair ? 80 : 2200000)) return answer(413);
      }
      const packet = JSON.parse(data);
      if (pair) {
        if (!ticket || session || token !== ticket || packet.version !== 1) return answer(403);
        ticket = null;
        session = nonce();
        origin = source;
        log('Studio appairé. Une requête JSON par ligne. Ctrl+C pour fermer.');
        arm(15000);
        return answer(200, { version: 1, session });
      }
      if (req.url === '/end') {
        answer(200);
        return finish();
      }
      if (peer || !packet || packet.seq !== (pending?.seq || 0)) return answer(409);
      if (pending) {
        if (!packet.result || typeof packet.result.ok !== 'boolean') return answer(400);
        write(packet.result);
        pending = null;
      }
      arm(15000);
      const owner = {
        answer,
        res,
        timer: setTimeout(() => {
          if (peer === owner) {
            peer = null;
            answer(200, { seq: 0 });
          }
        }, 5000)
      };
      peer = owner;
      res.once('close', () => {
        clearTimeout(owner.timer);
        if (peer === owner) peer = null;
      });
      dispatch();
    } catch {
      answer(400);
    }
  });
  function arm(ms) {
    clearTimeout(idle);
    idle = setTimeout(finish, ms);
  }
  function dispatch() {
    if (!peer || pending || !queue.length || peer.res.destroyed) return;
    while (queue.length && queue[0].error) write(queue.shift().error);
    if (!queue.length) return;
    const p = peer;
    peer = null;
    clearTimeout(p.timer);
    pending = { seq: ++seq, request: queue.shift().request };
    arm(30000);
    p.answer(200, pending);
  }
  function finish() {
    if (ending) return;
    ending = true;
    clearTimeout(idle);
    if (peer) {
      clearTimeout(peer.timer);
      peer.answer(200, { end: true });
      peer = null;
    }
    if (pending) write(error('disconnected', 'Réponse interrompue. Vérifie le journal avant de renvoyer.'));
    for (const item of queue) write(item.error || error('disconnected', 'Commande non transmise.'));
    lines.close();
    process.stdin.pause();
    server.close();
    server.closeIdleConnections?.();
    log('Session CLI fermée.');
  }
  lines.on('line', line => {
    if (ending || !line.trim()) return;
    if (queue.length >= 32) {
      log('File pleine. Attends la réponse avant la commande suivante.');
      finish();
      return;
    }
    try {
      if (line.length > 70000) throw Error();
      const r = JSON.parse(line);
      if (!r || typeof r.op !== 'string') throw Error();
      queue.push({ request: r });
    } catch {
      queue.push({ error: error('json', 'Objet JSON invalide ou trop long.') });
    }
    dispatch();
  });
  lines.on('close', finish);
  process.once('SIGINT', finish);
  process.once('SIGTERM', finish);
  server.once('error', () => {
    process.exitCode = 1;
    finish();
  });
  server.listen(0, host, () => {
    const port = server.address().port;
    portal = host + ':' + port;
    log('Tripudium · Agent → Écriture musicale → Client local');
    log('Appairage temporaire (2 min) ' + port + '.' + ticket);
    arm(120000);
    if (ending) server.close();
  });
}
module.exports = { start };
