// node outils/profils.cjs sortie.wav [clean|live|club]
// Dix arrangements Peak Time, à paramètres identiques hors processeur de sortie.
'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
async function main() {
  const [file, profile = 'live'] = process.argv.slice(2);
  if (!file || !['live', 'clean', 'club'].includes(profile)) throw Error('Usage : node outils/profils.cjs sortie.wav [clean|live|club]');
  const chrome = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await chrome.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const dest = page.waitForEvent('download', { timeout: 180000 });
    const parts = await page.evaluate(async profile => {
      await studioTones.ready;
      const seeds = [900802, 1, 2, 3, 4, 5, 6, 9, 12, 19], bar = 240 / 136, rate = 48000, span = 8;
      const x = new OfflineAudioContext(2, Math.ceil((span * bar * seeds.length + 1) * rate), rate);
      const u = mk(x, 123), titles = [];
      if (!(await prepareMaster(u, profile))) throw Error('Master indisponible');
      u.vol.gain.value = 0.92;
      syncEcho(u, 136, 0);
      let done;
      for (const [i, seed] of seeds.entries()) {
        const id = peakCraft.identity(seed);
        const recipe = setRecipe({ bpm: 136, length: 64 }, { style: 'peakTek', seed, mode: id.mode, root: 'g', energy: 3, swing: 7 });
        const { P, mix } = writeSetPhrase({ recipe, serial: i, start: 0 }, 24);
        const start = 0.04 + i * span * bar;
        titles.push({ start: +start.toFixed(2), seed, instrument: id.signSound, chords: recipe.chords.join('') });
        setGains(P, mix, start, true, u);
        for (let c = 0; c < span; c++) {
          for (const v of P.v) for (const ev of cyc(v, P, c))
            hit(u, P, v, ev, start + (c + ev.b) * bar, bar, 24 + c + ev.b, bus(v, u));
          const wait = x.suspend(start + (c + 1) * bar - 0.085);
          if (!done) done = x.startRendering();
          else await x.resume();
          await wait;
        }
      }
      await x.resume();
      download(pcmWave(await done), 'profils.wav');
      return titles;
    }, profile);
    if (errors.length) throw Error(errors.join(', '));
    await (await dest).saveAs(path.resolve(file));
    console.table(parts);
  } finally {
    await chrome.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
