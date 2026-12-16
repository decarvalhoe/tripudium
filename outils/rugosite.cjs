// node outils/rugosite.cjs style,style [graine] [mesure] [page.html]
// Rugosité sensorielle (Plomp et Levelt) du mix, puis du mix privé d'une piste à la fois. Une
// piste dont le retrait fait chuter la valeur frotte avec les autres. Hors batterie par défaut.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const [styles, seed = 7001, from = 40, file] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  const page = await browser.newPage();
  await page.route(/^https?:/, r => r.abort());
  await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await page.goto(pathToFileURL(path.resolve(file ?? path.join(__dirname, '..', 'index.html'))).href);
  await page.evaluate(() => studioTones.ready);
  for (const s of styles.split(',')) {
    const r = await page.evaluate(async ({ s, seed, from }) => {
      const run = liveLab.create(s, 128, seed, 'story'), pair = planSetBar(run, from), { item } = locateSet(run, from), P = pair[item.side].P, start = from - item.start;
      const sr = 22050, bars = 8, bar = 240 / P.bpm, tonal = P.v.filter(v => !DR.includes(v.kind));
      const stems = [];
      for (const v of tonal) {
        const x = new OfflineAudioContext(1, Math.ceil(sr * bars * bar), sr), u = mk(x, 77);
        u.vol.gain.value = 0;
        u.lpf.connect(x.destination);
        syncEcho(u, P.bpm, 0);
        setGains(P, {}, 0, true, u);
        for (let c = 0; c < bars; c++) for (const e of cyc(v, P, start + c)) hit(u, { ...P, top: null, cues: null }, v, e, 0.01 + (c + e.b) * bar, bar, start + c + e.b, bus(v, u));
        stems.push((await x.startRendering()).getChannelData(0));
      }
      const N = 4096, win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
      const cos = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / N)), sin = Float64Array.from({ length: N / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / N));
      const rough = list => {
        let R = 0, W = 0;
        for (let at = 0; at + N < stems[0].length; at += N * 2) {
          const re = new Float64Array(N), im = new Float64Array(N);
          for (const a of list) for (let i = 0; i < N; i++) re[i] += a[at + i] * win[i];
          for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
          for (let len = 2; len <= N; len <<= 1) for (let i = 0; i < N; i += len) for (let j = 0; j < len / 2; j++) { const k = (j * N) / len, q = i + j + len / 2, a = re[q] * cos[k] + im[q] * sin[k], b = im[q] * cos[k] - re[q] * sin[k]; re[q] = re[i + j] - a; im[q] = im[i + j] - b; re[i + j] += a; im[i + j] += b; }
          const m = k => Math.hypot(re[k], im[k]), peaks = [];
          for (let k = 8; k < 900; k++) if (m(k) > m(k - 1) && m(k) >= m(k + 1) && m(k) > 0.3) { const a = m(k - 1), b = m(k), c = m(k + 1); peaks.push([((k + (0.5 * (a - c)) / (a - 2 * b + c)) * sr) / N, b]); }
          peaks.sort((a, b) => b[1] - a[1]).splice(40);
          while (peaks.length && peaks.at(-1)[1] < peaks[0][1] * 0.01) peaks.pop();
          let r = 0, w = 0;
          for (let i = 0; i < peaks.length; i++) { w += peaks[i][1] ** 2; for (let j = 0; j < i; j++) { const [f, a] = peaks[i], [g, b] = peaks[j], z = (0.24 / (0.021 * Math.min(f, g) + 19)) * Math.abs(f - g); r += a * b * (Math.exp(-3.5 * z) - Math.exp(-5.75 * z)); } }
          R += r; W += w;
        }
        return W ? (100 * R) / W : 0;
      };
      const all = rough(stems);
      return { all, notes: tonal.reduce((q, v) => q + Array.from({ length: bars }, (_, c) => cyc(v, P, start + c).length).reduce((a, b) => a + b, 0), 0) / bars, lanes: tonal.map((v, i) => v.name + '/' + (v.sound || '-') + ' seul ' + rough([stems[i]]).toFixed(1) + ' sans ' + rough(stems.filter((_, j) => j !== i)).toFixed(1)) };
    }, { s, seed: +seed, from: +from });
    console.log(s.padEnd(12), r.all.toFixed(1).padStart(5), ' notes/mesure', r.notes.toFixed(1).padStart(5), ' ', r.lanes.join(' | '));
  }
  await browser.close();
})();
