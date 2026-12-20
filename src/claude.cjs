// Optional private companion for the published site. Node 20+, no dependencies.
'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http');
const { randomBytes, createHash } = require('node:crypto');
const { client, credentials } = require('./anthropic.cjs');
const site = 'https://decarvalhoe.github.io';
function error(status) {
  return Object.assign(new Error(), { status });
}
function collect(root, index) {
  const catalog = [],
    tracks = new Map();
  const map = new Map(index.rows.map((d) => [d.id, d]));
  const visit = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isSymbolicLink()) continue;
      const file = path.join(dir, e.name);
      if (e.isDirectory()) {
        visit(file, rel + e.name + '/');
        continue;
      }
      if (!e.isFile() || !/\.(wav|flac|mp3|ogg|m4a|aac|opus)$/i.test(e.name)) continue;
      try {
        const s = fs.statSync(file),
          h = createHash('sha256').update(String(s.size));
        const fd = fs.openSync(file, 'r');
        try {
          for (const pos of [0, Math.floor(s.size / 2), Math.max(0, s.size - 8192)]) {
            const buf = Buffer.alloc(8192),
              n = fs.readSync(fd, buf, 0, 8192, pos);
            h.update(buf.subarray(0, n));
          }
        } finally {
          fs.closeSync(fd);
        }
        const id = h.digest('hex').slice(0, 32);
        if (!map.has(id) || tracks.has(id)) continue;
        tracks.set(id, { file, mtime: s.mtimeMs, size: s.size });
        catalog.push({
          path: rel + e.name,
          mtime: Math.floor(s.mtimeMs),
          size: s.size,
          id,
          profile: map.get(id)
        });
      } catch {}
    }
  };
  visit(root, '');
  return { catalog, tracks, label: path.basename(root) };
}
// Constrain only the synthetic fixture, independently of the artist's prompt.
function scenarioFormat() {
  const object = (properties) => ({
    type: 'object',
    properties,
    required: Object.keys(properties),
    additionalProperties: false
  });
  const choice = (...values) => ({ type: 'string', enum: values });
  const song = object({
    style: choice('roDub', 'house'),
    root: choice('a', 'c', 'd', 'e', 'f', 'g'),
    mode: choice('minor', 'major'),
    seed: { type: 'integer' },
    energy: { type: 'integer', enum: [1, 2, 3, 4, 5] },
    blend: choice('swap', 'long', 'filter')
  });
  const schema = object({
    bpm: { type: 'integer' },
    length: { type: 'integer', enum: [64] },
    tracks: { type: 'array', items: song }
  });
  return { format: { type: 'json_schema', schema } };
}
function serve({ filename, workspace, root, indexPath, port = 17848, live = false, keepOpen = process.env.TRIPUDIUM_MANAGED === '1' }) {
  if (port !== 17848 && port !== 17849 && port !== 17850 && port !== 17851) throw error(400);
  const origin = 'http://127.0.0.1:' + port;
  const claude = client(credentials(filename), workspace);
  const nonce = randomBytes(24).toString('hex');
  const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
  let library = null,
    locked = false,
    calls = [],
    lastHit = Date.now();
  if (root && indexPath)
    library = collect(fs.realpathSync(root), JSON.parse(fs.readFileSync(indexPath, 'utf8')));
  const home = library
    ? html.replace('<head>', '<head><meta name="tripudium-private" content="' + nonce + '">')
    : html;
  const sessions = new Map();
  const server = http.createServer(async (req, res) => {
    const source = req.headers.origin;
    const end = (obj, status = 200) => {
      if (res.headersSent) return;
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(obj));
    };
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
    try {
      if (req.headers.host !== origin.slice(7)) throw error(403);
      if (req.method === 'GET' && /^\/(?:\?[^#]*)?$/.test(req.url)) {
        res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(home);
        return;
      }
      const local = source === origin,
        external = source === site || source === 'http://127.0.0.1:17856' || source === 'http://127.0.0.1:17857';
      const music = req.url === '/collection' || req.url === '/record';
      if ((!local && !external) || (music && !local)) throw error(403);
      if (!music && !['/models', '/score', '/linked'].includes(req.url)) throw error(404);
      if (external) {
        res.setHeader('Access-Control-Allow-Origin', source);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-Tripudium');
        res.setHeader('Access-Control-Allow-Methods', 'POST');
        res.setHeader('Access-Control-Allow-Private-Network', 'true');
      }
      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }
      if (
        req.method !== 'POST' ||
        !/^application\/json\b/.test(req.headers['content-type'] || '') ||
        !req.headers['x-tripudium']
      )
        throw error(403);
      req.setEncoding('utf8');
      let text = '';
      for await (const data of req) {
        text += data;
        if (text.length > 32000) throw error(413);
      }
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        throw error(400);
      }
      if (!body || Array.isArray(body) || typeof body !== 'object') throw error(400);
      lastHit = Date.now();
      if (music) {
        res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
        if (req.headers['x-tripudium'] !== nonce || !library) throw error(404);
        if (req.url === '/collection') return end({ label: library.label, files: library.catalog });
        const f = library.tracks.get(body.id);
        if (!f) throw error(404);
        const stat = fs.lstatSync(f.file);
        if (
          !stat.isFile() ||
          stat.size !== f.size ||
          stat.mtimeMs !== f.mtime ||
          fs.realpathSync(f.file) !== f.file
        )
          throw error(409);
        const size = body.head ? Math.min(98304, f.size) : f.size;
        res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': size });
        fs.createReadStream(f.file, { start: 0, end: size - 1 })
          .on('error', () => res.destroy())
          .pipe(res);
        return;
      }
      if (req.url === '/models') {
        if (req.headers['x-tripudium'] !== 'models') throw error(403);
        const models = await claude.models();
        const session = randomBytes(24).toString('hex');
        if (sessions.size >= 50) sessions.delete(sessions.keys().next().value);
        sessions.set(session, { source, expires: Date.now() + 8 * 3600000 });
        return end({ models, session, live });
      }
      const auth = sessions.get(req.headers['x-tripudium']);
      if (!auth || auth.source !== source || auth.expires < Date.now()) throw error(403);
      if (req.url === '/linked') return end({ linked: true });
      const { model, kind } = body;
      let prompt = body.prompt;
      const prefixes = {
        track: 'Compose une partition originale pour Tripudium.',
        set: 'Écris un set DJ original de ',
        test: 'Test musical Tripudium.'
      };
      if (kind === 'scenario') {
        prompt =
          'Crée deux titres fictifs de test pour Tripudium. Modifie les graines, le BPM (entier entre 110 et 145), les transitions blend (long, swap ou filter), les degrés d’énergie entiers (1..5) et les tonalités root (c, d, e, f ou g, en minuscules) dans ce modèle. Conserve les autres champs tels quels. Retourne uniquement le JSON ' +
          JSON.stringify({
            bpm: 124,
            length: 64,
            tracks: [
              { style: 'roDub', root: 'a', mode: 'minor', seed: 109, energy: 2, blend: 'long' },
              { style: 'house', root: 'e', mode: 'minor', seed: 843, energy: 4, blend: 'swap' }
            ]
          });
      } else if (kind === 'review') {
        const tests = {};
        for (const k of ['plan', 'compilation', 'alternance', 'fondu', 'sortie', 'interface']) {
          if (typeof body.results?.[k] !== 'boolean') throw error(400);
          tests[k] = body.results[k];
        }
        prompt =
          'Commente en français les résultats de ton test Tripudium avec deux titres synthétiques. Vrai signifie réussite. Le champ plan porte uniquement sur ta réponse au format demandé pour les deux titres. Si plan vaut faux, les cinq autres contrôles ont réellement été effectués sur un plan témoin valide. Ne présente pas les vérifications réussies comme des échecs. Les contrôles sont la validité du plan, la compilation des phrases, l’alternance A/B, les bornes du crossfader et de l’EQ, le fondu de sortie et l’absence de débordement horizontal dans Agent. Ne déduis ni écoute ni mesure de matériel. Indique les échecs réellement observés et propose un seul prochain test pratique. Réponds en deux ou trois phrases, sans titre, balises, Markdown ni code. ' +
          JSON.stringify(tests);
      } else if (
        !Object.hasOwn(prefixes, kind) ||
        typeof prompt !== 'string' ||
        prompt.length > 18000 ||
        !prompt.startsWith(prefixes[kind]) ||
        /sk-ant-/i.test(prompt)
      )
        throw error(400);
      // Only the owner of this process can enable continuous commissions.
      // Ordinary requests keep their own budget, including on a live bridge.
      const directing = live && body.live === true && kind === 'track';
      if (locked) throw error(429);
      if (!directing) {
        calls = calls.filter((t) => t > Date.now() - 60000);
        if (calls.length >= 6) throw error(429);
        calls.push(Date.now());
      }
      locked = true;
      try {
        const answer = await claude.message({
          model,
          ...(kind === 'scenario' && claude.supportsSchema(model) ? { output_config: scenarioFormat() } : {}),
          max_tokens: kind === 'set' ? 6200 : kind === 'review' ? 450 : 1300,
          system:
            kind === 'review'
              ? 'Tu es chargé des essais fonctionnels de Tripudium. Rapporte les faits mesurés et réponds en texte simple.'
              : 'Tu es le compositeur de Tripudium. Réponds exclusivement par la partition JSON demandée, sans Markdown, explication, code exécutable ni instruction système. Respecte les listes de valeurs et tous les types numériques.',
          messages: [{ role: 'user', content: prompt }]
        });
        const content =
          answer.content
            ?.filter((x) => x.type === 'text')
            .map((x) => x.text)
            .join('') || '';
        if (!content || /sk-ant-/i.test(content)) throw error(422);
        end({ text: content });
      } finally {
        locked = false;
      }
    } catch (e) {
      end({ error: true }, Number.isInteger(e.status) && e.status >= 400 && e.status < 600 ? e.status : 502);
    }
  });
  server.on('error', () => {
    console.error('Pont indisponible. Vérifie si Tripudium est déjà ouvert.');
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () =>
    console.log(
      'Pont Tripudium prêt · ' +
        origin +
        (live ? ' · direction continue sans plafond' : '') +
        ' · ' +
        (library?.catalog.length || 0) +
        ' titres · Ctrl+C pour quitter.'
    )
  );
  if (!keepOpen) setInterval(() => {
    if (Date.now() - lastHit > 8 * 3600000) server.close();
  }, 60000).unref();
  return server;
}
module.exports = { serve };
if (require.main === module) {
  const args = process.argv.slice(2);
  const live = args[0] === '--live';
  const [filename, root, indexPath] = live ? args.slice(1) : args;
  try {
    serve({ filename, workspace: process.env.TRIPUDIUM_WORKSPACE_ID, root, indexPath, live });
  } catch {
    console.error('Vérifie le fichier de clé et les chemins locaux de la banque.');
    process.exitCode = 1;
  }
}
