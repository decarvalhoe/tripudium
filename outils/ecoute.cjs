// node outils/ecoute.cjs [--niches roDub,deepTek|toutes] [--titres 12] [--graine 5] [--auditions 0] [--page index.html] [--json sortie.json]
// Ce que l'agent entend avant l'antenne, niche par niche. Il écoute hors ligne quatre mesures de
// chaque titre (hearTitle) : le tableau donne le niveau médian de la niche et sa dispersion entre
// titres, puis l'écart médian entre deux empreintes (timbre, rythme, harmonie).
// Pour București, il donne la place réelle de chaque piste face au kick, par rôle, avant et après
// la correction du set : c'est de là que viennent les cibles RO_HEARD.
// Avec --auditions n, il joue n débuts de set et compte les titres que l'écoute a remplacés.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  fs = require('node:fs'),
  { pathToFileURL } = require('node:url');

async function main() {
  const argv = process.argv.slice(2),
    o = { niches: 'roDub', titres: 12, graine: 5, auditions: 0, page: null, json: null };
  for (let i = 0; i < argv.length; i++) {
    const m = /^--(\w+)$/.exec(argv[i]);
    if (m && Object.hasOwn(o, m[1])) o[m[1]] = argv[++i];
  }
  for (const k of ['titres', 'graine', 'auditions']) o[k] = Number(o[k]);
  const page0 = o.page ? path.resolve(o.page) : path.join(__dirname, '..', 'index.html');
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage(),
      errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(60000);
    await page.goto(pathToFileURL(page0).href);
    await page.evaluate(() => studioTones.ready);
    const names = o.niches === 'toutes' ? await page.evaluate(() => Object.keys(studies)) : o.niches.split(',');
    const out = [];
    for (const niche of names) {
      const row = await page.evaluate(
        async ({ niche, o }) => {
          const dice = seeded(o.graine);
          Math.random = () => dice(16777216) / 16777216;
          const stat = v => {
            const s = v.slice().sort((a, b) => a - b),
              mean = v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
            return {
              n: v.length,
              mediane: +(s[s.length >> 1] ?? NaN).toFixed(2),
              ecart: +Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, v.length)).toFixed(2),
              min: +(s[0] ?? NaN).toFixed(2),
              max: +(s.at(-1) ?? NaN).toFixed(2)
            };
          };
          const recipes = [];
          for (let k = 0; recipes.length < o.titres; k++)
            recipes.push(...liveLab.create(niche, 64, o.graine + k * 7919, ['story', 'deep', 'peak'][k % 3]).entries.map(e => e.recipe));
          recipes.length = o.titres;
          const heard = [];
          for (const r of recipes) heard.push({ r, h: await hearTitle(r) });
          const ok = heard.filter(x => x.h.print);
          const far = { timbre: [], rhythm: [], harmony: [] };
          for (let i = 0; i < ok.length; i++)
            for (let j = i + 1; j < ok.length; j++) {
              const d = earDistance(ok[i].h.print, ok[j].h.print);
              for (const k in far) far[k].push(d[k]);
            }
          const row = { niche, titres: ok.length, niveau: stat(ok.map(x => x.h.heard)) };
          for (const k in far) row[k] = stat(far[k]).mediane;
          if (niche === 'roDub') {
            const lanes = ['kick', 'clap', 'hat', 'bass', 'chord', 'lead', 'cloud', 'hand'],
              dB = v => 10 * Math.log10(v);
            row.pistes = {};
            for (let i = 1; i < 8; i++) {
              const live = ok.filter(x => x.h.stems[i] > 1e-10 && x.h.stems[0] > 0),
                raw = live.map(x => dB(x.h.stems[i] / x.h.stems[0])),
                roles = {};
              for (const x of live) {
                const id = roCraft.identity(x.r.seed),
                  role = [null, id.backRole, id.hatFig, id.bassMode, id.chordRole, id.sign, id.cloudRole, id.handFig][i];
                (roles[role] ??= []).push(dB(x.h.stems[i] / x.h.stems[0]));
              }
              row.pistes[lanes[i]] = {
                rendu: stat(raw),
                corrige: stat(live.map((x, k) => raw[k] + (x.h.tilt?.[i] ?? 0))),
                roles: Object.fromEntries(Object.entries(roles).map(([k, v]) => [k, stat(v).mediane + ' (' + v.length + ')']))
              };
            }
          }
          if (o.auditions) {
            // Débuts de set : ce que l'écoute change au choix fait sur les intentions.
            let titles = 0,
              changed = 0,
              before = 0,
              after = 0,
              heardEach = 0,
              hollow = [0, 0];
            for (let k = 0; k < o.auditions; k++) {
              const run = liveLab.create(niche, 64, o.graine + 104729 * (k + 1), ['story', 'deep', 'peak'][k % 3]);
              await Promise.all(run.entries.map(e => e.check));
              for (const e of run.entries) {
                const a = run.flow.cast.get(e.serial).audition;
                if (!a || a.before == null) continue;
                titles++;
                changed += a.changed;
                before += a.before;
                after += a.far;
                heardEach += a.heard;
                hollow[0] += a.hollow?.[0] > 0;
                hollow[1] += a.hollow?.[1] > 0;
              }
            }
            row.auditions = { titres: titles, remplaces: changed, candidats: +(heardEach / Math.max(1, titles)).toFixed(1), eloignement: [+(before / Math.max(1, titles)).toFixed(3), +(after / Math.max(1, titles)).toFixed(3)], creux: hollow };
          }
          return row;
        },
        { niche, o }
      );
      out.push(row);
      console.log(
        niche.padEnd(12) + String(row.titres).padStart(3) + ' titres · niveau ' + row.niveau.mediane + ' dB (écart ' + row.niveau.ecart + ', de ' + row.niveau.min + ' à ' + row.niveau.max +
          ') · timbre ' + row.timbre + ' · rythme ' + row.rhythm + ' · harmonie ' + row.harmony +
          (row.auditions ? ' · auditions ' + row.auditions.remplaces + '/' + row.auditions.titres + ' remplacés, ' + row.auditions.candidats + ' candidats, éloignement ' + row.auditions.eloignement.join(' → ') + ', titres creux ' + row.auditions.creux.join(' → ') : '')
      );
      for (const [name, p] of Object.entries(row.pistes ?? {}))
        console.log('  ' + name.padEnd(6) + 'rendu ' + p.rendu.mediane + ' dB ± ' + p.rendu.ecart + ' · corrigé ' + p.corrige.mediane + ' ± ' + p.corrige.ecart + ' · ' + JSON.stringify(p.roles));
    }
    if (o.json) fs.writeFileSync(path.resolve(o.json), JSON.stringify(out, null, 1) + '\n');
    if (errors.length) {
      console.error(errors);
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
