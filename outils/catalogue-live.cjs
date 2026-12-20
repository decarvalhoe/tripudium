'use strict';
// Embed the published set recipes so the local studio also works offline.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const names = ['', 'niches/'].flatMap((dir) =>
  fs
    .readdirSync(path.join(root, 'sets', dir))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => dir + f)
);
const rows = names.map((name) => [
  path.basename(name, '.json'),
  JSON.parse(fs.readFileSync(path.join(root, 'sets', name), 'utf8'))
]);
const literal =
  'const liveEditions = [\n' +
  rows.map((row) => '  ' + JSON.stringify(row).replace(/</g, '\\u003c')).join(',\n') +
  '\n];';
const file = path.join(root, 'index.html');
const html = fs.readFileSync(file, 'utf8');
const re = /const liveEditions = \[[\s\S]*?\n\];/;
if (!re.test(html)) throw Error('Catalogue absent.');
if (process.argv.includes('--write'))
  fs.writeFileSync(
    file,
    html.replace(re, () => literal)
  );
else if (html.match(re)[0] !== literal)
  throw Error('Actualise le catalogue avec node outils/catalogue-live.cjs --write');
console.log(
  names.length,
  'sets ·',
  rows.reduce((n, [, v]) => n + v.tracks.length, 0),
  'titres'
);
