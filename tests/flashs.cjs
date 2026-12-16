// Flashes of every picture at 212 BPM, with and without the guard. node tests/flashs.cjs [index.html]
// WCAG 2.3.1 as a guide: a flash is a pair of opposing changes of a tenth of the relative luminance, darker side
// under 0.8. We count pixels past three flashes a second that turn together, within a tenth of a second, and
// keep the worst third of the screen by a third. A quarter of it is the limit. Saturated red is not measured.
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
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'))).href);
    await page.waitForFunction('!!live && !!controls[0].layer');
    await page.evaluate(() => {
      const W = 320,
        H = 180,
        N = W * H,
        lin = Float32Array.from({ length: 256 }, (_, i) => (i / 255 <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4));
      window.flashMeter = fps => {
        const lo = new Float32Array(N),
          hi = new Float32Array(N),
          dir = new Int8Array(N),
          turns = new Int16Array(N * 7).fill(-9999),
          count = new Int32Array(N),
          recent = [[], []];
        let i = 0,
          top = 0;
        return {
          add(d) {
            const now = [new Uint8Array(N), new Uint8Array(N)];
            for (let k = 0; k < N; k++) {
              const v = 0.2126 * lin[d[k * 4]] + 0.7152 * lin[d[k * 4 + 1]] + 0.0722 * lin[d[k * 4 + 2]];
              if (!i) {
                lo[k] = hi[k] = v;
                continue;
              }
              let way = -1;
              if (dir[k] >= 0 && v > hi[k]) hi[k] = v;
              if (dir[k] <= 0 && v < lo[k]) lo[k] = v;
              if (dir[k] >= 0 && hi[k] - v >= 0.1 && v < 0.8) {
                way = 0;
                dir[k] = -1;
                lo[k] = v;
              } else if (dir[k] <= 0 && v - lo[k] >= 0.1 && lo[k] < 0.8) {
                way = 1;
                dir[k] = 1;
                hi[k] = v;
              }
              if (way < 0) continue;
              // Seven turns are more than three pairs.
              if (count[k] >= 6 && i - turns[k * 7 + ((count[k] - 6) % 7)] <= fps) now[way][k] = 1;
              turns[k * 7 + (count[k]++ % 7)] = i;
            }
            const w = Math.floor(W / 3),
              h = H / 3,
              span = Math.round(fps / 10);
            for (const way of [0, 1]) {
              recent[way].push(now[way]);
              if (recent[way].length > span) recent[way].shift();
              // Summed areas, to slide the window cheaply.
              const sum = new Int32Array((W + 1) * (H + 1));
              for (let y = 0; y < H; y++)
                for (let x = 0, row = 0; x < W; x++) {
                  if (recent[way].some(a => a[y * W + x])) row++;
                  sum[(y + 1) * (W + 1) + x + 1] = sum[y * (W + 1) + x + 1] + row;
                }
              for (let y = 0; y + h <= H; y += 15)
                for (let x = 0; x + w <= W; x += 17)
                  top = Math.max(top, (sum[(y + h) * (W + 1) + x + w] - sum[y * (W + 1) + x + w] - sum[(y + h) * (W + 1) + x] + sum[y * (W + 1) + x]) / (w * h));
            }
            i++;
          },
          top: () => +top.toFixed(3)
        };
      };
      const code = 'bpm 212\nscale f locrian\nkick "x*4"\nsnare "~ x ~ x"\nhat "x*16"\nbass "0*8"\nstab "[0,2,4]*2"\nlead "0 4 7 9 4 7 2 5"',
        P = compile(code),
        all = [];
      for (let c = 0; c < 4; c++) for (const V of P.v) for (const e of cyc(V, P, c)) all.push({ V, e, t: ((c + e.b) * 240) / P.bpm });
      window.measure = ({ mode, pal = 'blanc', guard = true, fps = 30, text = 'non' }) => {
        flashGuard = guard;
        codeLook = { style: text, amount: 1 };
        vis.mode = prior.mode = mode;
        vis.pal = prior.pal = pal;
        fadeMs = 0;
        const cv = document.createElement('canvas'),
          draw = createRenderer(cv, ''),
          g = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }),
          meter = flashMeter(fps),
          kept = [playing, mark, R, live, deckB, mix],
          bar = 240 / P.bpm;
        // Four pictures read the running score. Put this one on air, with the clock of the test.
        live = deckB = { code, P, mix: Object.fromEntries(P.v.map(v => [v.name, freshMix()])) };
        mix = deckB.mix;
        playing = true;
        for (let i = 0; i < 3 * fps; i++) {
          const s = i / fps;
          mark = { c: Math.floor(s / bar), t: Math.floor(s / bar) * bar, dur: bar };
          R = { x: { currentTime: s, outputLatency: 0 } };
          notesOn = all
            .filter(n => n.t <= s)
            .map(({ V, e, t }) => {
              const family = noteFamily(V.kind);
              return { family, pitch: SY.includes(V.kind) ? clamp((midi(e.v, P, V, 0) - 24) / 66, 0, 1) : 0.5, at: e.b, level: 1, born: t * 1000, pace: P.bpm / 60 / clamp(e.d * 4, NOTE_LIFE[family], 8) };
            })
            .filter(n => noteAge(n, s * 1000) < 1)
            .slice(-NOTE_MAX);
          energy.kick = Math.exp(-8 * (s % (60 / P.bpm)));
          energy.bass = energy.mid = energy.high = 0.6;
          // The speed of the live engine at full tempo.
          phase = (s * P.bpm * Math.PI) / 480;
          draw(s * 1000, W, H, plain);
          g.drawImage(cv, 0, 0);
          meter.add(g.getImageData(0, 0, W, H).data);
        }
        if (READS_SCORE.has(mode) && !outputState(3000, false, '').lanes.some(Boolean)) throw Error('silent score');
        [playing, mark, R, live, deckB, mix] = kept;
        cv.getContext('webgl2').getExtension('WEBGL_lose_context')?.loseContext();
        return meter.top();
      };
    });
    // The meter first: a 5 Hz strobe fills the window, a 2.5 Hz pulse does not count.
    const control = await page.evaluate(() =>
      [5, 2.5].map(hz => {
        const m = flashMeter(30);
        for (let i = 0; i < 90; i++) m.add(new Uint8Array(320 * 180 * 4).fill(Math.floor((i / 30) * hz * 2) % 2 ? 255 : 0));
        return m.top();
      })
    );
    assert.deepEqual(control, [1, 0], 'meter');
    const run = o => page.evaluate(o => measure(o), o),
      table = [];
    const modes = await page.evaluate(() => SHOWN);
    for (const mode of modes) {
      const row = { image: mode, 'sans limite': await run({ mode, guard: false }) };
      for (const pal of ['blanc', 'lime', 'jaune']) row[pal] = await run({ mode, pal });
      table.push(row);
    }
    for (const text of await page.evaluate(() => Object.keys(TEXTS))) table.push({ image: 'ondes + ' + text, blanc: await run({ mode: 'ondes', text }) });
    table.push({ image: 'flux à 60 images/s', blanc: await run({ mode: 'flux', fps: 60 }) });
    console.table(table);
    assert(table.find(r => r.image === 'flux')['sans limite'] > 0.25, 'the guard has something to do');
    for (const r of table) for (const pal of ['blanc', 'lime', 'jaune']) assert(!(r[pal] >= 0.25), r.image + ' ' + pal + ' ' + r[pal]);
    // Blackout is immediate, a picture that does not flicker is untouched, and the choice is saved.
    const still = await page.evaluate(() => {
      const cv = document.createElement('canvas'),
        draw = createRenderer(cv, ''),
        g = new OffscreenCanvas(320, 180).getContext('2d', { willReadFrequently: true }),
        shot = (at, guard) => {
          flashGuard = guard;
          draw(at, 320, 180, plain);
          g.drawImage(cv, 0, 0);
          return Array.from(g.getImageData(0, 0, 320, 180).data);
        };
      codeLook = { style: 'non', amount: 0 };
      vis.mode = prior.mode = 'damier';
      energy.kick = energy.bass = energy.mid = energy.high = 0;
      phase = 1;
      const raw = shot(0, false);
      shot(33, true);
      const kept = shot(66, true).every((v, i) => Math.abs(v - raw[i]) <= 1);
      vis.mode = prior.mode = 'flux';
      for (let i = 0; i < 20; i++) {
        phase = i * 0.2;
        shot(100 + i * 33, true);
      }
      blackout = true;
      const dark = shot(800, true).every((v, i) => i % 4 === 3 || v === 0);
      blackout = false;
      flashGuard = false;
      const s = JSON.parse(JSON.stringify(snapshot()));
      flashGuard = true;
      restore(validate(s));
      const saved = flashGuard === false && !$('flashGuard').checked;
      delete s.flashGuard;
      restore(validate(JSON.parse(JSON.stringify(s))));
      return { kept, dark, saved, older: flashGuard === true, gl: cv.getContext('webgl2').getError() };
    });
    assert.deepEqual(still, { kept: true, dark: true, saved: true, older: true, gl: 0 });
    assert.deepEqual(errors, []);
    console.log('OK · toutes les images sous le repère, noir immédiat, image calme intacte, réglage gardé.');
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
