'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const result = await page.evaluate(async () => {
      function check(valid, description) {
        if (!valid) throw Error(description);
      }
      await studioTones.ready;
      const rows = [];
      const db = a => 20 * Math.log10(a);
      for (const rate of [44100, 48000, 96000]) for (const profile of ['clean','live','club']) {
        const x = new OfflineAudioContext(2, rate, rate), u = mk(x, 21);
        u.vol.gain.value = 1;
        check(await prepareMaster(u, profile), profile + ' load');
        const source = x.createBufferSource(), data = x.createBuffer(2, rate, rate),
          l = data.getChannelData(0), r = data.getChannelData(1);
        const start = Math.floor(rate * 0.04), hit = Math.floor(rate * 0.22);
        const a = Math.floor(rate * 0.42), end = Math.floor(rate * 0.69);
        // A quiet passage, a full-scale over on one side, then a tone whose peaks
        // land exactly halfway between successive samples. Sample limiting misses it.
        for (let i = start; i < start + rate * 0.1; i++) l[i] = 0.015 * Math.cos(2 * Math.PI * 440 * i / rate);
        l[hit] = 8;
        for (let i = a; i < end; i++) l[i] = Math.cos(Math.PI * (0.5*i + 0.25));
        for (let i = 0; i < rate; i++) r[i] = -0.25 * l[i];
        source.buffer = data;
        source.connect(u.processor);
        source.start();
        const rendered = await x.startRendering(), L = rendered.getChannelData(0), R = rendered.getChannelData(1);
        const delay = L.findIndex(v => Math.abs(v) > 1e-5) - start;
        check(delay === Math.round(rate * 0.004) + 16, 'delay ' + delay);
        const bounds = (j,k) => {
          let pk = 0;
          for (let i = j; i < k; i++) {
            check(Number.isFinite(L[i]) && Math.abs(R[i] + L[i] * 0.25) < 1e-6, 'linked stereo');
            pk = Math.max(pk, Math.abs(L[i]));
          }
          return pk;
        };
        const gain = db(bounds(start, hit) / 0.015), pk = db(bounds(0, L.length));
        const intersample = db(bounds(a + delay + 128, end + delay - 128) * Math.SQRT2);
        check(Math.abs(gain - MASTER_PROFILES[profile].gain) < 0.01, 'quiet gain ' + gain);
        check(pk < -1.3 && pk > -1.6, 'peak ' + pk);
        check(intersample < -1 && intersample > -4, 'intersample ' + intersample);
        check(!L.subarray(end + delay + 1).some(v => v), 'tail leaked');
        rows.push([profile, rate, delay, +pk.toFixed(2), +intersample.toFixed(2)]);
      }
      const x = new OfflineAudioContext(2, 16000, 48000), u = mk(x, 123);
      u.vol.gain.value = 1;
      Object.defineProperty(x, 'audioWorklet', { value: null });
      check(!(await prepareMaster(u)) && !u.processor, 'fallback missing');
      const source = x.createOscillator();
      source.connect(u.in);
      source.start();
      const fallback = await x.startRendering();
      const peak = Math.max(...fallback.getChannelData(0));
      check(peak > 0.1 && peak < 1, 'fallback overload or silence');
      const data = snapshot();
      delete data.studio.masterProfile;
      validate(data);
      data.studio.masterProfile = 'louder';
      let refused = false;
      try { validate(data); } catch { refused = true; }
      check(refused, 'accepted invalid profile');
      return rows;
    });
    await page.click('#play');
    await page.waitForFunction(() => playing && R.processor && R.dynamics?.peak > -95, null, { timeout: 12000 });
    await page.evaluate(() => {
      window.engineBeforeProfile = R;
      window.nodeBeforeProfile = R.processor;
      window.timeBeforeProfile = R.x.currentTime;
      studioPage('master');
    });
    await page.selectOption('#masterProfile','club');
    await page.waitForFunction(() => $('busPeak').textContent !== '— dBTP');
    await page.waitForFunction(() => R.x.currentTime > window.timeBeforeProfile + 0.35);
    assert.equal(await page.evaluate(() => playing && R === window.engineBeforeProfile &&
      R.processor === window.nodeBeforeProfile && $('busProfile').value === 'club' &&
      snapshot().studio.masterProfile === 'club' && Number.isFinite(R.dynamics.level) &&
      R.dynamics.peak <= -1 && R.dynamics.limit >= 0), true);
    await page.click('#flatMaster');
    assert.equal(await page.evaluate(() => masterProfile), 'live');
    await page.evaluate(() => stop());
    assert.deepEqual(errors, []);
    console.log(result);
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
