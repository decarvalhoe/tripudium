// node tests/nuit.cjs
// Rendu continu, export WAV par blocs, prise native et lecteur local, sans réseau.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { gunzipSync } = require('node:zlib');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright-core');

async function main() {
  const temp = fs.realpathSync(os.tmpdir());
  const work = fs.mkdtempSync(path.join(temp, 'tripudium-nuit-'));
  const file = (name) => path.join(work, name);
  const read = (name) => JSON.parse(fs.readFileSync(file(name), 'utf8'));
  const run = (name, ...args) =>
    execFileSync(process.execPath, [path.join(__dirname, '../outils', name + '.cjs'), ...args], {
      cwd: work,
      stdio: 'pipe',
      encoding: 'utf8',
      windowsHide: true,
      timeout: 600000
    });
  try {
    const wav = 'Mon set.wav',
      report = 'session.json',
      dir = 'Prises de code';
    const args = ['--mesures', '128', '--graine', '18437'];
    run('rendu', wav, ...args, '--rapport', report);
    const pcm = fs.readFileSync(file(wav)),
      r = read(report);
    assert.deepEqual(r.erreurs, []);
    assert.equal(pcm.toString('ascii', 0, 4), 'RIFF');
    assert.equal(pcm.toString('ascii', 36, 40), 'data');
    assert.equal(pcm.readUInt32LE(4) + 8, pcm.length);
    assert.equal(pcm.readUInt32LE(40) + 44, pcm.length);
    assert.equal(pcm.readUInt16LE(22), 2);
    assert.equal(pcm.readUInt32LE(24), 48000);
    assert.equal(pcm.readUInt16LE(34), 16);
    assert.equal(r.frames * 4 + 44, pcm.length);
    assert.ok(r.frames > 12 * 480000 && r.crete > 0 && r.crete < 1);
    for (let frame = 480000; frame < r.frames; frame += 480000) {
      assert.notEqual(pcm.toString('ascii', 44 + 4 * frame, 48 + 4 * frame), 'RIFF');
    }
    run('partition', dir, ...args);
    const list = read(dir + '/Liste.json');
    assert.equal(list.complete, 1);
    assert.equal(list.titles.length, 2);
    const data = JSON.parse(gunzipSync(fs.readFileSync(file(dir + '/Tripudium-Nuit.tripu'))));
    assert.equal(data.bars.length, 128);
    assert.equal(data.samples, false);
    assert.ok(data.bars.some((e) => e[5].length));
    run('grave', dir, 'bas.json');
    const low = read('bas.json').total.attaque;
    assert.ok(low.frappes >= 32 && low.reductionBasse < 0);
    run('attaques', wav, report, dir + '/Tripudium-Nuit.tripu', 'sauts.json');
    run('mesure', wav, '--titres', '--long', '--json', 'mesure.json');
    const measure = read('mesure.json')[0].ensemble;
    assert.equal(read('sauts.json').bilan.sauts, measure.sauts);
    assert.ok(Number.isFinite(measure.lufs) && measure.creteVraie < 0);
    run('lecteur', wav, report, dir);
    const html = fs.readFileSync(file('Ecouter.html'), 'utf8');
    assert.ok(!html.includes(work) && !html.includes('__MODEL__'));
    const inconsistent = structuredClone(r);
    inconsistent.titres[1].graine += 1;
    fs.writeFileSync(file('autre.json'), JSON.stringify(inconsistent));
    assert.throws(() => run('lecteur', wav, 'autre.json', dir, 'autre.html'), /divergent au titre 2/);
    assert.ok(!fs.existsSync(file('autre.html')));
    const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
    try {
      const p = await browser.newPage({ viewport: { width: 390, height: 824 } }),
        errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.route(/^https?:/, (route) => {
        errors.push('Demande réseau');
        return route.abort();
      });
      await p.goto(pathToFileURL(file('Ecouter.html')).href);
      await p.waitForFunction(() => document.querySelector('audio').duration > 200);
      assert.equal(await p.locator('#songs button').count(), 2);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.ok((await p.locator('#takeShow').getAttribute('href')).endsWith('/Tripudium-Nuit.tripu'));
      assert.equal(await p.locator('#takeSong').isVisible(), true);
      await p.click('#nextMix');
      const t0 = r.seconde0 + (r.titres[1].debut - 2) * r.mesure;
      await p.waitForFunction((sec) => {
        const el = document.querySelector('audio');
        return !el.paused && Math.abs(el.currentTime - sec) < 2;
      }, t0);
      await p.evaluate(
        (mid) => {
          document.querySelector('audio').currentTime = mid;
        },
        t0 + (2 + r.titres[1].recouvrement * 0.45) * r.mesure
      );
      await p.waitForFunction(() => document.getElementById('phrase').textContent.includes('Relais'));
      const pos = await p.locator('#handle').evaluate((el) => parseFloat(el.style.left));
      assert.ok(pos > 5 && pos < 95);
      assert.equal(await p.locator('#takeSong').isVisible(), false);
      assert.equal(await p.locator('#nextMix').isDisabled(), true);
      assert.deepEqual(errors, []);
      console.log('OK · 128 mesures, son et prise, analyse du grave, relais mobile et rejet du mauvais rapport');
    } finally {
      await browser.close();
    }
  } finally {
    if (
      path.dirname(work) === temp &&
      path.basename(work).startsWith('tripudium-nuit-') &&
      fs.realpathSync(work) === work
    )
      fs.rmSync(work, { recursive: true, force: true });
  }
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
