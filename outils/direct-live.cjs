#!/usr/bin/env node
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { Desk } = require('../src/ableton.cjs');
const host = '127.0.0.1',
  port = 17857;
const studio = 'http://' + host + ':' + port;
function server(desk = new Desk()) {
  return http.createServer(async (req, res) => {
    const reply = (code, obj) => {
      res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(obj));
    };
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
    if (req.headers.host !== studio.slice(7)) return reply(403, { error: 'Hôte local uniquement.' });
    if (req.method === 'GET' && req.url === '/health') return reply(200, { studio: 'tripudium-live' });
    if (req.method === 'GET' && ['/', '/index.html'].includes(req.url.split('?')[0])) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(path.resolve(__dirname, '../index.html')).pipe(res);
    }
    if (req.method !== 'POST' || req.url !== '/live') return reply(404, { error: 'Service inconnu.' });
    if (
      req.headers.origin !== studio ||
      req.headers['x-tripu'] !== 'live' ||
      req.headers['content-type'] !== 'application/json'
    )
      return reply(403, { error: 'Utilise le studio local.' });
    try {
      let size = 0;
      const body = [];
      for await (const chunk of req) {
        if ((size += chunk.length) > 1536 * 1024) return reply(413, { error: 'Partition trop grande.' });
        body.push(chunk);
      }
      const request = JSON.parse(Buffer.concat(body).toString('utf8'));
      const result = await desk.handle(request);
      reply(200, result);
    } catch (e) {
      const message =
        e.message === 'fetch failed'
          ? 'Producer Pal inaccessible sur le port 3350. Vérifie le device dans Live.'
          : e.message;
      reply(400, { error: message });
    }
  });
}
if (require.main === module) {
  const desk = new Desk(),
    app = server(desk);
  const url = studio + '/?ableton=1';
  function open() {
    console.log('Tripudium · Live → ' + url);
    if (process.platform === 'win32' && process.argv.includes('--ouvrir')) {
      require('node:child_process').execFile('explorer.exe', [url], { windowsHide: true }, () => {});
    }
  }
  app.on('error', async (e) => {
    if (e.code === 'EADDRINUSE') {
      try {
        const r = await fetch(studio + '/health', { redirect: 'error', signal: AbortSignal.timeout(1200) });
        if ((await r.json()).studio === 'tripudium-live') return open();
      } catch {}
    }
    console.error(e.code === 'EADDRINUSE' ? 'Port déjà utilisé. Vérifie ' + studio + '/health.' : e.message);
    process.exitCode = 1;
  });
  let launcher;
  app.listen(port, host, () => {
    if (process.argv.includes('--agents')) {
      launcher = require('../src/demarrage.cjs').alongside(path.resolve(__dirname, '../index.html'));
    }
    open();
  });
  const halt = async () => {
    app.close();
    if (launcher?.listening) launcher.close();
    try {
      await desk.handle({ action: 'stop' });
    } finally {
      desk.pilot.close();
    }
  };
  process.once('SIGINT', halt);
  process.once('SIGTERM', halt);
}
module.exports = { server, studio };
