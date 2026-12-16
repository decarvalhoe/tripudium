// node outils/ecoutes-gestes.cjs dossier-du-banc dossier-de-diffusion
// Le lecteur file:// ouvre seulement deux FLAC à la fois. Entrées de confiance = sorties de gestes.cjs.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const [, , input, output] = process.argv;
assert.ok(input && output, 'Indiquer les dossiers du banc et du lecteur');
const records = JSON.parse(fs.readFileSync(path.join(input, 'mesures.json'), 'utf8'));
const ids = ['07', '08', '09', '10', '11'];
const table = [];
assert.equal(records.length, 20);
fs.mkdirSync(path.join(output, 'Audio'), { recursive: true });
fs.mkdirSync(path.join(output, 'Code'), { recursive: true });
for (const id of ids) {
  const parts = records.filter(v => v.id === id);
  const ref = parts.find(v => v.on && !v.isolated);
  assert.ok(ref);
  const { key, seed, title, age, persona, bpm, instrument, code, lane } = ref;
  const first = parts.find(v => !v.on && !v.isolated);
  const row = {
    id,
    key,
    seed,
    title,
    age,
    persona,
    bpm,
    instrument,
    lane,
    old: first.old,
    hits: [first.hits, ref.hits],
    code
  };
  fs.writeFileSync(path.join(output, 'Code', id + '.txt'), code + '\n');
  for (const group of ['piste', 'mix']) {
    const media = {};
    for (const side of ['A', 'B']) {
      const file = id + '-' + group + '-' + side;
      const info = parts.find(v => v.file === file);
      assert.ok(info && info.seed === seed && info.rate === ref.rate && info.n === ref.n && info.bpm === bpm);
      assert.ok(info.dBTP <= -1 && Math.abs(info.lufs - (group === 'mix' ? -18 : -24)) < 0.1, file);
      const audio = execFileSync(
        'ffmpeg',
        [
          '-v',
          'error',
          '-i',
          path.join(input, file + '.wav'),
          '-map_metadata',
          '-1',
          '-c:a',
          'flac',
          '-f',
          'flac',
          'pipe:1'
        ],
        { maxBuffer: 8 * 1024 * 1024, windowsHide: true }
      );
      assert.equal(audio.subarray(0, 4).toString(), 'fLaC');
      media[side] = audio.toString('base64');
    }
    const file = id + '-' + group;
    fs.writeFileSync(
      path.join(output, 'Audio', file + '.js'),
      'document.currentScript.take(' + JSON.stringify(media) + ');\n'
    );
  }
  table.push(row);
}
const template = fs.readFileSync(path.join(__dirname, 'gestes.html.in'), 'utf8');
const bundle = { rows: table, show: fs.existsSync(path.join(output, 'Ecouter.html')) };
const html = template.replace('__DATA__', () => JSON.stringify(bundle).replaceAll('<', '\\u003c'));
fs.writeFileSync(path.join(output, 'Ouvrir.html'), html);
fs.copyFileSync(path.join(__dirname, '../index.html'), path.join(output, 'Tripudium.html'));
fs.writeFileSync(
  path.join(output, 'Mesures.json'),
  JSON.stringify(
    records.map(({ code, ...rest }) => rest),
    null,
    2
  ) + '\n'
);
console.log('5 études · 10 paires · ' + output);
