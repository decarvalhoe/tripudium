// node outils/justesse.cjs [page.html]
// Chaque instrument accordé joue seul cinq notes. Le relevé donne l'écart de hauteur en cents,
// la part d'énergie hors des harmoniques de la note (bruit, partiels inharmoniques, battements)
// et la part de la note elle-même. Sert à trouver un timbre faux ou trop trouble pour un accord.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  const page = await browser.newPage();
  await page.route(/^https?:/, r => r.abort());
  await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await page.goto(pathToFileURL(path.resolve(process.argv[2] ?? path.join(__dirname, '..', 'index.html'))).href);
  await page.evaluate(() => studioTones.ready);
  const list = await page.evaluate(() => SY.flatMap(k => ['', ...studioTones.options(k)].map(s => [k, s])).filter(([k, s], i, a) => !s || a.findIndex(q => q[1] === s) === i));
  for (const [kind, sound] of list) {
    const rows = await page.evaluate(async ({ kind, sound }) => {
      const sr = 44100, N = 32768, out = [];
      const fft = (re, im) => {
        const n = re.length;
        for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
        for (let len = 2; len <= n; len <<= 1) for (let i = 0; i < n; i += len) for (let j = 0; j < len / 2; j++) {
          const a = (-2 * Math.PI * j) / len, c = Math.cos(a), s = Math.sin(a), q = i + j + len / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c;
          re[q] = re[i + j] - x; im[q] = im[i + j] - y; re[i + j] += x; im[i + j] += y;
        }
      };
      for (const note of kind === 'bass' || kind === 'acid' ? ['e1', 'a1', 'd2', 'g2', 'c3'] : ['c3', 'f#3', 'b3', 'e4', 'a4']) {
        const P = compile('bpm 120\n' + kind + ' "' + note + '@2 ~@2"' + (sound ? ' sound ' + sound : '')), V = P.v[0];
        const x = new OfflineAudioContext(2, sr * 1.3, sr), u = mk(x, 77);
        u.vol.gain.value = 0;
        u.lpf.connect(x.destination);
        setGains(P, {}, 0, true, u);
        for (const e of cyc(V, P, 0)) hit(u, P, V, e, 0.02 + e.b * 2, 2, e.b, bus(V, u));
        const b = await x.startRendering(), a = b.getChannelData(0), d = b.getChannelData(1), re = new Float64Array(N), im = new Float64Array(N);
        for (let i = 0; i < N; i++) re[i] = (a[i + 2600] + d[i + 2600]) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
        fft(re, im);
        const hz = 440 * 2 ** ((midi(note, P, V, V.p.oct ? V.p.oct(0) : 0) - 69) / 12), E = new Float64Array(N / 2);
        let all = 0;
        for (let q = 12; q < N / 2; q++) all += E[q] = re[q] ** 2 + im[q] ** 2;
        const comb = (f, wide) => { let s = 0; for (let h = 1; h * f < 9000; h++) { const c = (h * f * N) / sr, w = Math.max(2.5, c * (2 ** (wide / 1200) - 1)); for (let q = Math.ceil(c - w); q <= c + w; q++) s += E[q] || 0; } return s; };
        let best = [0, 0];
        for (let c = -120; c <= 120; c += 4) { const s = comb(hz * 2 ** (c / 1200), 6); if (s > best[0]) best = [s, c]; }
        // Peaks outside the harmonics: which interval do they add to the chord?
        const on = comb(hz, 35), extra = [];
        for (let q = 20; q < 6000; q++) if (E[q] > E[q - 1] && E[q] >= E[q + 1] && E[q] > 0.03 * all) { const r = (q * sr) / N / hz, near = Math.max(1, Math.round(r)), off = 1200 * Math.log2(r / near); if (Math.abs(off) > 35) extra.push(+(12 * Math.log2(r)).toFixed(1)); }
        out.push({ note, cents: best[1], hors: all ? Math.round(100 * (1 - on / all)) : null, extra: extra.slice(0, 3) });
      }
      return out;
    }, { kind, sound });
    const worst = Math.max(...rows.map(r => r.hors ?? 0)), off = Math.max(...rows.map(r => Math.abs(r.cents)));
    console.log(kind.padEnd(9), (sound || '(origine)').padEnd(12), 'écart', String(off).padStart(4), 'cents · hors note', rows.map(r => String(r.hors).padStart(3)).join(' '), '%', worst > 25 || off > 12 ? ' <<  ' + rows.map(r => r.cents + (r.extra.length ? '[' + r.extra + ']' : '')).join(' ') : '');
  }
  await browser.close();
})();
