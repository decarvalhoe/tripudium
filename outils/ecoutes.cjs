// node outils/ecoutes.cjs avant-apres avant.wav apres.wav sortie.mp3 [--mesures 136,232,328] [--longueur 16] [--lufs -16]
// node outils/ecoutes.cjs titres set.wav sortie.mp3 [--longueur 20] [--depuis 56] [--lufs -16]
// node outils/ecoutes.cjs set set.wav sortie.mp3 [--lufs -16]
// Fabrique les écoutes avec ffmpeg. Chaque extrait est ramené au même niveau intégré avant
// d'être monté : un avant/après ne se juge qu'à volume égal. Le rapport JSON du rendu donne
// le tempo, le début des titres et leur nom.
'use strict';
const { execFileSync } = require('node:child_process');
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { readWav, loudness, peaks } = require('./mesure.cjs');

const args = process.argv.slice(2),
  opt = { mesures: null, longueur: null, depuis: 56, lufs: -16 },
  rest = [];
for (let i = 0; i < args.length; i++) {
  const m = /^--(\w+)$/.exec(args[i]);
  if (m && Object.hasOwn(opt, m[1])) opt[m[1]] = args[++i];
  else rest.push(args[i]);
}
const [mode, ...files] = rest;
const target = Number(opt.lufs);
const info = f => JSON.parse(fs.readFileSync(f.replace(/\.wav$/i, '.json'), 'utf8'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tripudium-ecoutes-'));
let n = 0;
const ffmpeg = a => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });

// Un extrait calé sur les mesures, mesuré puis ramené au niveau cible avec deux fondus courts.
function cut(wav, meta, from, bars, loaded) {
  const bar = meta.mesure,
    start = meta.seconde0 + from * bar,
    length = bars * bar;
  const w = loaded,
    a = Math.round(start * w.sr),
    b = Math.min(w.n, Math.round((start + length) * w.sr));
  const part = [w.ch[0].subarray(a, b), w.ch[1].subarray(a, b)];
  const level = loudness(part, w.sr).integrated,
    peak = 20 * Math.log10(Math.max(peaks(part).truePeak, 1e-6));
  // Jamais au-dessus de −1 dBTP : si la cible l'exigeait, tout le montage serait à refaire plus bas.
  const gain = Math.min(target - level, -1 - peak);
  const out = path.join(tmp, 'p' + n++ + '.wav');
  ffmpeg([
    '-ss', start.toFixed(4), '-t', length.toFixed(4), '-i', wav,
    '-af', 'volume=' + gain.toFixed(2) + 'dB,afade=t=in:d=0.02,afade=t=out:st=' + (length - 0.35).toFixed(3) + ':d=0.35',
    out
  ]);
  return { file: out, lufs: +level.toFixed(2), gain: +gain.toFixed(2), short: gain < target - level - 0.05 };
}
function silence(seconds) {
  const out = path.join(tmp, 's' + n++ + '.wav');
  ffmpeg(['-f', 'lavfi', '-t', String(seconds), '-i', 'anullsrc=r=48000:cl=stereo', out]);
  return out;
}
function join(parts, out) {
  const list = path.join(tmp, 'liste.txt');
  fs.writeFileSync(list, parts.map(p => "file '" + p.replace(/\\/g, '/').replace(/'/g, "'\\''") + "'").join('\n'));
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'libmp3lame', '-q:a', '3', out]);
}

const report = { mode, cible: target, extraits: [] };
if (mode === 'avant-apres') {
  const [before, after, out] = files,
    mb = info(before),
    ma = info(after);
  const wb = readWav(before),
    wa = readWav(after);
  const bars = Number(opt.longueur ?? 16),
    list = (opt.mesures ?? '136,232,328').split(',').map(Number),
    gap = silence(0.6),
    parts = [];
  for (const from of list) {
    const x = cut(before, mb, from, bars, wb),
      y = cut(after, ma, from, bars, wa);
    parts.push(x.file, gap, y.file, gap);
    report.extraits.push({ mesure: from, avant: x, apres: y });
  }
  join(parts, out);
} else if (mode === 'titres') {
  const [set, out] = files,
    meta = info(set),
    w = readWav(set),
    bars = Number(opt.longueur ?? 20),
    gap = silence(0.6),
    parts = [];
  for (const t of meta.titres) {
    // Le cœur du titre : après son entrée, avant le relais suivant. --depuis choisit la mesure de départ.
    const from = t.debut + Number(opt.depuis);
    if (from + bars > meta.mesures) continue;
    const x = cut(set, meta, from, bars, w);
    parts.push(x.file, gap);
    report.extraits.push({ titre: t.titre, graine: t.graine, intention: t.intention ?? null, mesure: from, ...x });
  }
  join(parts, out);
} else if (mode === 'set') {
  const [set, out] = files,
    meta = info(set),
    w = readWav(set);
  const x = cut(set, meta, 0, meta.mesures, w);
  ffmpeg(['-i', x.file, '-c:a', 'libmp3lame', '-q:a', '4', out]);
  report.extraits.push({ mesures: meta.mesures, titres: meta.titres.map(t => t.debut + ' · ' + t.titre), ...x });
} else throw Error('Mode attendu : avant-apres, titres ou set');
for (const e of report.extraits) for (const k of ['avant', 'apres']) if (e[k]) delete e[k].file;
for (const e of report.extraits) delete e.file;
fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(files.at(-1).replace(/\.mp3$/i, '.json'), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify(report));
