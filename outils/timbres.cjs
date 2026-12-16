// node outils/timbres.cjs [sortie.json] [--page index.html] [--wav banc.wav]
// Banc d'écoute des instruments : chaque son joue seul trois fois à niveau nominal, avant le
// master. Le relevé donne la crête, l'énergie pondérée K d'une frappe, le centre spectral et
// la durée. Il sert à régler les niveaux et à décrire les timbres pour la mémoire du set.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  fs = require('node:fs'),
  os = require('node:os'),
  { pathToFileURL } = require('node:url');
const { readWav, kWeight, fft } = require('./mesure.cjs');

async function main() {
  const args = process.argv.slice(2),
    opt = { page: null, wav: null },
    rest = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--page') opt.page = args[++i];
    else if (args[i] === '--wav') opt.wav = args[++i];
    else rest.push(args[i]);
  }
  const page0 = opt.page ? path.resolve(opt.page) : path.join(__dirname, '..', 'index.html');
  const wav = opt.wav ? path.resolve(opt.wav) : path.join(os.tmpdir(), 'tripudium-banc-' + process.pid + '.wav');
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  let list;
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(60000);
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(page0).href);
    await page.evaluate(() => studioTones.ready);
    const dest = page.waitForEvent('download', { timeout: 600000 });
    // L'erreur utile est celle de la page, pas l'attente interrompue par la fermeture.
    dest.catch(() => {});
    list = await page.evaluate(async () => {
      // Les synthèses d'origine des huit pistes roumaines servent de repère : "-kick", "-clap"…
      const ids = [...Object.keys(studioTones.names), ...['kick', 'clap', 'hat', 'bass', 'dub', 'wood', 'haze', 'rim'].map(k => '-' + k)],
        rate = 48000,
        slot = 3;
      const ctx = new OfflineAudioContext(2, rate * slot * ids.length, rate),
        u = mk(ctx, 4242);
      // Écoute avant le master : la tranche de platine sort directement, le master reste muet.
      u.vol.gain.value = 0;
      u.lpf.connect(ctx.destination);
      const out = [];
      for (const [index, id] of ids.entries()) {
        const lane =
          id[0] === '-'
            ? id.slice(1)
            : studioTones.options('kick').includes(id)
              ? 'kick'
              : studioTones.options('bass').includes(id)
                ? 'bass'
                : studioTones.options('rim').includes(id)
                  ? 'rim'
                  : 'wood';
        const drum = DR.includes(lane);
        const code =
          'bpm 120\nscale a minor\nduck 0\n' + lane + (index % 2 ? '2' : '') + ' "' + (drum ? 'x' : '0') + '"' + (id[0] === '-' ? '' : ' sound ' + id) + ' gain 1 pan 0 room 0 delay 0';
        const P = compile(code),
          v = P.v[0];
        setGains(P, {}, index * slot, true, u);
        // Trois places dans la mesure : les frappes d'un même instrument ne sont pas identiques.
        for (const [n, step] of [0, 6, 13].entries()) {
          const e = { ...cyc(v, P, 0)[0], b: step / 16 };
          hit(u, P, v, e, index * slot + 0.05 + n * 0.9, 2, index + step / 16, bus(v, u));
        }
        out.push({ id, nom: studioTones.names[id] ?? studioTones.originals[lane], piste: lane, enregistre: studioTones.has(id) });
      }
      const b = await ctx.startRendering();
      // Garder la crête flottante réelle et assez de marge pour le WAV de
      // contrôle, qui plafonnerait à 0 dBFS avant la mesure des frappes.
      const l = b.getChannelData(0), r = b.getChannelData(1);
      for (const [i, row] of out.entries()) {
        let peak = 0;
        for (let j = i * slot * rate; j < (i + 1) * slot * rate; j++) {
          peak = Math.max(peak, Math.abs(l[j]), Math.abs(r[j]));
          l[j] *= 0.5;
          r[j] *= 0.5;
        }
        if (!Number.isFinite(peak) || peak >= 2) throw Error('Hors plage de mesure · ' + row.id);
        row.crete = +(20 * Math.log10(Math.max(1e-7, peak))).toFixed(1);
      }
      download(pcmWave(b), 'banc.wav');
      return out;
    });
    await (await dest).saveAs(wav);
    if (errors.length) throw Error(errors.join(' · '));
  } finally {
    await browser.close();
  }
  const w = readWav(wav),
    sr = w.sr,
    slot = 3 * sr;
  for (const ch of w.ch) for (let j = 0; j < ch.length; j++) ch[j] *= 65536 / 32767;
  const db = v => 10 * Math.log10(Math.max(v, 1e-14));
  const kl = kWeight(w.ch[0], sr),
    kr = kWeight(w.ch[1], sr);
  for (const [i, s] of list.entries()) {
    const a = i * slot,
      first = a + Math.round(0.05 * sr),
      span = Math.round(0.9 * sr);
    const energy = [];
    for (let n = 0; n < 3; n++) {
      let e = 0;
      for (let j = first + n * span; j < first + (n + 1) * span; j++) {
        e += kl[j] * kl[j] + kr[j] * kr[j];
      }
      energy.push(db(e / sr));
    }
    // Durée : du maximum de l'enveloppe à −20 dB, sur la première frappe.
    const hop = 48,
      env = [];
    for (let j = first - hop; j < first + span - hop * 4; j += hop) {
      let e = 0;
      for (let q = j; q < j + hop * 2; q++) e += w.ch[0][q] ** 2 + w.ch[1][q] ** 2;
      env.push(e);
    }
    const top = Math.max(...env),
      at = env.indexOf(top);
    let end = at;
    for (let j = at; j < env.length; j++) if (env[j] > top * 0.01) end = j;
    // Centre spectral de la première frappe : l'attaque entière, puis une sortie en fondu.
    const N = 16384,
      re = new Float64Array(N),
      im = new Float64Array(N);
    for (let j = 0; j < N; j++)
      re[j] = ((w.ch[0][first - 32 + j] + w.ch[1][first - 32 + j]) / 2) * (j < N / 2 ? 1 : 0.5 + 0.5 * Math.cos((2 * Math.PI * (j - N / 2)) / N));
    fft(re, im);
    let num = 0,
      den = 0,
      side = 0,
      mid = 0;
    for (let q = 2; q < N / 2; q++) {
      const p = re[q] * re[q] + im[q] * im[q];
      num += ((q * sr) / N) * p;
      den += p;
    }
    for (let j = first; j < first + span; j++) {
      mid += (w.ch[0][j] + w.ch[1][j]) ** 2;
      side += (w.ch[0][j] - w.ch[1][j]) ** 2;
    }
    Object.assign(s, {
      energie: +(energy.reduce((x, y) => x + y, 0) / 3).toFixed(1),
      ecart: +(Math.max(...energy) - Math.min(...energy)).toFixed(1),
      centre: Math.round(num / Math.max(den, 1e-20)),
      duree: Math.round(((end - at) * hop * 1000) / sr),
      largeur: +db(side / Math.max(mid, 1e-20)).toFixed(1)
    });
  }
  if (!opt.wav) fs.unlinkSync(wav);
  if (rest[0]) fs.writeFileSync(path.resolve(rest[0]), JSON.stringify(list, null, 1) + '\n');
  for (const s of list)
    console.log(
      s.id.padEnd(9) + s.piste.padEnd(5) + (s.enregistre ? 'prise ' : 'synth ') + 'crête ' + String(s.crete).padStart(6) + ' · énergie ' +
        String(s.energie).padStart(6) + ' · écart ' + String(s.ecart).padStart(4) + ' · centre ' + String(s.centre).padStart(5) + ' Hz · ' +
        String(s.duree).padStart(4) + ' ms · largeur ' + s.largeur
    );
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
