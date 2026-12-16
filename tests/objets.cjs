// One note, one object: families, eviction, pure rendering, flashes. node tests/objets.cjs [index.html] [captures]
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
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
    const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction('!!live && !!controls[0].layer');
    await page.evaluate(() => {
      const ok = (v, what) => {
        if (!v) throw Error(what);
      };
      ok(VIS.indexOf('noir') === 7 && VIS.indexOf('code') === 8 && VIS.indexOf('plaque') === 12 && VIS.indexOf('objets') === 13, 'numbers of older pictures');
      ok(compile('visu objets rose\nkick "x"').visu === 'objets', 'word in the score');
      // Every voice of the language has a family and an object.
      const P = compile('chords "<0 5>"\n' + [...DR.map(k => k + ' "x o"'), ...SY.map(k => k + ' "0 4"')].slice(0, 24).join('\n'));
      const kinds = [...DR, ...SY];
      ok(kinds.every(k => noteFamily(k) >= 0 && noteFamily(k) <= 5), 'family');
      for (const V of P.v) {
        notesOn = [];
        const E = cyc(V, P, 0);
        for (const e of E) addNote(V, e, P, 0, 1);
        ok(notesOn.length === Math.min(E.length, NOTE_MAX) && notesOn.every(n => n.pitch >= 0 && n.pitch <= 1), 'object of ' + V.name);
      }
      // A dense hat does not push a pad out. A silent deck creates nothing.
      const Q = compile('pad "0"\nhat "x*16"');
      notesOn = [];
      addNote(Q.v[0], cyc(Q.v[0], Q, 0)[0], Q, 0, 1);
      for (let i = 0; i < 60; i++) addNote(Q.v[1], cyc(Q.v[1], Q, 0)[0], Q, 0.01 * i, 1);
      ok(notesOn.length === NOTE_MAX && notesOn.some(n => n.family === 4), 'most faded leaves first');
      notesOn = [];
      addNote(Q.v[1], cyc(Q.v[1], Q, 0)[0], Q, 0, 0);
      ok(!notesOn.length, 'closed fader');
      const d = noteData([], 0);
      ok(d.length === 128 && d.every((v, i) => v === (i % 4 === 3 ? 1 : 0)), 'empty slots');
    });
    // The rule of the live engine, on a clock that the test controls.
    await page.evaluate(() => {
      window.placed = (P, all, s) =>
        all
          .filter(n => n.t <= s)
          .map(({ V, e, t }) => {
            const family = noteFamily(V.kind);
            return { family, pitch: SY.includes(V.kind) ? clamp((midi(e.v, P, V, 0) - 24) / 66, 0, 1) : ((V.seed >>> 0) % 97) / 97,
              at: e.b, level: clamp(e.velocity ?? 1, 0, 1), born: t * 1000, pace: P.bpm / 60 / clamp(e.d * 4, NOTE_LIFE[family], 8) };
          })
          .filter(n => noteAge(n, s * 1000) < 1)
          .slice(-NOTE_MAX);
      window.score = (P, bars) => {
        const all = [];
        for (let c = 0; c < bars; c++) for (const V of P.v) for (const e of cyc(V, P, c)) all.push({ V, e, t: ((c + e.b) * 240) / P.bpm });
        return all.sort((a, b) => a.t - b.t);
      };
    });
    // Same notes, same clock, same picture. Other notes, another picture.
    const pure = await page.evaluate(() => {
      const shot = (draw, cv, at) => {
        draw(at, 320, 180, plain);
        const g = new OffscreenCanvas(320, 180).getContext('2d');
        g.drawImage(cv, 0, 0);
        return Array.from(g.getImageData(0, 0, 320, 180).data);
      };
      const make = () => {
        const cv = document.createElement('canvas');
        return [createRenderer(cv, ''), cv];
      };
      vis.mode = prior.mode = 'objets';
      fadeMs = 0;
      energy.kick = energy.bass = energy.mid = energy.high = 0;
      const P = compile('bpm 120\nscale a minor\nkick "x"\nbass "~ 0"\nlead "~ ~ 4 ~"'),
        fill = at => {
          notesOn = P.v.map(V => {
            const e = cyc(V, P, 0)[0];
            return { family: noteFamily(V.kind), pitch: 0.4, at: e.b, level: 1, born: at, pace: 1 };
          });
        };
      const a = make(),
        b = make();
      fill(1000);
      const one = shot(...a, 1200);
      shot(...b, 1700);
      const two = shot(...b, 1200),
        later = shot(...b, 1700);
      notesOn = [];
      const none = shot(...b, 1200);
      const gap = (x, y) => x.reduce((n, v, i) => n + Math.abs(v - y[i]), 0) / x.length;
      return [gap(one, two), gap(one, later), gap(one, none)];
    });
    assert.equal(pure[0], 0, 'no memory between frames');
    assert(pure[1] > 0.3 && pure[2] > 0.3, 'objects are visible ' + pure);
    // Flashes at 212 BPM, worst voices together. Relative luminance, opposing changes of 10 % with the
    // darker side under 0.8. The area counts signs that flash together, within a tenth of a second, over any
    // third of the screen: a quarter at most beyond three a second (WCAG 2.3.1).
    const flashes = await page.evaluate(() => {
      const W = 320, H = 180, fps = 30, cv = document.createElement('canvas'), draw = createRenderer(cv, ''),
        g = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }),
        lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const P = compile('bpm 212\nscale f locrian\nkick "x*4"\nsnare "~ x ~ x"\nhat "x*16"\nbass "0*8"\nstab "[0,2,4]*2"\nlead "0 4 7 9 4 7 2 5"');
      const all = score(P, 4);
      const worst = {};
      for (const [mode, pal] of [...Object.keys(PAL).map(p => ['objets', p]), ...SHOWN.filter(v => v !== 'objets').map(v => [v, 'blanc'])]) {
        vis.mode = prior.mode = mode;
        vis.pal = prior.pal = pal;
        const frames = [];
        for (let i = 0; i < 3 * fps; i++) {
          const s = i / fps;
          notesOn = placed(P, all, s);
          energy.kick = Math.exp(-8 * (s % (60 / P.bpm)));
          energy.bass = energy.mid = energy.high = 0.6;
          phase = s;
          draw(s * 1000, W, H, plain);
          g.drawImage(cv, 0, 0);
          const d = g.getImageData(0, 0, W, H).data;
          frames.push(Float32Array.from({ length: W * H }, (_, k) => 0.2126 * lin(d[k * 4]) + 0.7152 * lin(d[k * 4 + 1]) + 0.0722 * lin(d[k * 4 + 2])));
        }
        // together[i]: pixels past three flashes a second that turn the same way around frame i.
        const together = [1, -1].map(() => frames.map(() => new Uint8Array(W * H)));
        for (let k = 0; k < W * H; k++) {
          let lo = frames[0][k], hi = lo, dir = 0;
          const turns = [];
          const turn = (i, way) => {
            turns.push(i);
            // Seven turns are more than three pairs.
            if (turns.length > 6 && i - turns.at(-7) <= fps)
              for (let j = Math.max(0, i - 2); j <= i; j++) together[way][j][k] = 1;
          };
          frames.forEach((f, i) => {
            const v = f[k];
            if (dir >= 0 && v > hi) hi = v;
            if (dir <= 0 && v < lo) lo = v;
            if (dir >= 0 && hi - v >= 0.1 && v < 0.8) { turn(i, 0); dir = -1; lo = v; }
            else if (dir <= 0 && v - lo >= 0.1 && lo < 0.8) { turn(i, 1); dir = 1; hi = v; }
          });
        }
        let top = 0;
        const w = Math.floor(W / 3), h = H / 3;
        for (const set of together) for (const bad of set) {
          if (!bad.some(Boolean)) continue;
          for (let y = 0; y + h <= H; y += 15) for (let x = 0; x + w <= W; x += 18) {
            let n = 0;
            for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) n += bad[(y + j) * W + x + i];
            top = Math.max(top, n / (w * h));
          }
        }
        worst[mode + ' ' + pal] = +top.toFixed(3);
      }
      notesOn = [];
      vis.pal = prior.pal = 'lime';
      vis.mode = prior.mode = 'objets';
      return worst;
    });
    console.log('Flashs à 212 BPM, part du tiers d’écran le plus touché', flashes);
    assert(Object.entries(flashes).every(([k, v]) => !k.startsWith('objets') || v < 0.25), 'flash area');
    // Live: the score sends its notes, and Stop clears them.
    await page.evaluate(() => {
      switchBoard(1);
      ta.value = 'bpm 138\nscale a minor\nvisu objets glacier\nkick "x*4"\nclap "~ x ~ x"\nhat "[~ x]*4"\nbass "[~ 0 0 0]*4"\npad "<[0,2,4] [-2,0,2]>"\npluck "0 ~ 4 7 ~ 9 4 ~" room .3';
      hand();
      evaluate();
      return play();
    });
    await page.waitForFunction('playing && notesOn.length > 6 && vis.mode === "objets"', null, { timeout: 15000 });
    await page.waitForTimeout(2500);
    const lively = await page.evaluate(() => [new Set(notesOn.map(n => n.family)).size, JSON.stringify(outputState(performance.now(), false, '').objs).length]);
    assert(lively[0] >= 4 && lively[1] < 1000, 'families on air ' + lively);
    if (process.argv[3]) {
      for (const n of [1, 3]) {
        await page.evaluate(n => switchBoard(n), n);
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(process.argv[3], 'objets-surface' + n + '.png') });
      }
      for (const [name, w, h, r] of [['large', 1600, 900, 16 / 9], ['portrait', 720, 1280, 9 / 16]]) {
        const url = await page.evaluate(([w, h, r]) => {
          const cv = document.createElement('canvas'), draw = createRenderer(cv, ''), old = aspect;
          aspect = r;
          const P = live.P, keep = notesOn;
          notesOn = placed(P, score(P, 3), 3.3);
          draw(3300, w, h, plain);
          notesOn = keep;
          aspect = old;
          return cv.toDataURL();
        }, [w, h, r]);
        require('node:fs').writeFileSync(path.join(process.argv[3], 'objets-' + name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
      }
    }
    await page.evaluate(() => stop());
    assert.equal(await page.evaluate(() => notesOn.length), 0, 'stop clears the picture');
    assert.deepEqual(errors, []);
    console.log('OK · familles, éviction, image sans mémoire, flashs, jeu et arrêt.');
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
