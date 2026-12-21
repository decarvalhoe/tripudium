'use strict';
// Embed the published set recipes so the local studio also works offline.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const names = ['', 'niches/'].flatMap((dir) =>
  fs
    .readdirSync(path.join(root, 'sets', dir))
    .filter((f) => f.endsWith('.json') && f !== 'Goa-H-140.json')
    .sort()
    .map((f) => dir + f)
);
const rows = names.map((name) => [
  path.basename(name, '.json'),
  JSON.parse(fs.readFileSync(path.join(root, 'sets', name), 'utf8'))
]);
const literal =
  'const liveEditions = [\n' +
  rows.map((row) => row[0]==='goaTrance' ? '  ["goaTrance",goaEdition.plan()]' : '  ' + JSON.stringify(row).replace(/</g, '\\u003c')).join(',\n') +
  '\n];';
const file = path.join(root, 'index.html');
const html = fs.readFileSync(file, 'utf8');
const re = /const liveEditions = \[[\s\S]*?\n\];/;
if (!re.test(html)) throw Error('Catalogue absent.');
// The old plan URL remains a file alias. Never list it a second time.
const goa = rows.find(([key])=>key==='goaTrance')[1];
const alias = path.join(root,'sets','Goa-H-140.json');
const source = fs.readFileSync(path.join(root,'sets','niches','goaTrance.json'),'utf8');
const data = /const library = \/\* goa-repertoire \*\/ [^\n]+;/;
if (!data.test(html)) throw Error('Répertoire Goa absent.');
const next = html.replace(data, () => 'const library = /* goa-repertoire */ ' + JSON.stringify(goa).replace(/</g,'\\u003c') + ';').replace(re, () => literal);
if (process.argv.includes('--write')) {
  fs.writeFileSync(file,next);
  fs.writeFileSync(alias,source);
} else if (next!==html || fs.readFileSync(alias,'utf8')!==source)
  throw Error('Actualise le catalogue avec node outils/catalogue-live.cjs --write');
console.log(
  names.length,
  'sets ·',
  rows.reduce((n, [, v]) => n + v.tracks.length, 0),
  'titres'
);
