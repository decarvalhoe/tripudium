// node outils/frottements.cjs [all|style,style] [titres] [page.html]
// Compte, par mesure de plein, ce qui se heurte entre notes qui sonnent ensemble : secondes
// mineures et neuvièmes mineures, accords serrés sous le la 3, mélodies simultanées. Chaque ligne
// donne la valeur sans puis avec l'écoute entre pistes (listen), et les notes jouées par mesure.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const [only = 'all', n = 4, file] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  await page.route(/^https?:/, r => r.abort());
  await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await page.goto(pathToFileURL(path.resolve(file ?? path.join(__dirname, '..', 'index.html'))).href);
  const rows = await page.evaluate(({ only, n }) => {
    const names = only === 'all' ? Object.keys(studies) : only.split(',');
    return names.map(s => {
      const sum = [0, 1].map(() => ({ rub: 0, mud: 0, tunes: 0, notes: 0, bars: 0 }));
      let ms = 0;
      for (let k = 0; k < n; k++) {
        const run = liveLab.create(s, 128, 7001 + k * 173, 'story');
        for (const from of [32, 48, 80]) {
          const pair = planSetBar(run, from), { item } = locateSet(run, from);
          if (!item || !pair[item.side]) continue;
          const P = pair[item.side].P;
          for (const on of [0, 1]) {
            const Q = { ...P, listen: on ? P.listen : 0 }, o = sum[on], t0 = performance.now();
            for (let c = from - item.start; c < from - item.start + 8; c++) {
              const all = [], tunes = new Set();
              for (const v of Q.v) if (SY.includes(v.kind) && v.kind !== 'zap') {
                const E = cyc(v, Q, c).filter(e => (e.velocity ?? 1) > 0 && (v.p.gain?.(c + e.b) ?? 1) > 0.02);
                const notes = E.map(e => ({ b: e.b, z: e.b + Math.min(e.d, 1), n: Math.round(midi(e.v, Q, v, Math.round(v.p.oct?.(c + e.b) ?? 0))), v }));
                all.push(...notes);
                if (v.kind !== 'bass' && E.length && E.length < 7 && new Set(E.map(e => Math.round(e.b * 96))).size === E.length && notes[0].n > 50) tunes.add(v);
              }
              for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) {
                const a = all[i], b = all[j], g = Math.abs(a.n - b.n);
                if (Math.min(a.z, b.z) - Math.max(a.b, b.b) < 0.03) continue;
                if (g === 1 || g === 13) o.rub++;
                if (g && g < 3 && Math.min(a.n, b.n) < 57) o.mud++;
              }
              if (tunes.size > 1) o.tunes++;
              o.notes += all.length;
              o.bars++;
            }
            if (on) ms += performance.now() - t0;
          }
        }
      }
      return [s, ...['rub', 'mud', 'tunes', 'notes'].flatMap(k => sum.map(o => o[k] / Math.max(1, o.bars))), ms / Math.max(1, sum[1].bars)];
    });
  }, { only, n: +n });
  console.log('style        frottements    accords serrés  mélodies ensemble  notes/mesure     ms/mesure');
  const f = v => v.toFixed(2).padStart(6);
  const show = r => console.log(r[0].padEnd(12), [1, 3, 5, 7].map(i => f(r[i]) + ' →' + f(r[i + 1])).join('  '), f(r[9]));
  rows.forEach(show);
  show(['MOYENNE', ...rows[0].slice(1).map((_, i) => rows.reduce((q, r) => q + r[i + 1], 0) / rows.length)]);
  await browser.close();
})();
