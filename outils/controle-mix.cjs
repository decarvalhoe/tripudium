// node outils/controle-mix.cjs bilan.json [page.html] [niche|all] [graine,graine] [profil]
// Une même section par graine. Mesure le signal qui sort du master à gain unitaire.
'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path'), fs = require('node:fs');
async function main() {
  const [dest, file = path.join(__dirname, '..', 'index.html'), style = 'all', seeds = '119,2307,30461', profile = 'live'] = process.argv.slice(2);
  if (!dest) throw Error('Fichier de sortie .json requis');
  const chrome = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio','--enable-unsafe-swiftshader'] });
  try {
    const page = await chrome.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.resolve(file)).href);
    const styles = await page.evaluate(async () => { await studioTones.ready; return Object.keys(studies); });
    const results = [];
    for (const seed of seeds.split(',').map(Number)) {
      for (const niche of style === 'all' ? styles : style.split(',')) {
        const data = await page.evaluate(async ({ niche, seed, profile }) => {
          const list = buildSet(niche, 3, studies[niche].bpm, 128, seed, 'wave');
          const e = setTimeline(list, 0, 0)[0], r = e.recipe;
          const h = await hearTitle(r);
          if (h.heard == null) throw Error('Préécoute ' + niche);
          Object.assign(e, { heard: h.heard, level: h.trim, tilt: h.tilt, serial: 0 });
          const { P, mix } = writeSetPhrase(e, 48), bar = 240 / P.bpm;
          const rate = 48000, t0 = 0.025, n = 4;
          const x = new OfflineAudioContext(4, Math.ceil(rate * (t0 + n * bar)), rate);
          x.destination.channelInterpretation = 'discrete';
          const u = mk(x, r.seed);
          if (typeof prepareMaster === 'function' && !(await prepareMaster(u, profile))) throw Error('Master indisponible');
          u.vol.gain.value = 1;
          u.output.disconnect(x.destination);
          const merge = x.createChannelMerger(4);
          merge.connect(x.destination);
          const split = x.createChannelSplitter(2);
          u.output.connect(split);
          for (let i = 0; i < 2; i++) {
            split.connect(merge, i, i);
            const shelf = x.createIIRFilter([1.53512485958697,-2.69169618940638,1.19839281085285], [1,-1.69065929318241,0.73248077421585]);
            const low = x.createIIRFilter([1,-2,1], [1,-1.99004745483398,0.99007225036621]);
            split.connect(shelf,i);
            shelf.connect(low).connect(merge,0,i+2);
          }
          syncEcho(u,P.bpm,0);
          setGains(P,mix,0,true,u);
          for (let c = 0; c < n; c++) for (const v of P.v) for (const ev of cyc(v,P,c))
            hit(u,P,v,ev,t0+(c+ev.b)*bar,bar,48+c+ev.b,bus(v,u));
          const b = await x.startRendering();
          let peak = 0, energy = 0, weighted = 0, mono = 0, side = 0;
          const [l,rr,k1,k2] = [0,1,2,3].map(i => b.getChannelData(i));
          for (let i=0;i<b.length;i++) {
            peak = Math.max(peak,Math.abs(l[i]),Math.abs(rr[i]));
            energy += l[i]**2+rr[i]**2;
            weighted += k1[i]**2+k2[i]**2;
            mono += (l[i]+rr[i])**2;
            side += (l[i]-rr[i])**2;
          }
          if (!(peak>0) || !Number.isFinite(energy)) throw Error('PCM ' + niche);
          const db = v => +(10*Math.log10(Math.max(1e-12,v))).toFixed(2);
          return { niche, seed, title: r.seed, trim: h.trim, tilt: h.tilt, stems: h.stems.map(v=>db(v/h.stems[0])),
            peak: db(peak**2), crest: db(peak**2/(energy/(2*b.length))), lk: db(weighted/b.length)-0.691, width: db(side/mono) };
        }, {niche, seed, profile});
        results.push(data);
        if (errors.length) throw Error(errors.join(', '));
      }
      fs.writeFileSync(dest, JSON.stringify(results,null,2)+'\n');
      console.log(seed, results.length, 'rendus');
    }
  } finally { await chrome.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
