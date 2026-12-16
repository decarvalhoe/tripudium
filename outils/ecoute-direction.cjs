// node outils/ecoute-direction.cjs DOSSIER [ancienne-version.html] [style:graine:mesure ...]
// Eight bars in the actual live planner. Keep the code, raw level and gain-matched WAV for each take.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const { normalise } = require('./banc-bucuresti.cjs');

async function render({style, seed, age}) {
  await studioTones.ready;
  const roll = seeded(seed);
  Math.random = () => roll(16777216) / 16777216;
  const run = liveLab.create(style, 128, seed, 'story'), e = run.entries[0];
  await e.check;
  const r = e.recipe, rate = 44100, bar = 240 / r.bpm, t0 = .07;
  const x = new OfflineAudioContext(2, Math.ceil(rate * (8 * bar + .5)), rate);
  const u = mk(x, r.seed);
  if (!await prepareMaster(u, 'live')) throw Error('Master indisponible');
  u.vol.gain.value = .84;
  syncEcho(u, r.bpm, 0);
  for (let b = 0; b < age; b += 8) planSetBar(run, b);
  const { P, mix, code, trace } = planSetBar(run, age)[e.side];
  if (!P.liveInfo || trace?.state === 'bypass') throw Error('Repli ' + style + ' ' + seed);
  setGains(P, mix, t0, true, u);
  const events = [];
  for (let k = 0; k < 8; k++) for (const v of P.v) {
    if (!v.mute) for (const event of cyc(v, P, age + k)) events.push({v, event, pos: k + event.b});
  }
  events.sort((a,b) => a.pos - b.pos);
  for (const {v, event, pos} of events) hit(u, P, v, event, t0 + pos * bar, bar, age + pos, bus(v, u));
  const buffer = await x.startRendering(), i = Math.round(rate * t0), n = Math.round(rate * 8 * bar);
  const stereo = [0,1].map(j => buffer.getChannelData(j).slice(i, i+n));
  download(new Blob(stereo, { type: 'application/octet-stream' }), 'excerpt.f32');
  return { style, seed, age, rate, n, recipe: r, title: titleOf(r), code, mix };
}

async function main() {
  const [, , dir, reference, ...examples] = process.argv;
  if (!dir) throw Error('Dossier de destination manquant');
  fs.mkdirSync(dir, {recursive:true});
  const browser = await chromium.launch({channel:'chrome', args:['--mute-audio','--enable-unsafe-swiftshader']});
  const versions = { B: path.join(__dirname,'..','index.html') };
  if (reference && reference !== '-') versions.A = reference;
  try {
    for (const label of examples.length ? examples : ['hypnotic:4242:40', 'acidTek:731:48', 'peakTek:918:48']) {
      const [style, raw, bar] = label.split(':'), seed = Number(raw), age = Number(bar);
      if (!/^[a-zA-Z]+$/.test(style) || !(seed > 0 && Number.isSafeInteger(seed)) || !(age >= 0 && age <= 104 && age % 8 === 0)) throw Error(label);
      for (const [id, file] of Object.entries(versions)) {
        const p = await browser.newPage();
        await p.route(/^https?:/, request => request.abort());
        await p.goto(pathToFileURL(path.resolve(file)).href + '?live=' + style);
        const save = p.waitForEvent('download', {timeout:90000});
        save.catch(() => {});
        const info = await p.evaluate(render,{style, seed, age});
        const audio = normalise(fs.readFileSync(await (await save).path()), info, -20);
        const stem = path.join(dir,[style,seed,age,id].join('-'));
        fs.writeFileSync(stem + '.wav',audio);
        fs.writeFileSync(stem + '.json',JSON.stringify(info,null,2)+'\n');
        console.log(label,id,info.title,info.originalLufs.toFixed(2),info.lufs.toFixed(2),info.dBTP.toFixed(2));
        await p.close();
      }
    }
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode=1; });
