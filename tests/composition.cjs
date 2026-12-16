// Run with Node, Chrome and playwright-core. Checks the pattern language, the shared
// harmony, reproducible chance, live sections and the technique panel.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
  });
  try {
    const page = await chrome.newPage({ viewport: { width: 1440, height: 900 } }),
      errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    // Every note of one voice as bar.position in sixteenths : value.
    const play = (code, bars = 1, value = 'v') =>
      page.evaluate(
        ([code, bars, value]) => {
          const P = compile(code),
            V = P.v[0],
            out = [];
          for (let c = 0; c < bars; c++)
            for (const e of cyc(V, P, c)) {
              const n = value === 'midi' ? midi(e.v, P, V, 0) : value === 'gain' ? +(e.velocity ?? 1).toFixed(2) : e.v;
              out.push(+((c + e.b) * 16).toFixed(2) + ':' + n);
            }
          return out.join(' ');
        },
        [code, bars, value]
      );
    const same = async (code, bars, expected, value) => assert.equal(await play(code, bars, value), expected, code);
    const fails = async (code, message) => {
      const e = await page.evaluate(c => {
        try {
          compile(c);
        } catch (e) {
          return [e.message, e.line];
        }
      }, code);
      assert.ok(e, 'accepté à tort : ' + code);
      assert.match(e[0], message);
      assert.equal(typeof e[1], 'number');
    };

    // Notation.
    await same('kick "x - x ~"', 1, '0:x 8:x');
    await same('lead "0 _ _ 1"', 1, '0:0 12:1');
    await same('lead "0..3"', 1, '0:0 4:1 8:2 12:3');
    await same('lead "3..0"', 1, '0:3 4:2 8:1 12:0');
    await same('lead "{0 1 2}%4"', 2, '0:0 4:1 8:2 12:0 16:1 20:2 24:0 28:1');
    await same('kick "x*1.5"', 2, '0:x 10.67:x 21.33:x');
    const [a, b] = [await play('hat "x(5,16)"'), await play('hat "x(-5,16)"')];
    assert.equal(new Set([...a.split(' '), ...b.split(' ')]).size, 16, 'x(-5,16) joue exactement les silences');
    const three = await play('kick "x(3,8)"'),
      five = await play('kick "x(5,8)"');
    const alternating = (await play('kick "x(<3 5>,8)"', 2)).split(' ');
    assert.equal(alternating.filter(n => +n.split(':')[0] < 16).join(' '), three);
    assert.equal(alternating.filter(n => +n.split(':')[0] >= 16).map(n => +n.split(':')[0] - 16 + ':x').join(' '), five);

    // Chance is reproducible, varied, close to its stated odds and different per voice.
    const hats = 'hat "x?.25*16"';
    const draw = await play(hats, 64);
    assert.equal(await play(hats, 64), draw);
    const rate = draw.split(' ').length / 1024;
    assert.ok(rate > 0.7 && rate < 0.8, 'proportion ' + rate);
    assert.notEqual(await play('hat2 "x?.25*16"', 64), draw);
    assert.notEqual(await play('seed 9\n' + hats, 64), draw);
    assert.notEqual(await play(hats + ' seed 9', 64), draw);
    const euclid = (await play('hat "x?(8,16)"', 40)).split(' ').length;
    assert.ok(euclid > 120 && euclid < 200, 'chaque pas euclidien est tiré séparément');
    const picks = new Set((await play('lead "[0 | 2 | 4]"', 40)).split(' ').map(n => n.split(':')[1]));
    assert.deepEqual([...picks].sort(), ['0', '2', '4']);
    // Reading a bar again, or out of order, never changes it.
    assert.ok(
      await page.evaluate(() => {
        const P = compile('hat "[x? | x*3 | ~]*8" chance .6 sometimes ply'),
          one = c => JSON.stringify(cyc(P.v[0], P, c)),
          first = [0, 1, 2, 3].map(one);
        return [3, 1, 0, 2].every(c => one(c) === first[c]);
      })
    );
    const loop = (await play('hat "x?*16" loop 2 5', 4)).split(' '),
      shifted = n => loop.filter(x => Math.floor(+x.split(':')[0] / 32) === n).map(x => +x.split(':')[0] - n * 32);
    assert.ok(shifted(0).length > 4);
    assert.deepEqual(shifted(0), shifted(1));

    // Transformations follow the written order.
    await same('kick "x*4" every 2 fast', 2, '0:x 4:x 8:x 12:x 16:x 18:x 20:x 22:x 24:x 26:x 28:x 30:x');
    await same('kick "x*4" chunk 4 ply', 2, '0:x 2:x 4:x 8:x 12:x 16:x 20:x 22:x 24:x 28:x');
    await same('lead "0 1 2 3" iter 4', 2, '0:0 4:1 8:2 12:3 16:1 20:2 24:3 28:0');
    await same('snare "~ x" every 1 roll', 1, '8:1 12:0.5 13:0.66 14:0.82 15:0.98', 'gain');
    await same('kick "x x ~ x" every 1 stut', 1, '0:x 4:x 8:x 12:x');
    await same('kick "x x ~ x" every 1 half', 1, '0:x 4:x');
    await same('lead "<0 3>" struct "x ~ o ~"', 2, '0:0 8:0 16:3 24:3');
    await same('scale c major\nlead "0 ~ ~ ~" off 1/8 2 .5', 1, '0:60 2:64', 'midi');
    await same('scale c major\nlead "0 ~ ~ ~" off 1/8 2 .5', 1, '0:1 2:0.5', 'gain');
    // A copy crosses the bar line, and the first bar has nothing to repeat.
    await same('scale c major\nlead "~ ~ ~ 0" off 1/2 0', 2, '12:60 20:60 28:60', 'midi');
    await same('rim "x ~ ~ ~" echo 2 1/8 .5', 1, '0:1 2:0.5 4:0.25', 'gain');
    await same('scale c major\nlead "0 2" add "<0 1>"', 2, '0:60 8:64 16:62 24:65', 'midi');
    await same('scale c major\nlead "c4" off 1/4 2', 1, '0:60 4:64', 'midi');
    const jux = await page.evaluate(() => {
      const P = compile('hat "x x ~ ~" jux rev');
      return cyc(P.v[0], P, 0).map(e => [e.b, e.pan]);
    });
    assert.deepEqual(jux, [[0, -0.7], [0.25, -0.7], [0.5, 0.7], [0.75, 0.7]]);
    const walk = (await play('lead "x*16" walk 0..7', 8)).split(' ').map(n => +n.split(':')[1]);
    assert.ok(Math.min(...walk) >= 0 && Math.max(...walk) <= 7 && new Set(walk).size > 4);
    assert.ok(walk.every((n, i) => !i || Math.abs(n - walk[i - 1]) <= 2), 'la ligne avance par petits pas');

    // Harmony: the bass takes roots, pads take close voicings, figures take chord tones.
    const song = 'scale c major\nchords "<C Am F G7>"\n';
    await same(song + 'bass "x" follow', 4, '0:24 16:21 32:29 48:19', 'midi');
    const pads = (await play(song + 'pad "x" follow', 4, 'midi')).split(' ').map(n => n.split(':').map(Number));
    const bars = [0, 1, 2, 3].map(c => pads.filter(p => Math.floor(p[0] / 16) === c).map(p => p[1]));
    assert.deepEqual(bars.map(b => [...new Set(b.map(n => n % 12))].sort((x, y) => x - y)), [[0, 4, 7], [0, 4, 9], [0, 5, 9], [2, 5, 7, 11]]);
    assert.ok(bars.flat().every(n => n > 55 && n <= 67), 'les voicings restent dans une octave');
    await same(song + 'pluck "0 1 2 3" follow', 1, '0:60 4:64 8:67 12:72', 'midi');
    await same(song + 'pad "x" follow arp up', 1, '0:60 5.33:64 10.67:67', 'midi');
    await same(song + 'pad "x" follow arp "0 3"', 1, '0:60 8:72', 'midi');
    assert.equal((await play(song + 'pad "x" follow arp updown 16', 1)).split(' ').length, 16);
    await same('scale a minor\nchords "0"\nbass "x" follow', 1, '0:33', 'midi');
    await same('scale c major\nchords "<C F>/2"\nbass "x" follow', 3, '0:24 16:24 32:29', 'midi');
    await same('pad "Am7"', 1, '0:57 0:60 0:64 0:67', 'midi');
    assert.equal((await play('pad "Am9"')).split(' ').length, 4, 'la fondamentale d’une neuvième revient à la basse');
    await same('bass "<Am7 F^7>"', 2, '0:33 16:29', 'midi');

    // Form and masks.
    await same('form "<A!2 B>"\nkick "x" in A', 6, '0:x 16:x 48:x 64:x');
    await same('kick "x*2" mask "<x ~>"', 3, '0:x 8:x 32:x 40:x');
    const sweep = await page.evaluate(() => [0, 4, 7.99, 8].map(x => Math.round(parseVal('100..900/8:up', 'cut')(x))));
    assert.deepEqual(sweep, [100, 500, 899, 100]);

    // Mistakes name the problem and the line.
    await fails('bpm 120\npad "x" follow', /chords/);
    await fails('kick "x" in A', /form/);
    await fails('form "<A>"\nkick "x" in AB', /section B/);
    await fails('kick "x" off 2 0', /durée/);
    await fails('kick "x" every 4 zut', /rev, fast/);
    await fails('kick "x" follow', /mélodique/);
    await fails('pad "<Am7 H7>"', /Note incomprise/);
    await fails('kick "<x _>"', /!/);
    await fails('kick "x*64" echo 8 1/8', /512/);
    await fails('hat "x*16" cut 100..900/4:zut', /forme du balayage/);
    await fails('kick "x" off 1/8 0 off 1/8 0 off 1/8 0 off 1/8 0 off 1/8 0 off 1/8 0', /Cinq/);

    // Every example in the documentation must run, and every voice must sound.
    for (const [file, least] of [['README.md', 1], ['docs/manuel.md', 2], ['docs/composition.md', 2]]) {
      const text = fs.readFileSync(path.join(__dirname, '..', file), 'utf8').replace(/\r/g, '');
      const examples = [...text.matchAll(/```text\n(bpm [\s\S]*?)```/g)].map(m => m[1]);
      assert.ok(examples.length >= least, file);
      for (const code of examples) {
        const silent = await page.evaluate(code => {
          const P = compile(code);
          return P.v.filter(v => !Array.from({ length: 40 }, (_, c) => cyc(v, P, c).length).some(Boolean)).map(v => v.name);
        }, code);
        assert.deepEqual(silent, [], code);
      }
    }

    // The whole vocabulary at once renders offline, within time and without clipping or silence.
    const render = await page.evaluate(async () => {
      const code = [
        'bpm 126',
        'scale a dorian',
        'chords "<0 5 2 6>"',
        'form "<A!2 B!2>"',
        'kick "x*4"',
        'snare "~ x ~ x" every 2 roll',
        'hat "x?.2*16" chunk 4 ply jux rev gain .5',
        'bass "[~ x]*4" follow cut 300..1200/4:up',
        'pad "x" follow strum .4 gain .5 room .4',
        'pluck "x" follow arp updown 16 off 3/16 2 .4 in B',
        'lead "x(7,16)" walk 0..9 loop 2 echo 2 1/8 .5 gain .5 in B'
      ].join('\n');
      const P = compile(code),
        dur = 240 / P.bpm,
        x = new OfflineAudioContext(2, Math.ceil(48000 * dur * 4), 48000),
        unit = mk(x, 5);
      unit.vol.gain.value = 0.82;
      syncEcho(unit, P.bpm, 0);
      setGains(P, {}, 0, true, unit);
      const t0 = performance.now();
      let cost = 0,
        count = 0;
      for (let c = 0; c < 4; c++)
        for (const v of P.v) {
          const t = performance.now(),
            E = cyc(v, P, c);
          cost += performance.now() - t;
          for (const e of E) {
            hit(unit, P, v, e, (c + e.b) * dur + 0.01, dur, c + e.b, bus(v, unit));
            count++;
          }
        }
      const buf = await x.startRendering();
      let peak = 0;
      const rms = [0, 0, 0, 0];
      for (let ch = 0; ch < 2; ch++)
        buf.getChannelData(ch).forEach((v, i) => {
          if (!Number.isFinite(v)) throw Error('échantillon invalide');
          peak = Math.max(peak, Math.abs(v));
          rms[Math.min(3, Math.floor((i / buf.length) * 4))] += v * v;
        });
      return { count, peak, rms: rms.map(r => Math.sqrt((r * 4) / buf.length / 2)), msPerBar: cost / 4, total: performance.now() - t0 };
    });
    assert.ok(render.peak > 0.1 && render.peak <= 1.001, JSON.stringify(render));
    assert.ok(render.rms.every(r => r > 0.01), JSON.stringify(render));
    assert.ok(render.msPerBar < 25, 'préparation trop lente : ' + JSON.stringify(render));

    // Technique panel: each card gives valid code and can be withdrawn.
    const area = page.locator('#code');
    const base = 'bpm 124\nscale d dorian\nkick "x*4"\nsnare "~ x ~ x"\nhat "x*8" gain .4\nbass "[~ 0]*4" cut 500\npad "<[0,2,4] [3,5,7]>" room .4\nlead "0 2 ~ 4" gain .5 // thème';
    await page.evaluate(code => {
      hand();
      draft(code);
      evaluate(code);
    }, base);
    // The panel belongs to the code editor, which a given surface may not show.
    const opened = await page.evaluate(() => ($('craft').click(), $('craftDlg').open));
    assert.ok(opened);
    const total = await page.locator('#craftList button').count();
    assert.ok(total >= 15);
    let tried = 0;
    for (const voice of ['snare', 'pad', 'lead', 'bass']) {
      await page.selectOption('#craftLine', voice);
      for (let i = 0; i < total; i++) {
        const card = page.locator('#craftList button').nth(i);
        if (await card.isDisabled()) continue;
        await card.click();
        assert.ok(!(await page.evaluate(() => $('craftMsg').classList.contains('alert'))), await page.locator('#craftMsg').textContent());
        assert.notEqual(await area.inputValue(), base);
        const notes = await page.evaluate(
          ([code, name]) => {
            const P = compile(code),
              V = P.v.find(v => v.name === name);
            let n = 0;
            for (let c = 0; c < 32; c++) n += cyc(V, P, c).length;
            return n;
          },
          [await area.inputValue(), voice]
        );
        assert.ok(notes > 0, voice + ' devient muette avec ' + (await card.textContent()));
        await page.click('#craftUndo');
        assert.equal(await area.inputValue(), base);
        tried++;
      }
    }
    assert.ok(tried > 45);
    await page.selectOption('#craftLine', 'lead');
    await page.locator('#craftList button', { hasText: 'Canon' }).click();
    assert.match(await area.inputValue(), /off 1\/8 2 \.55 {2}\/\/ thème$/);
    await page.locator('#craftList button', { hasText: 'Canon' }).click();
    assert.match(await page.locator('#craftMsg').textContent(), /déjà/);
    assert.equal(await page.evaluate('live.code'), base, 'le live attend Évaluer');
    for (const width of [1440, 900, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const over = await page.evaluate(() => $('craftDlg').scrollWidth - $('craftDlg').clientWidth);
      assert.ok(over <= 0, 'débordement à ' + width + ' px');
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.click('#craftRun');
    assert.match(await page.evaluate('live.code'), /off 1\/8/);

    // Live: a new form starts on section A. Correcting a voice keeps the place.
    await page.evaluate(() => {
      const code = 'bpm 240\nkick "x*4"';
      draft(code);
      evaluate(code);
      return play();
    });
    await page.waitForFunction('curBar >= 3');
    const song1 = 'bpm 240\nform "<A!4 B!4>"\nkick "x*4"\nrim "x" in A';
    await page.evaluate(c => (draft(c), evaluate(c)), song1);
    await page.waitForFunction(c => live.code === c, song1);
    const start = await page.evaluate('live.P.offset');
    assert.ok(start > 0);
    assert.equal(await page.evaluate('held(live.P.form, 0, 0)'), 'A');
    const song2 = song1 + ' gain .5';
    await page.evaluate(c => (draft(c), evaluate(c)), song2);
    await page.waitForFunction(c => live.code === c, song2);
    assert.equal(await page.evaluate('live.P.offset'), start);
    await page.evaluate('stop()');

    assert.deepEqual(errors, []);
    console.log('OK · notation, hasard reproductible, transformations, harmonie, forme, ' + tried + ' applications, rendu', render);
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
