// Real, muted Chrome. Listen to short captures, then accelerate the clock for a long show.
'use strict';
const assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url'),
  { gunzipSync } = require('node:zlib'),
  { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const errors = [],
      requests = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.log(e.stack.slice(0, 280));
    });
    const home = process.argv.includes('--online')
      ? 'https://decarvalhoe.github.io/tripudium/'
      : pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    await p.route(/^https?:/, (r) => {
      const u = new URL(r.request().url());
      if (u.origin === 'https://decarvalhoe.github.io') return r.continue();
      requests.push(u.pathname);
      return r.abort();
    });
    p.setDefaultTimeout(16000);
    await p.goto(home + '?live=roDub');
    const click = (id) => p.click('#' + id),
      state = () =>
        p.evaluate(() => [
          live.code,
          deckB.code,
          ta.value,
          tb.value,
          selected,
          cross,
          consoleMix,
          sound,
          mix,
          deckB.mix,
          live.P.offset ?? 0,
          deckB.P.offset ?? 0
        ]);
    const read = async (id) => {
      const [d] = await Promise.all([p.waitForEvent('download'), click(id)]);
      return fs.readFile(await d.path());
    };
    const opened = () => p.waitForFunction(() => playing && codeTakes.playing && !!mark);
    const waitCount = async (n) => {
      try {
        await p.waitForFunction((n) => document.querySelectorAll('#takeShelf button').length === n, n);
      } catch (e) {
        console.log((await p.innerText('#takeDesk')).slice(0, 440));
        throw e;
      }
    };
    const listen = async () => {
      await click('takeListen');
      await opened();
    };
    const finish = () => p.waitForFunction(() => !playing && !codeTakes.playing);
    const input = async (buffer) =>
      p.setInputFiles('#takeFile', { name: 'Exemple.tripu', mimeType: 'application/octet-stream', buffer });
    const unpack = (buf) => JSON.parse(gunzipSync(buf));
    await click('takes');
    await click('takeRoll');
    await click('auto');
    await p.waitForFunction(() => playing && !!mark);
    const a = await p.evaluate(() => live.code);
    await p.waitForFunction(() => curBar >= 1);
    await click('takes');
    await click('takeTrack');
    await p.waitForFunction(() => curBar >= 2);
    await click('play');
    await click('takes');
    await waitCount(2);
    await p.getByRole('button', { name: /^Live ·/ }).click();
    const raw = await read('takeExport'),
      d = unpack(raw);
    assert.deepEqual(Object.keys(d), ['kind', 'version', 'steps', 'codes', 'bars', 'samples']);
    assert.ok(d.bars.length >= 3 && d.codes.length <= 3 && d.codes.includes(a));
    assert.ok((await read('takeText')).toString().includes(a));
    assert.equal(d.bars[1][1], d.bars[0][1] + 1);
    assert.ok(raw.length < 9000);
    await p.fill('#takeName', 'Duo test');
    await click('takeRename');
    await p.getByRole('button', { name: /Duo test/ }).waitFor();
    const original = await state();
    await listen();
    assert.equal(await p.evaluate(() => live.code), a);
    await p.waitForFunction(() => codeTakes.playing && Math.max(...peaks) > 0.0001);
    assert.equal(await p.evaluate(() => ta.readOnly && tb.readOnly), true);
    await finish();
    assert.deepEqual(await state(), original);
    assert.equal(await p.evaluate(() => ta.readOnly || tb.readOnly), false);
    console.log(
      'OK · transport, phases, studio restauré, texte, ' +
        raw.length +
        ' octets pour ' +
        d.bars.length +
        ' mesures'
    );
    await p.reload();
    await click('takes');
    await waitCount(2);
    await p.getByRole('button', { name: /Duo test/ }).waitFor();
    await p.locator('#takeShelf button').filter({ hasNotText: 'Duo test' }).first().click();
    const solo = unpack(await read('takeExport'));
    assert.ok(solo.bars.length >= 3 && solo.bars.every((r) => r[0] === r[2] && r[4][0] === 0));
    assert.equal(solo.codes[0], a);
    const broken = structuredClone(d);
    broken.bars[0][4][0] = 5;
    await input(Buffer.from(JSON.stringify(broken)));
    await p.waitForFunction(() => $('takeAlert').textContent.includes('non enregistrée'));
    await waitCount(2);
    await input(raw);
    await waitCount(3);
    await listen();
    await p.keyboard.press('m');
    await p.waitForFunction(() => !codeTakes.playing && playing);
    assert.equal(await p.evaluate(() => live.code === ta.value && !ta.readOnly && !tb.readOnly), true);
    await click('play');
    await click('takes');
    await click('takeDelete');
    await click('takeYes');
    await waitCount(2);
    console.log('OK · piste isolée depuis son début, persistance, import vérifié, reprise M, suppression');
    await p.reload();
    await click('takes');
    await click('takeRoll');
    await click('auto');
    await p.waitForFunction(() => playing && !!mark);
    const total = process.argv.includes('--hour') ? 1860 : 256;
    const expected = await p.evaluate((total) => {
      worker?.terminate();
      clearInterval(timer);
      marks = [];
      // The picture may show the first bar up to 25 ms before the recorder notes it. Freeze after both.
      codeTakes.tick();
      const samples = [];
      let secondTitle;
      const dur = 240 / live.P.bpm;
      for (let bar = 1; bar < total; bar++) {
        const t = R.x.currentTime;
        makeBar(bar, t);
        advance(t);
        for (let k = 0; k < 32; k++) {
          const pos = bar + k / 32;
          const frame = mixFrame(showRun, pos);
          cross = frame.cross;
          for (const i of [0, 1]) {
            consoleMix[i].low = frame.low[i];
            consoleMix[i].filter = frame.filter[i];
          }
          atBeat = pos * 4;
          if (bar === 18 && k === 10) mix[live.P.v[0].name].db = -8;
          codeTakes.tick();
        }
        if (bar === 144) {
          const entry = deckB.origin;
          if (masterSide() !== 1 || !entry) throw Error('Expected B');
          secondTitle = { start: entry.start, length: entry.playBars ?? showRun.list.length };
          $('takeTrack').click();
        }
        if (bar % 16 === 0)
          samples.push([bar, live.code, deckB.code, bar - (live.P.offset || 0), bar - (deckB.P.offset || 0)]);
      }
      stop();
      return { samples, dur, secondTitle };
    }, total);
    await click('takes');
    await waitCount(4);
    const byLength = (n) =>
      p
        .locator('#takeShelf button')
        .filter({ hasText: '· ' + n + ' mes.' })
        .click();
    await byLength(expected.secondTitle.length);
    const isolated = unpack(await read('takeExport'));
    assert.ok(isolated.bars.every((r) => r[7] === 1 && r[4][0] === 1 && r[0] === r[2]));
    await byLength(total);
    const long = await read('takeExport'),
      song = unpack(long);
    assert.equal(song.bars.length, total);
    for (const [i, r] of isolated.bars.entries()) {
      const full = song.bars[expected.secondTitle.start + i];
      assert.equal(isolated.codes[r[0]], song.codes[full[2]]);
      assert.equal(r[1], full[3]);
    }
    for (const [bar, a, b, pa, pb] of expected.samples) {
      const r = song.bars[bar];
      assert.deepEqual([song.codes[r[0]], song.codes[r[2]], r[1], r[3]], [a, b, pa, pb]);
    }
    assert.ok(song.bars[18][5].some((t) => t[0] === 10 && t.includes(-8)));
    assert.ok(song.bars.filter((r) => r[5].length > 8).length > 8);
    assert.ok(song.bars.some((r) => r[7] === 1 && r[4][0] > 0.99));
    assert.ok(song.codes.length < total / 2);
    assert.ok(long.length < total * 1024);
    console.log(
      'OK · ' +
        total +
        ' mesures, ' +
        Math.round(total * expected.dur) +
        ' s, ' +
        song.codes.length +
        ' codes uniques, ' +
        long.length +
        ' octets, ' +
        song.bars.filter((r) => r[5].length).length +
        ' mesures automatisées'
    );
    const options = await p.locator('#takeChapters option').evaluateAll((el) => el.map((e) => +e.value));
    assert.ok(options.length > 1);
    const from = options[1];
    await p.selectOption('#takeChapters', String(from));
    await listen();
    const row = song.bars[from];
    const pair = await p.evaluate(() => [live.code, deckB.code, -(live.P.offset || 0), -(deckB.P.offset || 0)]);
    assert.deepEqual(pair, [song.codes[row[0]], song.codes[row[2]], row[1] || -0, row[3] || -0]);
    await p.waitForFunction(() => curBar >= 1);
    const actual = await p.evaluate(() => [curBar, cross, consoleMix.map((d) => d.low), atBeat]);
    assert.ok(Math.abs(actual[1] - song.bars[from + actual[0]][4][0]) < 0.075);
    await click('takes');
    await click('takeResume');
    assert.ok(await p.evaluate(() => !codeTakes.playing && playing && !ta.readOnly && !tb.readOnly));
    await click('play');
    await finish();
    // A new draft is private until the program is evaluated and heard.
    await p.reload();
    await p.setViewportSize({ width: 390, height: 850 });
    await click('menu');
    await click('takeSession');
    await click('takeRoll');
    await click('play');
    await p.waitForFunction(() => playing && mark);
    const edit = await p.evaluate(() => {
      const code = 'bpm 135\nkick "x*4" gain .68\nhat "~ x ~ x" gain .25';
      ta.value = code;
      if (!evaluate(code, { cycle: 1 })) throw Error('manual');
      return { code, target: pend.target };
    });
    await p.waitForFunction((t) => curBar >= t && atBeat / 4 >= t + 0.15, edit.target);
    await p.evaluate(() => {
      ta.value = 'brouillon incomplet';
      cross = 0.33;
      consoleMix[0].low = -9;
      applySound();
    });
    await p.waitForTimeout(280);
    await click('play');
    await click('menu');
    await click('takeSession');
    await waitCount(5);
    const manual = unpack(await read('takeExport'));
    assert.equal(manual.codes[manual.bars[edit.target][0]], edit.code);
    assert.ok(!JSON.stringify(manual).includes('brouillon'));
    const m = manual.bars[edit.target];
    assert.ok(
      m[5].some((d) => d.includes(0.33) && d.includes(-9)),
      JSON.stringify([m[4].slice(0, 9), m[5]])
    );
    console.log('OK · mesure évaluée en manuel, brouillon ignoré, égaliseur et crossfader, accès mobile');
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log('OK · reprise au chapitre B avec phases A/B et fondu, aucun appel IA');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 670));
  process.exitCode = 1;
});
