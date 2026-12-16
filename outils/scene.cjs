// node outils/scene.cjs rapport.json [--page index.html] [--secondes 60] [--graine 18437]
// Chrome isolé et silencieux. Les trois compteurs de planification sont
// insérés seulement dans la copie servie en mémoire par Playwright.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'), fs = require('node:fs');

async function main() {
  const args = process.argv.slice(2), out = args.shift();
  if (!out || !/\.json$/i.test(out)) throw Error('Indiquer un chemin de rapport JSON');
  const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
  const seconds = +option('--secondes', 60), seed = +option('--graine', 18437);
  if (!(seconds >= 18 && seconds <= 600 && Number.isInteger(seed) && seed > 0)) throw Error('Durée ou graine incorrecte');
  let html = fs.readFileSync(option('--page', path.join(__dirname, '../index.html')), 'utf8');
  function replace(anchor, code) {
    if (html.split(anchor).length !== 2) throw Error('Repère de mesure absent ou ambigu · ' + anchor);
    html = html.replace(anchor, () => code);
  }
  replace('const randomSeed = () => 1 + Math.floor(Math.random() * 999998);', 'const randomSeed = () => ' + seed + ';');
  replace('function schedule() {', 'function schedule() { if (playing) window.bench.ticks.push(performance.now());');
  replace('if (t < now - 0.022) continue;', 'window.bench.notes++; if (t < now - 0.022) { window.bench.missed++; continue; }');
  replace('if (nextTime < now - 2) {', 'if (nextTime < now - 2) { window.bench.stalls++;');
  const browser = await chromium.launch({channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader']});
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), failures = [];
    p.on('pageerror', e => failures.push(e.message));
    const url = 'https://tripudium.invalid/?live=roDub';
    await p.route('**/*', r => r.request().url() === url ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }) : r.abort());
    await p.addInitScript(() => {
      window.bench = { ticks: [], missed: 0, notes: 0, stalls: 0, tasks: [], events: [], errors: [] };
      const obs = new PerformanceObserver(rows => {
        for (const row of rows.getEntries()) if (row.startTime > window.bench.start) window.bench.tasks.push(row.duration);
      });
      obs.observe({ type: 'longtask' });
    });
    await p.goto(url);
    await p.waitForFunction(() => live?.P?.liveInfo && studioTones.available);
    const perf = await p.context().newCDPSession(p);
    await perf.send('Performance.enable');
    const cpu = async () => Object.fromEntries((await perf.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
    const baseline = await cpu();
    await p.click('#auto');
    await p.waitForFunction(() => playing && isDirecting() && R.processor && Math.max(...peaks) > 0.01);
    const metrics = await p.evaluate(async seconds => {
      const b = window.bench, ctx = R.x, run = showRun;
      b.start = performance.now();
      const begin = ctx.currentTime;
      const stats = () => {
        const s = ctx.playbackStats ?? ctx.playoutStats;
        if (!s) return null;
        const keys = ['totalDuration','underrunDuration','underrunCount','averageLatency','minimumLatency','maximumLatency',
          'fallbackFramesDuration','fallbackFramesEvents'];
        return Object.fromEntries(keys.filter(k => typeof s[k] === 'number').map(k => [k,s[k]]));
      };
      const initial = stats(), under = [];
      let previous = initial?.underrunDuration;
      const checkStats = setInterval(() => {
        const n = stats()?.underrunDuration;
        if (n > previous) under.push({s:+(ctx.currentTime-begin).toFixed(2), ms:+((n-previous)*1000).toFixed(2)});
        previous = n;
      }, 200);
      R.processor.addEventListener('processorerror', () => b.errors.push('master'));
      ctx.addEventListener('statechange', () => b.events.push(ctx.state));
      const meter = `class Probe extends AudioWorkletProcessor {
        constructor() {super(); this.n=0; this.bad=0; this.peak=0; this.zeros=0; this.longest=0;}
        process(inputs) {
          const [l,r] = inputs[0];
          if (l) for (let j=0;j<l.length;j++) {
            const v = Math.max(Math.abs(l[j]), Math.abs((r || l)[j]));
            if (!Number.isFinite(v)) this.bad++;
            else if (v>this.peak) this.peak=v;
            if (v<1e-7) this.zeros++; else this.zeros=0;
            if (this.zeros>this.longest) this.longest=this.zeros;
          }
          if (++this.n%128===0) this.port.postMessage({bad:this.bad,peak:this.peak,longest:this.longest,frames:currentFrame});
          return true;
        }
      } registerProcessor('probe',Probe);`;
      const u = URL.createObjectURL(new Blob([meter], {type:'text/javascript'}));
      try { await ctx.audioWorklet.addModule(u); } finally { URL.revokeObjectURL(u); }
      const node = new AudioWorkletNode(ctx, 'probe', {numberOfOutputs:0});
      R.output.connect(node);
      node.port.onmessage = e => {b.meter=e.data;};
      node.onprocessorerror = () => b.errors.push('probe');
      const wait = d => new Promise(r => setTimeout(r,d));
      Promise.all(run.entries.map(e=>e.check)).then(() => b.ready = performance.now()-b.start);
      await wait(seconds*500);
      const edit = () => {
        const t = performance.now();
        flxMessage(144, 88, 127);
        return { ok: playing && !isDirecting() && R.x===ctx, ms: performance.now()-t };
      };
      const manual = edit();
      await wait(2100);
      const t = performance.now();
      flxMessage(144, 96, 127);
      const resume = { ok: playing && isDirecting() && R.x===ctx && !!showRun.join, ms: performance.now()-t };
      await wait(Math.max(0, seconds*1000 - (performance.now()-b.start)));
      const dist = values => {
        const sorted = values.slice().sort((x,y)=>x-y);
        return sorted.length ? [.5,.95,.99,1].map(q=>+sorted[Math.round(q*(sorted.length-1))].toFixed(2)) : [];
      };
      clearInterval(checkStats);
      return {graine:run.flow.seed, sousAlimentations:under, secondes:ctx.currentTime-begin, frequence:ctx.sampleRate,
        initial, final:stats(), baseMs:ctx.baseLatency*1000, sortieMs:ctx.outputLatency*1000, pretMs:b.ready??null,
        notes:b.notes, manquees:b.missed, blocages:b.stalls, ticks:b.ticks.length,
        intervallesMs:dist(b.ticks.slice(1).map((v,i)=>v-b.ticks[i])), tachesLongues:b.tasks.length, tachesMs:dist(b.tasks),
        mesure:b.meter, silenceMs:b.meter?.longest/ctx.sampleRate*1000, etats:b.events, erreurs:b.errors,
        manuel:manual, reprise:resume, lecture:playing && R.x===ctx && isDirecting()};
    }, seconds);
    const end = await cpu();
    metrics.thread = {ms:+((end.TaskDuration-baseline.TaskDuration)*1000).toFixed(1),
      charge:+(100*(end.TaskDuration-baseline.TaskDuration)/(end.Timestamp-baseline.Timestamp)).toFixed(2)};
    metrics.chrome = browser.version();
    metrics.erreurs.push(...failures);
    fs.writeFileSync(out,JSON.stringify(metrics,null,2)+'\n');
    console.log(JSON.stringify(metrics));
    if (!metrics.mesure || metrics.mesure.bad || metrics.manquees || metrics.blocages || metrics.erreurs.length ||
        !metrics.lecture || !metrics.manuel.ok || !metrics.reprise.ok) process.exitCode = 1;
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1});
