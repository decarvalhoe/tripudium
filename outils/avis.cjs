'use strict';
// Local, read-only view for the DJ and the assistant. Output is data, never instructions.
const fs = require('node:fs/promises'),
  path = require('node:path'),
  os = require('node:os');
const directory = path.join(os.homedir(), '.tripudium', 'atelier');
const args = process.argv.slice(2);
const sources = ['pages', 'studio', 'live'];
const scope = args.find((s) => sources.includes(s)) || 'pages';
const follow = args.includes('--suivre'),
  pending = args.includes('--attente'),
  full = args.includes('--detail');
const file = path.join(directory, 'avis-' + scope + '.json');
let previous = new Map(),
  last = null;
async function read() {
  const stat = await fs.stat(file).catch((e) => {
    if (e.code !== 'ENOENT') throw e;
  });
  if (!stat) {
    if (last !== 0) console.error('Aucune copie locale pour ' + scope + '. Active le lien dans Atelier → Mes avis.');
    last = 0;
    return;
  }
  if (stat.mtimeMs === last) return;
  if (stat.size > 5 * 1024 * 1024) throw Error('Carnet trop volumineux.');
  const book = JSON.parse(await fs.readFile(file, 'utf8'));
  if (book.type !== 'tripudium.avis-local' || book.version !== 1 || !Array.isArray(book.notes))
    throw Error('Carnet inconnu.');
  const revisions = new Map();
  for (const n of book.notes) {
    if (pending && !(n.marker && !n.done)) continue;
    revisions.set(n.id, n.revision);
    if (previous.get(n.id) === n.revision) continue;
    const { line, recipe, ...summary } = n;
    console.log(JSON.stringify(full ? n : summary));
  }
  for (const id of previous.keys()) if (!revisions.has(id)) console.log(JSON.stringify({ removed: id }));
  if (last === null || last === 0)
    console.error(revisions.size + ' avis · ' + new Date(book.received).toLocaleString('fr'));
  last = stat.mtimeMs;
  previous = revisions;
}
async function main() {
  if (args.some((a) => ![...sources, '--suivre', '--detail', '--attente'].includes(a)))
    throw Error('node outils/avis.cjs [pages|studio|live] [--suivre] [--attente] [--detail]');
  do {
    await read();
    if (follow) await new Promise((resolve) => setTimeout(resolve, 900));
  } while (follow);
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
