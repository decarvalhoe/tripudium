// node outils/lecteur.cjs set.wav set.json prises [sortie.html]
// Lecteur autonome d'un rendu roDub et de sa prise de code. Tous les chemins
// incorporés sont relatifs au lecteur. Les médias restent sur le poste du DJ.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');
const { strict: assert } = require('node:assert');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function build(wav, report, dir, output) {
  assert.ok(wav && report && dir, 'Indiquer un WAV ou MP3, le rapport du rendu et le dossier des prises');
  const home = path.dirname(path.resolve(wav));
  const destination = output ? path.resolve(output) : path.join(home, 'Ecouter.html');
  assert.equal(path.dirname(destination), home, 'Garder le lecteur à côté du son');
  assert.equal(path.dirname(path.resolve(dir)), home, 'Garder le dossier des prises à côté du son');
  assert.ok(fs.statSync(wav).isFile() && /\.(mp3|wav)$/i.test(wav));
  const r = read(report),
    list = read(path.join(dir, 'Liste.json'));
  assert.equal(r.niche, 'roDub');
  assert.equal(r.graine, list.seed);
  assert.equal(r.mesures, list.count);
  assert.equal(r.titres.length, list.titles.length);
  assert.ok(!r.erreurs?.length);
  const bytes = fs.readFileSync(path.join(dir, 'Tripudium-Nuit.tripu'));
  const data = JSON.parse(bytes[0] === 31 ? gunzipSync(bytes) : bytes);
  assert.equal(data.kind, 'tripudium.code');
  assert.equal(data.version, 1);
  assert.equal(data.steps, 32);
  assert.equal(data.bars.length, r.mesures);
  const selected = {
    bpm: r.bpm,
    graine: r.graine,
    mesures: r.mesures,
    secondes: r.secondes,
    seconde0: r.seconde0,
    titres: r.titres.map((t, i) => {
      const f = list.titles[i];
      assert.deepEqual(
        [t.graine, t.titre, t.debut, t.platine, t.recouvrement],
        [f.seed, f.title, f.start, f.side, f.span],
        'Rendu et prise divergent au titre ' + (i + 1)
      );
      if (f.file) {
        assert.ok(/^[\p{L}\p{N}-]+\.tripu$/u.test(f.file));
        assert.ok(fs.statSync(path.join(dir, f.file)).isFile(), f.file);
      }
      assert.ok(t.intention && t.sequence);
      const { titre, debut, platine, intention, graine, energie, sequence, recouvrement } = t;
      return {
        titre,
        debut,
        platine,
        intention,
        graine,
        energie,
        sequence,
        recouvrement,
        fichier: f.file,
        seconde: r.seconde0 + debut * r.mesure
      };
    })
  };
  const mixSteps = [];
  // Format 1 : crossfader, puis deux blocs de sept valeurs par platine.
  function emit(step, state) {
    const [cross, left, right] = [state[0], state[4], state[11]];
    const last = mixSteps.at(-1);
    if (!last || last[1] !== cross || last[2] !== left || last[3] !== right)
      mixSteps.push([step, cross, left, right]);
  }
  data.bars.forEach((frame, i) => {
    const values = frame[4].slice();
    emit(i * 32, values);
    for (const delta of frame[5]) {
      for (let j = 1; j < delta.length; j += 2) values[delta[j]] = delta[j + 1];
      emit(i * 32 + delta[0], values);
    }
  });
  const studio = fs.existsSync(path.join(home, 'Tripudium.html'))
    ? 'Tripudium.html?live=roDub&set=' +
      r.duree +
      '.' +
      encodeURIComponent(r.intention ?? 'story') +
      '.' +
      r.graine
    : '';
  const model = {
    selected,
    mixSteps,
    studio,
    audio: encodeURIComponent(path.basename(wav)),
    prises: encodeURIComponent(path.basename(path.resolve(dir)))
  };
  const template = fs.readFileSync(path.join(__dirname, 'lecteur.html.in'), 'utf8');
  const html = template.replace('__MODEL__', () => JSON.stringify(model).replaceAll('<', '\\u003c'));
  fs.writeFileSync(destination, html, { flag: 'wx' });
  console.log(
    [
      path.basename(destination),
      r.mesures + ' mesures',
      selected.titres.length + ' titres',
      mixSteps.length + ' positions'
    ].join(' · ')
  );
}
try {
  build(...process.argv.slice(2));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
