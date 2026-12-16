// node outils/bourdon.cjs [bpm] [la] [tonique] [page.html]
// Ce que le bourdon "aura" envoie à chaque oreille, puis à une sono réglée en mono. Le battement
// est la modulation de l'enveloppe du bourdon à la vitesse demandée : absent de chaque canal, il
// n'existe au casque que dans l'écoute ; il apparaît dans l'air quand les deux canaux se mêlent.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const [bpm = 138, la = 432, note = 'a', file] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    await page.route(/^https?:/, r => r.abort());
    await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await page.goto(pathToFileURL(path.resolve(file ?? path.join(__dirname, '..', 'index.html'))).href);
    await page.evaluate(() => studioTones.ready);
    const r = await page.evaluate(async ({ bpm, la, note }) => {
      const P = compile('bpm ' + bpm + '\nscale ' + note + ' hijaz\ntuning ' + la + '\nduck 0\naura 1\nkick "~"'), rate = 48000, bar = 240 / bpm, bars = 8;
      const x = new OfflineAudioContext(2, Math.ceil(rate * (bars * bar + 0.2)), rate), u = mk(x, 1);
      u.vol.gain.value = 0;
      u.lpf.connect(x.destination);
      setGains(P, {}, 0, true, u);
      for (let c = 0; c < bars; c++) layers.bar(u, P, 0.05 + c * bar, bar, c);
      const b = await x.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), a = Math.round(rate * (0.05 + bar)), n = Math.round(rate * bar * 6);
      const amp = (d, f) => { let c = 0, s = 0; for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n), q = (2 * Math.PI * f * i) / rate; c += w * d[a + i] * Math.cos(q); s += w * d[a + i] * Math.sin(q); } return (4 * Math.hypot(c, s)) / n; };
      const mono = L.map((v, i) => (v + R[i]) / 2), beat = (bpm / 60) * P.aura.rate, low = la * 2 ** ((48 + P.root - 69) / 12);
      const peak = (d, f) => { let best = [0, 0]; for (let g = f - 6; g <= f + 6; g += 0.05) { const v = amp(d, g); if (v > best[1]) best = [g, v]; } return +best[0].toFixed(2); };
      // Envelope of the lowest partial, by its two neighbours: a quarter of a beat resolves them.
      const env = d => { const step = Math.round(rate / (beat * 24)), out = [], w = Math.round(rate / low) * 2; for (let i = a; i < a + n - w; i += step) { let c = 0, s = 0; for (let k = 0; k < w; k++) { const q = (2 * Math.PI * low * (i + k)) / rate; c += d[i + k] * Math.cos(q); s += d[i + k] * Math.sin(q); } out.push((2 * Math.hypot(c, s)) / w); } return out; };
      const depth = d => { const e = env(d).sort((p, q) => p - q), lo = e[Math.floor(e.length * 0.05)], hi = e[Math.floor(e.length * 0.95)]; return Math.round((100 * (hi - lo)) / (hi + lo)); };
      // Seams: the largest step between two samples, near the bar lines and elsewhere.
      let seam = 0, rest = 0;
      for (let i = a; i < a + n; i++) { const g = Math.abs(L[i] - L[i - 1]), m = (i / rate - 0.05) % bar; if (m < 0.06 || m > bar - 0.01) seam = Math.max(seam, g); else rest = Math.max(rest, g); }
      const rms = d => { let s = 0; for (let i = a; i < a + n; i++) s += d[i] ** 2; return +(10 * Math.log10(s / n)).toFixed(1); };
      return { battement: +beat.toFixed(2), gauche: peak(L, low), droite: peak(R, low), 'modulation % gauche': depth(L), 'modulation % droite': depth(R), 'modulation % mono': depth(mono), 'niveau gauche dB': rms(L), 'niveau mono dB': rms(mono), 'raccord / reste': +(seam / rest).toFixed(2) };
    }, { bpm: +bpm, la: +la, note });
    console.log(r);
  } finally { await browser.close(); }
})();
