// node outils/rendu.cjs sortie.wav [--niche roDub] [--graine 18437] [--duree 128] [--mesures 320]
//                                 [--intention story] [--page index.html] [--rapport sortie.json]
// Rend hors ligne le set continu (autopilote) avec le planificateur, les deux
// platines et le master de la page. Chrome isolé, sortie muette, aucun appel réseau.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  fs = require('node:fs'),
  { pathToFileURL } = require('node:url');

function options(argv) {
  const o = { niche: 'roDub', graine: 18437, duree: 128, mesures: 320, intention: 'story', page: null, rapport: null };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const m = /^--(\w+)$/.exec(argv[i]);
    if (m && Object.hasOwn(o, m[1])) o[m[1]] = argv[++i];
    else rest.push(argv[i]);
  }
  for (const k of ['graine', 'duree', 'mesures']) o[k] = Number(o[k]);
  o.sortie = rest[0];
  return o;
}

async function main() {
  const o = options(process.argv.slice(2));
  if (!o.sortie) throw Error('Usage : node outils/rendu.cjs sortie.wav [--niche roDub] [--graine n] [--duree 64|128|256] [--mesures n]');
  const page0 = o.page ? path.resolve(o.page) : path.join(__dirname, '..', 'index.html');
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } }),
      errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    page.on('console', msg => { if (msg.text().startsWith('Rendu · ')) console.log(msg.text()); });
    page.setDefaultTimeout(30000);
    await page.goto(pathToFileURL(page0).href);
    await page.evaluate(() => studioTones.ready);
    const output = path.resolve(o.sortie);
    if (!fs.existsSync(path.dirname(output))) throw Error('Dossier de sortie absent');
    const started = Date.now();
    const report = await page.evaluate(async o => {
      // Même graine pour le bruit et la réponse de salle : deux rendus d'une même version sont identiques.
      const dice = seeded(o.graine);
      Math.random = () => dice(16777216) / 16777216;
      const run = liveLab.create(o.niche, o.duree, o.graine, o.intention);
      showRun = run;
      cross = 0;
      consoleMix[0] = newDeck(true);
      consoleMix[1] = newDeck(false);
      const sr = 48000,
        sec = 240 / run.list.bpm,
        start = 0.085,
        end = start + o.mesures * sec;
      const x = new OfflineAudioContext(2, Math.ceil(sr * (end + 0.05)), sr);
      x.createMediaStreamDestination = () => x.createGain();
      R = mk(x);
      if (typeof prepareMaster === 'function' && !(await prepareMaster(R))) throw Error('Master indisponible');
      R.vol.gain.value = 0.795;
      // L'écoute des titres est attendue avant le départ puis avant chaque pas : deux rendus
      // d'une même version choisissent les mêmes titres, quelle que soit la vitesse de la machine.
      const heard = () => Promise.all(run.entries.map(e => e.check).filter(Boolean));
      await heard();
      playing = true;
      startTime = nextTime = start;
      const titles = new Map();
      const note = () => {
        for (const e of run.entries) {
          const memo = run.flow.cast?.get(e.serial);
          if (titles.has(e.serial) && titles.get(e.serial).graine !== e.recipe.seed) titles.delete(e.serial);
          if (titles.has(e.serial) && e.level != null)
            Object.assign(titles.get(e.serial), {
              balance: +e.level.toFixed(2),
              pistes: e.tilt?.map(v => +v.toFixed(2)) ?? null,
              audition: memo?.audition ?? null,
              empreinte: memo?.print ?? null,
              sequence: memo?.arc ?? null
            });
          if (!titles.has(e.serial))
            titles.set(e.serial, {
              serie: e.serial,
              debut: e.start,
              recouvrement: e.span,
              platine: e.side,
              titre: titleOf(e.recipe),
              graine: e.recipe.seed,
              tonique: e.recipe.root,
              mode: e.recipe.mode,
              energie: e.recipe.energy,
              distribution: orchestration.design(e.recipe.style, e.recipe.seed).cast,
              intention: e.recipe.style === 'roDub' && typeof roCraft !== 'undefined'
                ? roCraft.describe(e.recipe.seed)
                : typeof peakCraft !== 'undefined' && peakCraft.owns(e.recipe.style)
                  ? peakCraft.describe(e.recipe.seed)
                  : typeof stageCraft !== 'undefined' && stageCraft.profiles[e.recipe.style]
                  ? stageCraft.describe(orchestration.design(e.recipe.style, e.recipe.seed).portrait)
                  : null
            });
        }
      };
      note();
      const steps = Math.ceil(end / 0.09);
      let done;
      for (let i = 0; i < steps; i++) {
        if (i && i % 4000 === 0) console.log('Rendu · ' + Math.round(100 * i / steps) + ' %');
        schedule();
        await heard();
        note();
        const wait = i + 1 < steps ? x.suspend(((i + 1) * end) / steps) : null;
        if (!i) done = x.startRendering();
        else await x.resume();
        if (wait) await wait;
      }
      const buf = await done;
      playing = false;
      const l = buf.getChannelData(0),
        r = buf.getChannelData(1);
      let peak = 0;
      for (let j = 0; j < l.length; j++) {
        const v = Math.max(Math.abs(l[j]), Math.abs(r[j]));
        if (!Number.isFinite(v)) throw Error('PCM invalide');
        if (v > peak) peak = v;
      }
      // Par tranches pour une session de plusieurs heures. Un seul contexte, sans
      // redémarrer les effets, le master ni la phase aux limites de fichiers.
      if (buf.length * 4 + 36 >= 2 ** 32) throw Error('Fichier trop long pour RIFF');
      // Keep the original AudioBuffer until Node has acknowledged every block.
      // A single browser download can be cancelled after the full render.
      window.readRenderBlock = async (start, length) => {
        const part = pcmWave({ length, sampleRate: sr,
          getChannelData: i => buf.getChannelData(i).subarray(start, start + length) });
        const bytes = new Uint8Array(await part.slice(start ? 44 : 0).arrayBuffer());
        if (!start) {
          const view = new DataView(bytes.buffer);
          view.setUint32(4, 36 + buf.length * 4, true);
          view.setUint32(40, buf.length * 4, true);
        }
        if (bytes.toBase64) return bytes.toBase64();
        let binary = '';
        for (let i = 0; i < bytes.length; i += 8192)
          binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return btoa(binary);
      };
      return {
        niche: o.niche,
        graine: o.graine,
        bpm: run.list.bpm,
        duree: o.duree,
        mesures: o.mesures,
        secondes: buf.duration,
        frames: buf.length,
        seconde0: start,
        mesure: sec,
        crete: peak,
        titres: [...titles.values()].filter(t => t.debut < o.mesures)
      };
    }, o);
    const temp = output + '.part-' + process.pid;
    const fd = fs.openSync(temp, 'wx');
    try {
      const block = 48000 * 10;
      for (let start = 0; start < report.frames; start += block) {
        const length = Math.min(block, report.frames - start);
        let bytes;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const data = await page.evaluate(([i,n]) => window.readRenderBlock(i,n), [start,length]);
            bytes = Buffer.from(data, 'base64');
            if (bytes.length !== length * 4 + (start ? 0 : 44)) throw Error('Bloc PCM tronqué');
            break;
          } catch (err) {
            if (attempt === 2 || page.isClosed()) throw err;
          }
        }
        for (let i = 0; i < bytes.length;) {
          const written = fs.writeSync(fd, bytes, i, bytes.length - i);
          if (!written) throw Error('Écriture du WAV interrompue');
          i += written;
        }
        if (!(start % (block*100))) console.log('WAV · ' + Math.round(100*start/report.frames) + ' %');
      }
      if (fs.fstatSync(fd).size !== 44 + 4 * report.frames) throw Error('Longueur du WAV incorrecte');
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(temp, output);
    report.rendu = (Date.now() - started) / 1000;
    report.erreurs = errors;
    const json = o.rapport ? path.resolve(o.rapport) : path.resolve(o.sortie).replace(/\.wav$/i, '') + '.json';
    fs.writeFileSync(json, JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ ...report, titres: report.titres.map(t => t.debut + ':' + t.titre + '·' + t.graine) }));
    if (errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
