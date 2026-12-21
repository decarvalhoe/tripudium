'use strict';
// A one-way copy of the review book on the musician's PC. No file read,
// model, user supplied filename, shell command or credential on this route.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const host = '127.0.0.1',
  port = 17859,
  limit = 4 * 1024 * 1024;
const directory = path.join(os.homedir(), '.tripudium', 'atelier');
const origins = new Map([
  ['https://decarvalhoe.github.io', 'pages'],
  ['http://127.0.0.1:17856', 'studio'],
  ['http://127.0.0.1:17857', 'live'],
]);
const fileOf = (root, name) => path.join(root, 'avis-' + name + '.json');
function validNote(a) {
  const string = (s, n) => typeof s === 'string' && s.length <= n;
  const id = (s) => string(s, 90) && /^[A-Za-z0-9-]+$/.test(s);
  const bar = (b) => Number.isInteger(b) && b >= 1 && b <= 256;
  return (
    a &&
    id(a.id) &&
    id(a.revision) &&
    Number.isSafeInteger(a.updated) &&
    ['A', 'B'].includes(a.deck) &&
    string(a.seedKey, 128) &&
    string(a.title, 160) &&
    bar(a.from) &&
    bar(a.to) &&
    a.from <= a.to &&
    string(a.voice, 40) &&
    string(a.comment, 600) &&
    Array.isArray(a.tags) &&
    a.tags.length <= 12 &&
    a.tags.every((t) => string(t, 40)) &&
    ['note', 'keep', 'change'].includes(a.vote)
  );
}
function inbox(root = directory) {
  let busy = false;
  return http.createServer({ requestTimeout: 6000, headersTimeout: 4000 }, async (req, res) => {
    const send = (status, body = {}) => {
      res.writeHead(status, {
        'Cache-Control': 'no-store',
        Vary: 'Origin',
        'Content-Type': 'application/json',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(JSON.stringify(body));
    };
    const origin = req.headers.origin;
    if (req.headers.host !== host + ':' + req.socket.localPort || !origins.has(origin)) return send(403);
    if (req.url !== '/avis') return send(404);
    res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'POST');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Tripudium');
      res.setHeader('Access-Control-Allow-Private-Network', 'true');
      return send(204);
    }
    if (
      req.method !== 'POST' ||
      req.headers['x-tripudium'] !== 'avis-v1' ||
      req.headers['content-type'] !== 'application/json'
    )
      return send(403);
    const length = Number(req.headers['content-length']);
    if (!Number.isSafeInteger(length) || length < 2 || length > limit) return send(413);
    if (busy) return send(429);
    busy = true;
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > limit) return send(413);
        chunks.push(chunk);
      }
      let data;
      try {
        data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        return send(400);
      }
      if (
        data?.type !== 'tripudium.avis-local' ||
        data.version !== 1 ||
        !Array.isArray(data.notes) ||
        data.notes.length > 2500 ||
        !data.notes.every(validNote)
      )
        return send(400);
      const name = origins.get(origin),
        file = fileOf(root, name);
      await fs.mkdir(root, { mode: 0o700, recursive: true });
      const stamp = Date.now();
      const snapshot = { type: data.type, version: 1, origin, received: stamp, notes: data.notes };
      const tmp = file + '.' + require('node:crypto').randomUUID() + '.tmp';
      try {
        await fs.writeFile(tmp, JSON.stringify(snapshot), { mode: 0o600, flag: 'wx' });
        await fs.rename(tmp, file);
      } finally {
        await fs.unlink(tmp).catch(() => {});
      }
      send(200, { version: 1, received: stamp, count: snapshot.notes.length });
    } catch {
      send(503);
    } finally {
      busy = false;
    }
  });
}
function start(owner) {
  const server = inbox();
  server.on('error', (e) => {
    if (e.code !== 'EADDRINUSE') console.error('Copie locale des avis indisponible.');
    if (!owner) process.exitCode = 1;
  });
  if (owner)
    owner.once('close', () => {
      server.close();
      server.closeAllConnections();
    });
  server.listen(port, host, () => {
    if (!owner) console.log('Atelier prêt · réception locale des avis');
  });
  return server;
}
if (require.main === module) start();
module.exports = { inbox, start };
