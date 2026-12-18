#!/usr/bin/env node
// Staging on an origin already accepted by the standalone music relays.
// No directory listing, disk writes, model calls or auto-opening a browser.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');

const host = '127.0.0.1';
const studio = 17853;
const address = host + ':' + studio;
const pages = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/src/ollama.cjs', 'src/ollama.cjs'],
  ['/src/abonnements.cjs', 'src/abonnements.cjs']
]);

async function start(args) {
  if (args.length > 1 || (args.length && args[0] !== '--ollama')) {
    throw Error('Utilise node outils/studio-local.cjs ou ajoute --ollama.');
  }
  const html = fs.readFileSync(path.join(__dirname, '../index.html'));
  const web = http.createServer((req, res) => {
    const name = pages.get(req.url.split('?')[0]);
    const head = req.method === 'HEAD';
    if (req.headers.host !== address || !(head || req.method === 'GET') || !name) {
      res.writeHead(404).end();
      return;
    }
    const app = name === 'index.html';
    let data;
    try {
      data = app ? html : fs.readFileSync(path.join(__dirname, '..', name));
    } catch {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': app ? 'text/html; charset=utf-8' : 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY'
    });
    res.end(head ? undefined : data);
  });
  const servers = [];
  function close() {
    for (const s of servers.splice(0)) {
      s.close();
      s.closeAllConnections();
    }
  }
  async function bind(server, port) {
    server.listen(port, host);
    await once(server, 'listening');
    servers.push(server);
  }
  try {
    await bind(web, studio);
    if (args.length) await bind(require('../src/ollama.cjs').createServer(), 17854);
  } catch (e) {
    close();
    if (e.code === 'EADDRINUSE')
      throw Error('Port ' + e.port + ' occupé. Aucun service existant n’a été arrêté.');
    throw e;
  }
  process.once('SIGINT', close);
  process.once('SIGTERM', close);
  console.log('Tripudium · http://' + address + '/?live=acidTek&set=128.peak.141425');
  console.log(args.length ? 'Relais Ollama sur le port 17854. Choisis le modèle dans Agent.' : 'Studio seul.');
  console.log('Ctrl+C pour arrêter.');
}

start(process.argv.slice(2)).catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});
