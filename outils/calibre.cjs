// node outils/calibre.cjs sortie.wav [--niche roDub] [--graine 31] [--titres 12] [--phrases 4,6,10,12] [--page index.html]
// Banc de mix : les sections pleines de nombreux titres, l'une après l'autre sur une seule
// platine et à travers le master, sans relais. Trente-deux mesures par titre, dont les seize
// dernières sont mesurées par « node outils/mesure.cjs sortie.wav --titres ». --phrases choisit les
// quatre phrases de huit mesures jouées, comptées depuis le début d'un titre de 128 mesures. Il sert à régler
// l'équilibre d'une niche sur beaucoup de cas sans rendre un set entier.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  fs = require('node:fs'),
  { pathToFileURL } = require('node:url');

async function main() {
  const argv = process.argv.slice(2),
    o = { niche: 'roDub', graine: 31, titres: 12, phrases: '4,6,10,12', page: null },
    rest = [];
  for (let i = 0; i < argv.length; i++) {
    const m = /^--(\w+)$/.exec(argv[i]);
    if (m && Object.hasOwn(o, m[1])) o[m[1]] = argv[++i];
    else rest.push(argv[i]);
  }
  o.graine = Number(o.graine);
  o.titres = Number(o.titres);
  if (!rest[0]) throw Error('Usage : node outils/calibre.cjs sortie.wav [--niche roDub] [--graine n] [--titres n]');
  const page0 = o.page ? path.resolve(o.page) : path.join(__dirname, '..', 'index.html');
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(60000);
    await page.goto(pathToFileURL(page0).href);
    await page.evaluate(() => studioTones.ready);
    const dest = page.waitForEvent('download', { timeout: 3600000 });
    const started = Date.now();
    const report = await page.evaluate(async o => {
      const dice = seeded(o.graine);
      Math.random = () => dice(16777216) / 16777216;
      // Plusieurs débuts de set : chacun apporte quatre titres choisis par la mémoire du set.
      const entries = [],
        memo = new Map();
      // L’écoute de chaque titre (hearTitle, puis l’audition) est attendue : le banc mesure ce que le set jouerait.
      for (let k = 0; entries.length < o.titres; k++) {
        const run = liveLab.create(o.niche, 128, o.graine + k * 7919, ['story', 'deep', 'peak'][k % 3]);
        await Promise.all(run.entries.map(e => e.check).filter(Boolean));
        for (const e of run.entries) memo.set(e, run.flow.cast?.get(e.serial));
        entries.push(...run.entries);
      }
      entries.length = o.titres;
      const bpm = studies[o.niche].bpm,
        bar = 240 / bpm,
        each = 32,
        start = 0.085,
        sr = 48000;
      const x = new OfflineAudioContext(2, Math.ceil(sr * (start + entries.length * each * bar + 3)), sr),
        u = mk(x, o.graine);
      if (typeof prepareMaster === 'function' && !(await prepareMaster(u))) throw Error('Master indisponible');
      u.vol.gain.value = 0.795;
      syncEcho(u, bpm, 0);
      const titles = [];
      let done;
      for (const [n, e] of entries.entries()) {
        const r = e.recipe;
        titles.push({
          serie: n,
          debut: n * each,
          recouvrement: 0,
          titre: titleOf(r),
          graine: r.seed,
          tonique: r.root,
          mode: r.mode,
          energie: r.energy,
          balance: e.level ?? null,
          entendu: e.heard ?? null,
          pistes: e.tilt ?? null,
          audition: memo.get(e)?.audition ?? null,
          empreinte: memo.get(e)?.print ?? null,
          intention: typeof roCraft !== 'undefined' && r.style === 'roDub' ? roCraft.describe(r.seed) : typeof peakCraft !== 'undefined' && peakCraft.owns(r.style) ? peakCraft.describe(r.seed) : null
        });
        // Empreinte, Échos, Retour, Entrelacs : les quatre sections où le titre est complet.
        for (const [k, phrase] of o.phrases.split(',').map(Number).entries()) {
          const data = writeSetPhrase({ ...e, start: 0, serial: n }, phrase * 8),
            P = data.P,
            at = start + (n * each + k * 8) * bar;
          setGains(P, data.mix, at, true, u);
          for (let b = 0; b < 8; b++) {
            for (const v of P.v) for (const ev of cyc(v, P, b)) hit(u, P, v, ev, at + (b + ev.b) * bar, bar, phrase * 8 + b + ev.b, bus(v, u));
            const stop = at + (b + 1) * bar - 0.09;
            const wait = x.suspend(Math.round(stop * sr / 128) * 128 / sr);
            if (!done) done = x.startRendering();
            else await x.resume();
            await wait;
          }
        }
      }
      await x.resume();
      const buf = await done;
      download(pcmWave(buf), 'calibre.wav');
      return { niche: o.niche, graine: o.graine, bpm, duree: each, mesures: entries.length * each, secondes: buf.duration, seconde0: start, mesure: bar, titres: titles };
    }, o);
    await (await dest).saveAs(path.resolve(rest[0]));
    report.rendu = (Date.now() - started) / 1000;
    report.erreurs = errors;
    fs.writeFileSync(path.resolve(rest[0]).replace(/\.wav$/i, '') + '.json', JSON.stringify(report, null, 2) + '\n');
    console.log(report.titres.length + ' titres · ' + Math.round(report.secondes) + ' s rendues en ' + Math.round(report.rendu) + ' s');
    for (const t of report.titres) console.log('  ' + t.titre.padEnd(8) + String(t.graine).padEnd(8) + (t.intention ?? ''));
    if (errors.length) {
      console.error(errors);
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
