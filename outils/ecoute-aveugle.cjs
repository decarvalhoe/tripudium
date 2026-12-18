// node outils/ecoute-aveugle.cjs DOSSIER_SORTIE_AUDIO ECOUTE.html
// Crée un lecteur autonome hors ligne. Les rendus restent en dehors du dépôt.
'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  { randomInt, randomBytes } = require('node:crypto');
const [root, out] = process.argv.slice(2);
if (!root || !out) throw Error('Dossier des extraits et chemin HTML requis');
const seed = randomBytes(8).toString('hex'),
  media = [],
  list = [];
for (const file of fs
  .readdirSync(root)
  .sort()
  .filter((x) => /^[a-zA-Z]+-\d+\.json$/.test(x))) {
  const stem = path.join(root, path.basename(file, '.json'));
  const item = JSON.parse(fs.readFileSync(stem + '.json', 'utf8'));
  const { style, seed, title, bpm, parts, discovery } = item;
  const flip = randomInt(2);
  if (item.span && item.audio) {
    const { audio, span, bars, start, keys, titles } = item;
    if (
      audio.length !== 2 ||
      audio.some((x) => Math.abs(x.lufs + 20) > 0.1 || x.dBTP >= -1) ||
      audio[0].n !== audio[1].n ||
      bars !== span + 8
    )
      throw Error('Niveau ou durée ' + file);
    const pair = [flip, 1 - flip].map((v) => {
      const name = stem + '-' + v;
      const audio = fs.readFileSync(name + (fs.existsSync(name + '.flac') ? '.flac' : '.wav'));
      return media.push(audio.toString('base64')) - 1;
    });
    const cues = [0, bars / 2 - 2, bars - 6].map((offset, i) => ({
      age: start - 4 + offset,
      offset,
      voice: ['Départ', 'Échange du grave', 'Sortie'][i],
      pair
    }));
    list.push({ style, seed, bpm, title: titles.join(' → '), keys, bars, span, cues, newSide: 1 - flip });
    continue;
  }
  const cues = parts.map(({ age, voice, instrument, levels }, i) => {
    if (levels.some((x) => Math.abs(x.lufs + 21) > 0.1 || x.dBTP >= -1) || levels[0].n !== levels[1].n)
      throw Error('Niveau ou durée ' + file);
    const pair = [flip, 1 - flip].map((v) => {
      const name = stem + '-' + i + '-' + v;
      const flac = fs.existsSync(name + '.flac');
      const audio = fs.readFileSync(name + (flac ? '.flac' : '.wav'));
      return media.push(audio.toString('base64')) - 1;
    });
    return { age, voice, instrument, pair };
  });
  list.push({ style, seed, title, bpm, discovery, cues, newSide: 1 - flip });
}
if (!list.length) throw Error('Aucun extrait trouvé');
if (list.some((item) => Boolean(item.span) !== Boolean(list[0].span)))
  throw Error('Séparer motifs et transitions');
for (let i = list.length - 1; i > 0; i--) {
  const j = randomInt(i + 1);
  [list[i], list[j]] = [list[j], list[i]];
}
const html = fs
  .readFileSync(path.join(__dirname, 'ecoute-aveugle.html'), 'utf8')
  .replace(/\/\*DATA\*\/\s*null/, () => JSON.stringify({ id: seed, list }).replaceAll('<', '\\u003c'))
  .replace('<!--MEDIA-->', () =>
    media
      .map((x, i) => '<script type="application/octet-stream" id="clip' + i + '">' + x + '</script>')
      .join('\n')
  );
if (!html.includes(seed) || !html.includes('id="clip0"')) throw Error('Lecteur incomplet');
fs.writeFileSync(out, html);
console.log(list.length, 'titres', media.length, 'extraits', Math.round(html.length / 1048576), 'Mio');
