// Relais facultatif local. Node 20+. Aucun module externe, aucun canal de contrôle entrant.
'use strict';
const fs = require('node:fs'),
  http = require('node:http'),
  dgram = require('node:dgram'),
  { randomBytes } = require('node:crypto');
const host = '127.0.0.1',
  token = () => '/' + randomBytes(18).toString('hex') + '/';
const scalars = {
  bpm: 500,
  bar: 1e7,
  phase: 1,
  phrase: 1,
  deck: 1,
  cross: 1,
  blend: 1,
  style: 99,
  role: 3,
  motif: 1,
  drive: 1,
  auto: 1,
  black: 1,
  running: 1,
  mode: 13,
  palette: 7
};
const fields = ['T', 'speed', 'light', 'detail', 'fadeT', 'mode', 'prevMode'],
  channels = ['amp', 'colA', 'colB', 'oldA', 'oldB'],
  // Huit voix de la partition, huit nombres chacune, pour les images qui la lisent.
  LANES = 64,
  // One object per note and the speed at which each one ages. Optional.
  lists = { objs: 128, pace: 32 };
function validate({ signal: s, view: v }) {
  // Une page d'avant ces images n'envoie pas les voix.
  v.lanes ??= Array(LANES).fill(0);
  if (
    Object.keys(s).length !== Object.keys(scalars).length ||
    Object.keys(v).filter(k => !(k in lists) && k !== 'guard').length !== fields.length + channels.length + 1
  )
    throw Error();
  for (const [k, max] of Object.entries(scalars))
    if (!Number.isFinite(s[k]) || s[k] < 0 || s[k] > max) throw Error(k);
  for (const k of fields) if (!Number.isFinite(v[k]) || Math.abs(v[k]) > 1e8) throw Error(k);
  for (const k of channels)
    if (!Array.isArray(v[k]) || v[k].length !== 3 || !v[k].every(n => Number.isFinite(n) && Math.abs(n) < 64))
      throw Error(k);
  if (!Array.isArray(v.lanes) || v.lanes.length !== LANES || !v.lanes.every(n => Number.isFinite(n) && Math.abs(n) < 1e6))
    throw Error('lanes');
  for (const [k, size] of Object.entries(lists))
    if (k in v && (!Array.isArray(v[k]) || v[k].length !== size || !v[k].every(n => Number.isFinite(n) && Math.abs(n) < 64)))
      throw Error(k);
  if ('guard' in v && typeof v.guard !== 'boolean') throw Error('guard');
  if (!s.running || s.mode === 7) s.black = 1;
  return { signal: s, view: v };
}
function oscString(str) {
  const a = Buffer.alloc((str.length + 4) & ~3);
  a.write(str);
  return a;
}
function bundle(state) {
  const b = Buffer.alloc(16);
  b.write('#bundle');
  b[15] = 1;
  const out = [b];
  for (const k of Object.keys(scalars)) {
    const s = oscString('/tripudium/' + k),
      n = Buffer.alloc(4),
      v = Buffer.alloc(4);
    v.writeFloatBE(state[k]);
    n.writeUInt32BE(s.length + 8);
    out.push(n, s, oscString(',f'), v);
  }
  return Buffer.concat(out);
}
// Recréation de la scène avec les mêmes shaders, sans l'éditeur, l'audio, la mire ou les légendes.
function spectator(html) {
  const match = k => html.match(new RegExp('const ' + k + ' = \x60([\\s\\S]*?)\x60;'))?.[1];
  const f = match('FRAG'),
    v = match('VERT');
  const start = html.indexOf('function createRenderer(cv'),
    end = html.indexOf('// Lightweight monitor');
  if (!f || !v || start < 0 || end < start || !html.includes('tripudium-regie'))
    throw Error('Utiliser le fichier index.html de Tripudium avec la direction artistique.');
  return (
    '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Tripudium · scène</title>' +
    '<style>body{margin:0;background:#000;display:grid;place-items:center;height:100vh;overflow:hidden}canvas{width:min(100vw,177.777778vh);aspect-ratio:16/9;visibility:hidden}</style>' +
    '<canvas></canvas><script>const FRAG=' +
    JSON.stringify(f) +
    ',VERT=' +
    JSON.stringify(v) +
    ';\n' +
    html.slice(start, end) +
    '(' +
    screen.toString() +
    ')();</script></html>'
  );
}
function screen() {
  const c = document.querySelector('canvas'),
    link = new EventSource('events');
  let last = 0,
    view = null,
    score = [],
    pace = 0,
    draw;
  Object.assign(window, {
    plain: {},
    aspect: 16 / 9,
    say: () => {},
    labelSpec: () => null,
    outputState: () => view,
    outputGeometry: () => ({
      stretch: [1, 1],
      flip: [1, 1],
      turn: 0,
      H: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      crop: [0, 0, 1, 1],
      edges: [0, 0, 0, 0],
      gammaV: 1
    })
  });
  draw = createRenderer(c, 'scene');
  if (!draw) throw Error('WebGL 2 requis pour la scène.');
  function black() {
    c.style.visibility = 'hidden';
    view = null;
  }
  link.onerror = black;
  link.onmessage = e => {
    const data = JSON.parse(e.data);
    if (data.signal.black) {
      black();
      return;
    }
    view = { ...data.view, grid: false, sharedGrid: false, black: false, caption: false };
    score = data.view.lanes;
    pace = data.signal.bpm / 15000;
    last = performance.now();
  };
  // Élimine les images périmées. La cadence dépend de la source, pas de la file réseau.
  function paint(t) {
    requestAnimationFrame(paint);
    if (t - last > 950) {
      if (c.style.visibility !== 'hidden') black();
      return;
    }
    if (!view) return;
    if (t - last > 116 && c.style.visibility === 'visible') return;
    const h = Math.min(
      2160,
      Math.max(18, Math.round(Math.min((innerWidth * 9) / 16, innerHeight) * devicePixelRatio))
    );
    // Between messages, continue the same beat-based phase for at most 100 ms.
    const base = view.T;
    const late = Math.max(0, Math.min(t - last, 100));
    view.T = base + late * 0.001 * view.speed;
    // The wheels keep turning between two messages, but never past the next step.
    view.lanes = score.slice();
    for (let i = 0; i < score.length; i += 8) {
      if (!score[i + 3]) continue;
      const steps = Math.min(late * pace, 0.999 - (score[i + 1] % 1));
      view.lanes[i + 1] += steps;
      view.lanes[i + 2] *= Math.exp(-late / 150);
      view.lanes[i + 4] = Math.min(1, score[i + 4] + steps / Math.max(1, score[i + 5]));
    }
    const objs = view.objs;
    if (objs && view.pace)
      view.objs = objs.map((n, i) => (i % 4 === 3 ? Math.min(1, n + late * 0.001 * view.pace[i >> 2]) : n));
    draw(t, Math.round((h * 16) / 9), h);
    view.T = base;
    view.objs = objs;
    c.style.visibility = 'visible';
  }
  requestAnimationFrame(paint);
}
// Optional dedicated Resolume overlay. The operator chooses exactly one layer and arms the sender.
function overlay(layer) {
  if (!Number.isInteger(layer) || layer < 1 || layer > 128) throw Error('Choisir une couche de 1 à 128.');
  const address = oscString('/composition/layers/' + layer + '/video/opacity');
  let previous = 0,
    at = 0;
  return (s, now = Date.now()) => {
    const dark = s.black || !s.running;
    if (!dark && !s.auto) {
      at = 0;
      return null;
    }
    const target = dark ? 0 : (s.blend ? 0.16 : ([0.19, 0.49, 0.09, 0.32][s.role] ?? 0.19)) + 0.13 * s.drive;
    const t = at ? Math.max(0, now - at) : 50;
    previous = dark ? 0 : previous + (target - previous) * (1 - Math.exp(-Math.min(160, t) / 320));
    at = now;
    const result = Buffer.alloc(4);
    result.writeFloatBE(previous);
    return Buffer.concat([address, oscString(',f'), result]);
  };
}
async function start(file, port = 0, layer = null) {
  const encoder = layer === null ? bundle : overlay(layer);
  if (layer !== null && !port) throw Error('Port OSC requis.');
  if (!Number.isInteger(port) || (port !== 0 && (port < 1024 || port > 65535)))
    throw Error('Port OSC local entre 1024 et 65535.');
  const root = token(),
    stage = token(),
    clients = new Set(),
    socket = port ? dgram.createSocket('udp4') : null;
  const html = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  const scene = spectator(html),
    desk = html.replace(
      '<head>',
      '<head><meta name="tripudium-regie" content="' + port + '" data-layer="' + (layer ?? '') + '">'
    );
  let origin = '',
    last = 0,
    saved,
    closed = false;
  const send = data => {
    const msg = 'data: ' + JSON.stringify(data) + '\n\n';
    for (const c of clients) if (!c.writableNeedDrain) c.write(msg);
    if (socket) {
      const message = encoder(data.signal);
      if (message) socket.send(message, port, host);
    }
  };
  if (socket) socket.on('error', e => console.warn('OSC · ' + e.message));
  const watchdog = setInterval(() => {
    if (saved && Date.now() - last > 850) {
      const signal = { ...saved, black: 1, auto: 0, running: 0, motif: 0, role: 0, blend: 0, drive: 0 };
      saved = null;
      send({ signal, view: null });
    }
  }, 100);
  const server = http.createServer(async (req, res) => {
    const done = (code, text = '') => {
      res.writeHead(code);
      res.end(text);
    };
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    if ('http://' + req.headers.host !== origin) return done(403);
    if (req.method === 'GET' && [root + 'Direction.html', stage + 'scene'].includes(req.url)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return done(200, req.url === stage + 'scene' ? scene : desk);
    }
    if (
      req.method === 'GET' &&
      req.url === stage + 'events' &&
      (!req.headers.origin || req.headers.origin === origin)
    ) {
      if (clients.size >= 6) return done(503);
      res.writeHead(200, { 'Content-Type': 'text/event-stream', Connection: 'keep-alive' });
      res.write('retry: 1500\n\n');
      clients.add(res);
      res.on('close', () => clients.delete(res));
      return;
    }
    if (req.method !== 'POST' || req.url !== root + 'frame') return done(404);
    if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json') return done(403);
    try {
      let raw = '';
      req.setEncoding('utf8');
      for await (const piece of req) {
        raw += piece;
        if (raw.length > 3072) return done(413);
      }
      const data = validate(JSON.parse(raw));
      if (Date.now() - last < 24 && !data.signal.black) return done(204);
      last = Date.now();
      saved = data.signal;
      send(data);
      done(204);
    } catch {
      done(400);
    }
  });
  server.requestTimeout = 4000;
  try {
    await new Promise((ok, no) => {
      server.once('error', no);
      server.listen(0, host, ok);
    });
  } catch (e) {
    clearInterval(watchdog);
    if (socket) socket.close();
    throw e;
  }
  origin = 'http://' + host + ':' + server.address().port;
  return {
    url: origin + root + 'Direction.html',
    scene: origin + stage + 'scene',
    close() {
      if (closed) return;
      closed = true;
      clearInterval(watchdog);
      if (saved)
        send({
          signal: { ...saved, black: 1, running: 0, auto: 0, role: 0, motif: 0, drive: 0, blend: 0 },
          view: null
        });
      for (const c of clients) c.end();
      server.close();
      server.closeAllConnections();
      if (socket) socket.close();
    }
  };
}
module.exports = { start, overlay };
if (require.main === module) {
  const [file = 'index.html', flag, port, channel, ...extra] = process.argv.slice(2);
  if (
    extra.length ||
    (flag !== undefined &&
      (!['--osc', '--resolume'].includes(flag) ||
        !/^\d+$/.test(port) ||
        !Number(port) ||
        (flag === '--resolume' ? !/^\d+$/.test(channel) : channel !== undefined)))
  )
    throw Error('node src/regie.cjs index.html [--osc 9000 | --resolume 7000 3]');
  const layer = flag === '--resolume' ? Number(channel) : null;
  start(file, flag ? Number(port) : 0, layer)
    .then(s => {
      console.log(
        'Ouvrir dans Chrome puis cocher Sortie locale\n' +
          s.url +
          '\nSource navigateur OBS · 1920 × 1080\n' +
          s.scene +
          '\n' +
          (flag
            ? 'OSC sur 127.0.0.1, port ' + port + (layer ? ' · Resolume, opacité couche ' + layer : '')
            : 'OSC inactif') +
          '\nAdresses temporaires · Ctrl+C pour terminer.'
      );
      process.once('SIGINT', () => s.close());
      process.once('SIGTERM', () => s.close());
    })
    .catch(e => {
      console.error(e.message);
      process.exitCode = 1;
    });
}
