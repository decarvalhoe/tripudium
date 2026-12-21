// node tests/studies.cjs [style] [URL or -] [optional output.wav] [optional plan.json]
// Isolated Chrome. The render uses the same scheduler, instrument buses and fader
// automation as the live set. No audio device, real controller or API is accessed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
async function run() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } }),
      errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(9000);
    const id = process.argv[2] || 'roDub',
      base =
        process.argv[3] && process.argv[3] !== '-'
          ? process.argv[3]
          : pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href;
    const url = new URL(base);
    url.searchParams.set('ecoute', id);
    await page.goto(base);
    const original = await page.evaluate(() => {
      saveNow();
      return localStorage.getItem(SESSION_KEY);
    });
    await page.goto(url.href);
    const plan = await page.evaluate(() => {
      if (!demoStyle || canSave || playing || !$('studioDlg').open || $('vol').value !== '0.32')
        throw Error('demo guard');
      return showList;
    });
    if(id==='goaTrance') assert.deepEqual(plan,require('../sets/niches/goaTrance.json'));
    else {
      assert.equal(plan.tracks.length,3);
      assert.equal(plan.length,64);
    }
    assert.ok(plan.tracks.every(t => t.style === id));
    if (process.argv[5]) require('node:fs').writeFileSync(process.argv[5], JSON.stringify(plan, null, 2) + '\n');
    await page.click('#setGo');
    await page.waitForFunction('playing&&isDirecting()&&Math.max(...peaks)>.005');
    assert.ok(await page.evaluate(() => !$('studioDlg').open && !$('livePlan').hidden));
    for (const width of [1920, 1366, 1280, 1024, 820, 390, 320]) {
      await page.setViewportSize({ width, height: width === 1280 ? 720 : 850 });
      const bad = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            '#livePlan,#surfaceBar,#surface, #surface .head,#surface .unitParams,#surface .strip, .stripKeys'
          )
        ]
          .filter(el => el.offsetWidth && el.scrollWidth > el.clientWidth + 3)
          .map(el => el.id || el.className)
      );
      assert.deepEqual(bad, [], width + 'px');
    }
    await page.click('#play');
    await page.evaluate(() => saveNow());
    assert.equal(await page.evaluate(() => localStorage.getItem(SESSION_KEY)), original);
    url.searchParams.set('long', '1');
    await page.goto(url.href);
    const stats = await page.evaluate(() => {
      const check = (v, msg) => {
        if (!v) throw Error(msg);
      };
      const s = studies[demoStyle];
      const expected=demoStyle==='goaTrance'?6:8;
      check(showList.length === s.length && showList.tracks.length === expected, 'long format');
      const patterns = new Set(),
        labels = new Set();
      for (const t of showList.tracks) {
        const r = setRecipe(showList, t),
          song = arrangement(r),
          phrases = new Set();
        labels.add(demoStyle==='goaTrance'?goaEdition.label(r):titleOf(r));
        for (const [n, p] of song.programs.entries()) {
          const code = phraseCode(r, n);
          check(code === phraseCode(structuredClone(r), n), 'repeatability');
          check(p.v.length === 8, 'channels');
          phrases.add(code.split('\n').slice(-8).join('\n'));
          for (let b = 0; b < 8; b++) {
            const hits = p.v.flatMap(v => cyc(v, p, b));
            check(hits.length && hits.every(e => e.b >= 0 && e.b < 1 && e.d > 0), 'empty or invalid bar');
          }
        }
        check(phrases.size >= song.programs.length * 0.75, 'static arrangement');
        patterns.add(phraseCode(r, 2).split('\n').slice(-8).join('\n'));
      }
      check(labels.size === expected && patterns.size === expected, 'title diversity');
      return {
        style: demoStyle,
        bpm: showList.bpm,
        bars: setBars(showList),
        length: s.length,
        titles: patterns.size
      };
    });
    console.log(stats);
    assert.deepEqual(errors, []);
    if (!process.argv[4]) return;
    await page.goto(base);
    const dest = page.waitForEvent('download', { timeout: 420000 });
    const report = await page.evaluate(async list => {
      // Seed only the noise and room impulse here. Keep the full two-deck mixer active.
      const dice = seeded(list.tracks[0].seed);
      Math.random = () => dice(16777216) / 16777216;
      loadSetList(list);
      const run = (showRun = {
        active: true,
        list,
        entries: setTimeline(list, 0, 0),
        repeat: false,
        tailSide: null,
        lastPaint: -1
      });
      const sr = 48000,
        sec = 240 / list.bpm,
        start = 0.085,
        end = start + endMeasure(run) * sec;
      const x = new OfflineAudioContext(2, Math.ceil(sr * (end + 0.05)), sr);
      x.createMediaStreamDestination = () => x.createGain();
      R = mk(x);
      R.vol.gain.value = 0.795;
      playing = true;
      startTime = nextTime = start;
      const steps = Math.ceil(end / 0.09);
      let done;
      for (let i = 0; i < steps; i++) {
        schedule();
        const wait = i + 1 < steps ? x.suspend(((i + 1) * end) / steps) : null;
        if (!i) done = x.startRendering();
        else await x.resume();
        if (wait) await wait;
      }
      const buf = await done;
      playing = false;
      const l = buf.getChannelData(0),
        r = buf.getChannelData(1);
      let peak = 0,
        quiet = 0,
        longest = 0;
      for (let j = 0; j < l.length; j++) {
        const v = Math.max(Math.abs(l[j]), Math.abs(r[j]));
        if (!Number.isFinite(v)) throw Error('invalid PCM');
        peak = Math.max(peak, v);
        if (j > (start + 1) * sr && j < (end - 4 * sec) * sr) {
          quiet = v < 0.0004 ? quiet + 1 : 0;
          longest = Math.max(longest, quiet);
        }
      }
      download(pcmWave(buf), 'live.wav');
      return { peak, quietSeconds: longest / sr, seconds: buf.duration, starts: run.entries.map(e => e.start) };
    }, plan);
    await (await dest).saveAs(path.resolve(process.argv[4]));
    assert.deepEqual(errors, []);
    console.log(report);
    assert.ok(report.peak > 0.15 && report.peak < 1 && report.quietSeconds < 0.55);
  } finally {
    await browser.close();
  }
}
run().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
