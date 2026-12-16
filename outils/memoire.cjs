// node outils/memoire.cjs mesures.json [autres-mesures.json …] [--page index.html]
// La mémoire du set confrontée à l'écoute mesurée. Pour chaque paire de titres d'un rapport
// « mesure.cjs --titres », deux distances sont mises en regard des distances audio du titre
// entier : celle des intentions (roCraft.distance) et celle des empreintes que l'agent relève
// en écoutant quatre mesures (earDistance). Leur corrélation de rang est donnée pour chacune.
// Les empreintes viennent du rapport de rendu voisin (même nom sans « -mesures »).
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  fs = require('node:fs'),
  { pathToFileURL } = require('node:url');

const rank = v => {
  const order = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]),
    r = Array(v.length);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    for (let k = i; k <= j; k++) r[order[k][1]] = (i + j) / 2;
    i = j + 1;
  }
  return r;
};
const spearman = (a, b) => {
  const x = rank(a),
    y = rank(b),
    mean = (x.length - 1) / 2;
  let xy = 0,
    xx = 0,
    yy = 0;
  for (let i = 0; i < x.length; i++) {
    xy += (x[i] - mean) * (y[i] - mean);
    xx += (x[i] - mean) ** 2;
    yy += (y[i] - mean) ** 2;
  }
  return xy / Math.sqrt(xx * yy || 1);
};

async function main() {
  const args = process.argv.slice(2),
    files = [];
  let page0 = path.join(__dirname, '..', 'index.html');
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--page') page0 = path.resolve(args[++i]);
    else files.push(args[i]);
  }
  if (!files.length) throw Error('Usage : node outils/memoire.cjs mesures.json [autres.json …]');
  const pairs = [];
  for (const f of files)
    for (const e of JSON.parse(fs.readFileSync(f, 'utf8'))) {
      // Le rapport de rendu porte l'empreinte relevée par l'agent pour chaque titre.
      const side = path.join(path.dirname(f), e.fichier.replace(/\.wav$/i, '.json')),
        prints = new Map();
      if (fs.existsSync(side)) for (const t of JSON.parse(fs.readFileSync(side, 'utf8')).titres ?? []) if (t.empreinte) prints.set(t.titre + ' · ' + t.graine, t.empreinte);
      for (const p of e.paires ?? []) pairs.push({ ...p, style: e.titres?.[0]?.intention ? 'roDub' : null, pa: prints.get(p.a) ?? null, pb: prints.get(p.b) ?? null });
    }
  const seed = label => Number(label.split(' · ').at(-1));
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  let far;
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(page0).href);
    far = await page.evaluate(
      list =>
        list.map(([a, b, pa, pb, ro]) => ({
          intention: ro && typeof roCraft !== 'undefined' ? roCraft.distance(roCraft.identity(a), roCraft.identity(b)) : null,
          ecoute: pa && pb && typeof earDistance !== 'undefined' ? earDistance(pa, pb) : null
        })),
      pairs.map(p => [seed(p.a), seed(p.b), p.pa, p.pb, !!p.style])
    );
  } finally {
    await browser.close();
  }
  const keys = ['timbre', 'harmonie', 'rythme', 'equilibre'],
    out = { paires: pairs.length };
  const table = (name, value, rows) => {
    if (!rows.length) return;
    out[name] = { paires: rows.length };
    for (const k of keys) out[name][k] = +spearman(rows.map(i => value(i, k)), rows.map(i => pairs[i][k])).toFixed(3);
  };
  const all = pairs.map((_, i) => i);
  table('intention', i => far[i].intention, all.filter(i => far[i].intention != null));
  // Chaque mesure de l'écoute face à la même mesure du titre entier.
  const own = { timbre: 'timbre', harmonie: 'harmony', rythme: 'rhythm' };
  table('ecoute', (i, k) => far[i].ecoute[own[k] ?? 'timbre'], all.filter(i => far[i].ecoute));
  console.log(JSON.stringify(out));
  const order = all.filter(i => far[i].ecoute).sort((a, b) => far[a].ecoute.timbre - far[b].ecoute.timbre);
  for (const i of [...order.slice(0, 3), ...order.slice(-3)])
    console.log('  écoute ' + far[i].ecoute.timbre.toFixed(1) + ' · timbre ' + pairs[i].timbre + ' · rythme ' + far[i].ecoute.rhythm.toFixed(3) + ' / ' + pairs[i].rythme + ' · ' + pairs[i].a + ' / ' + pairs[i].b);
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
