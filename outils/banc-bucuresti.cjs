// node outils/banc-bucuresti.cjs dossier [index.html] [--extraits] [--lemn]
// Chrome hors ligne. Le plan ne déclenche pas d’audition. Chaque extrait l’attend explicitement.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const { loudness, peaks } = require('./mesure.cjs');

const cases = [18437, 18544, 18651, 18972, 19186, 19293, 19400, 20256];
function inspect() {
  const run = liveLab.create('roDub', 128, 18437, 'story');
  const titles = [], blends = {}, leads = {}, hook = new Set(), instruments = new Set(), charts = new Set();
  const lags = [], jumps = [], steps = [];
  let previous = null, largest = 0;
  for (let bar = 0; ; bar += 8) {
    const start = performance.now();
    const pair = planSetBar(run, bar);
    steps.push(performance.now() - start);
    const { item, next } = locateSet(run, bar);
    const { P } = pair[item.side];
    if (item.start === bar) {
      if (item.serial) blends[item.blend] = (blends[item.blend] || 0) + 1;
      const r = item.recipe;
      const id = roCraft.identity(r.seed);
      instruments.add(id.cast.join('/'));
      charts.add(String(r.chords));
      hook.add(JSON.stringify(r.hook));
      leads[id.lead] = (leads[id.lead] || 0) + 1;
      titles.push({ title: titleOf(r), seed: r.seed, start: bar, span: item.span, root: r.root, mode: r.mode,
        energy: r.energy, family: id.persona, cast: id.cast, chords: r.chords, hook: r.hook, pitched: 0 });
      previous = null;
    }
    for (let k = 0; k < 8; k++) {
      const offset = bar + k - item.start;
      if (offset < 32 || offset >= 88) continue;
      const v = P.v[5];
      for (const h of cyc(v, P, offset)) {
        const tick = offset + h.b;
        const n = midi(h.v, P, v, Math.round(v.p.oct?.(tick) ?? 0));
        if (previous && tick - previous.tick <= 1) jumps.push(Math.abs(n-previous.n));
        largest = Math.max(largest, n);
        previous = { tick, n };
        titles.at(-1).pitched++;
      }
      for (const h of cyc(P.v[2], P, offset)) {
        const slot = Math.round(h.b * 16);
        if (slot % 2) lags.push((h.b - slot / 16) * 240000 / P.bpm);
      }
    }
    if (titles.length >= 72 && bar + 8 === next.start) break;
    if (bar >= 72 * 128) throw Error('La fenêtre du set n’avance plus');
  }
  function stats(x) {
    x.sort((a,b)=>a-b);
    return [0, .5, .95, 1].map(p=>+x[Math.round((x.length-1)*p)]?.toFixed(3));
  }
  return { count: titles.length, blends, leads, casts: instruments.size, charts: charts.size, hooks: hook.size,
    pitchMax: largest, intervals: stats(jumps), leapsOver7: jumps.filter(n=>n>7).length, intervalsCount: jumps.length,
    oddHatMs: stats(lags), planningMs: stats(steps), phrases: steps.length, titles };
}

async function excerpt({seed, lemn}) {
  const roll = seeded(seed);
  Math.random = () => roll(16777216) / 16777216;
  const run = liveLab.create('roDub', 128, seed, 'story'), entry = run.entries[0];
  if(lemn) {
    // Isoler la même phrase vocale même si le directeur choisit un autre
    // sixième disque. Le premier emplacement n'entre pas dans le concours.
    const r=entry.recipe;
    Object.assign(r,{seed,root:'e',mode:'phrygian',swing:roCraft.identity(seed).swing,energy:3,
      hook:[6,null,null,null,8,null,null,null],chords:[0,0,3,3]});
    entry.subject=[0,null,null,-1,null,null,null,1];
    const h=await hearTitle(r,'story');
    if(!h.print) throw Error('Préécoute de Lemn indisponible');
    entry.level=h.trim;
    entry.tilt=h.tilt;
  } else await entry.check;
  const r = entry.recipe, rate = 44100, bar = 240 / r.bpm, t0 = .04;
  const x = new OfflineAudioContext(2, Math.ceil(rate * (8 * bar + .42)), rate);
  const u = mk(x, r.seed);
  if (!await prepareMaster(u, 'live')) throw Error('Master indisponible');
  u.vol.gain.value = .84;
  syncEcho(u, r.bpm, 0);
  for (let age = 0; age < 48; age += 8) planSetBar(run, age);
  const { P, mix, code, trace } = planSetBar(run, 48)[entry.side];
  if (!P.liveInfo || trace?.state === 'bypass') throw Error('Repli '+ seed);
  setGains(P, mix, t0, true, u);
  for (let k = 0; k < 8; k++) for (const v of P.v) for (const event of cyc(v, P, 48+k))
    hit(u, P, v, event, t0 + (k + event.b) * bar, bar, 48 + k + event.b, bus(v, u));
  const buffer = await x.startRendering();
  const i = Math.round(rate*t0), n = Math.round(rate*8*bar);
  const stereo = [0,1].map(j=>buffer.getChannelData(j).slice(i, i+n));
  download(new Blob(stereo, { type: 'application/octet-stream' }), 'excerpt.f32');
  return { seed, rate, recipe: r, title: titleOf(r), code, mix, n };
}

function normalise(raw, info, target = -18) {
  const { n, rate } = info;
  if (raw.byteLength !== n*8) throw Error('Extrait incomplet');
  const samples = new Float32Array(raw.buffer, raw.byteOffset, n*2);
  const ch = [samples.subarray(0,n), samples.subarray(n)];
  const ramp = Math.floor(.007 * rate);
  for (const channel of ch) for (let i = 0; i < ramp; i++) {
    channel[i] *= i / (ramp-1);
    channel[n-1-i] *= i / (ramp-1);
  }
  info.originalLufs = loudness(ch,rate).integrated;
  const g = 10 ** ((target-info.originalLufs)/20);
  for (let i=0; i<samples.length; i++) samples[i] *= g;
  info.lufs = loudness(ch,rate).integrated;
  info.dBTP = 20 * Math.log10(peaks(ch).truePeak);
  if (!(Math.abs(info.lufs-target)<.1 && info.dBTP < -1)) throw Error('Niveau hors limites · '+info.lufs.toFixed(2)+' LUFS · '+info.dBTP.toFixed(2)+' dBTP');
  const out = Buffer.alloc(44+4*n);
  out.write('RIFF',0);
  out.writeUInt32LE(36+n*4,4);
  out.write('WAVEfmt ',8);
  out.writeUInt32LE(16,16);
  out.writeUInt16LE(1,20);
  out.writeUInt16LE(2,22);
  out.writeUInt32LE(rate,24);
  out.writeUInt32LE(rate*4,28);
  out.writeUInt16LE(4,32);
  out.writeUInt16LE(16,34);
  out.write('data',36);
  out.writeUInt32LE(n*4,40);
  for (let i=0;i<n;i++) for(let j=0;j<2;j++) out.writeInt16LE(Math.round(32767*ch[j][i]),44+i*4+2*j);
  return out;
}

async function main() {
  const [dir, pageFile] = process.argv.slice(2).filter(arg=>!['--extraits','--lemn'].includes(arg));
  if (!dir) throw Error('node outils/banc-bucuresti.cjs dossier [index.html] [--extraits] [--lemn]');
  fs.mkdirSync(dir,{recursive:true});
  const write = (name, value) => fs.writeFileSync(path.join(dir,name),JSON.stringify(value,null,2)+'\n');
  const browser = await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror',err=>errors.push(err.message));
    await page.route(/^https?:/, r=>r.abort());
    await page.goto(pathToFileURL(path.resolve(pageFile || path.join(__dirname,'../index.html'))).href);
    await page.evaluate(()=>studioTones.ready);
    const data = await page.evaluate(inspect);
    write('analyse.json',data);
    const { titles, ...summary } = data;
    console.log(JSON.stringify(summary));
    const wanted=process.argv.includes('--extraits')?cases.slice():[];
    if(process.argv.includes('--lemn')) wanted.push(959141);
    for (const seed of wanted) {
      const [dl, info] = await Promise.all([
        page.waitForEvent('download',{timeout:150000}), page.evaluate(excerpt,{seed,lemn:seed===959141})
      ]);
      const wav = normalise(fs.readFileSync(await dl.path()),info);
      fs.writeFileSync(path.join(dir,seed+'.wav'),wav);
      write(seed+'.json',info);
      console.log(seed,info.title,info.lufs.toFixed(2),info.dBTP.toFixed(2));
    }
    if(errors.length) throw Error(errors.join('\n'));
  } finally {
    await browser.close();
  }
}
if (require.main === module) main().catch(err=>{console.error(err);process.exitCode=1});
module.exports = { normalise };
