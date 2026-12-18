'use strict';
// An isolated offline context per measurement. The right channel carries a
// transient at a known source timestamp. The left channel carries concert A.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const vendor = path.resolve(__dirname, '../recherche/opensource/signalsmith');
const provenance = JSON.parse(readFileSync(path.join(vendor, 'provenance.json')));
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
for (const f of provenance.files) assert.equal(sha(readFileSync(path.join(vendor, f.file))), f.sha256);
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ offline: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 150)));
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    const data = await page.locator('#ssModule').textContent();
    assert.equal(sha(Buffer.from(data, 'base64')), provenance.files.find((f) => f.file.endsWith('mjs')).sha256);
    const results = await page.evaluate(async () => {
      const sr = 48000,
        results = [];
      for (const [speed, shift, role] of [
        [0.96, 0, 0],
        [1.04, 0, 1],
        [1.04, 12, 'cue'],
        [1.04, null, 0],
        [0.96, -12, 'loop']
      ]) {
        const x = new OfflineAudioContext(2, sr * 3, sr),
          buffer = x.createBuffer(2, 2 * sr, sr);
        const a = buffer.getChannelData(0),
          b = buffer.getChannelData(1);
        for (let i = 0; i < a.length; i++) {
          a[i] = 0.23 * Math.sin((i * 2 * Math.PI * 440) / sr);
          if (i >= 0.5 * sr && i < 0.502 * sr) b[i] = 0.8 * Math.sin((i - 0.5 * sr) * 0.7);
        }
        const disc = { pitch: shift, rate: speed, root: 0, minor: 0 };
        await discStretch.prime(x, typeof role === 'number' ? role : 0, disc, role === 'loop');
        const n = discStretch.source(x, role, disc, 0.4);
        n.buffer = buffer;
        n.playbackRate.value = speed;
        if (role === 'loop') {
          n.loop = true;
          n.loopStart = 0.15;
          n.loopEnd = 0.85;
        }
        n.connect(x.destination);
        n.start(0.4, 0.1);
        if (role === 'loop') n.stop(2.3);
        const y = await x.startRendering(),
          l = y.getChannelData(0),
          r = y.getChannelData(1);
        let high = 0,
          first = null,
          last = 0,
          edge = 0,
          peaks = 0,
          begin,
          end;
        for (let i = 1; i < l.length; i++) {
          if (!Number.isFinite(l[i] + r[i])) throw Error('non-finite sample');
          if (Math.abs(l[i]) > 0.025) {
            first ??= i;
            last = i;
          }
          if (i >= sr && i < sr * 2 && l[i - 1] < 0 && l[i] >= 0) {
            begin ??= i;
            end = i;
            peaks++;
          }
          if (i < sr * 1.2 && Math.abs(r[i]) > high) {
            high = Math.abs(r[i]);
            edge = i;
          }
        }
        n.disconnect();
        results.push({
          speed,
          shift,
          role,
          latency: n.latency,
          first: first / sr,
          last: last / sr,
          frequency: ((peaks - 1) * sr) / (end - begin),
          edgeMS: (edge / sr - 0.4 - 0.4 / speed) * 1000,
          high,
          active: discStretch.active(x, role)
        });
      }
      return results;
    });
    console.table(results);
    for (const r of results) {
      const expected = 440 * (r.shift == null ? r.speed : 2 ** (r.shift / 12));
      assert.ok(Math.abs(r.frequency - expected) < 2, JSON.stringify(r));
      if (r.shift !== null) assert.ok(r.latency > 0);
      assert.ok(r.first >= 0.39999 && r.first < 0.41);
      assert.ok(r.high > 0.01 && Math.abs(r.edgeMS) < 12);
      assert.ok(!r.active);
      if (r.role === 'loop') assert.ok(r.last <= 2.3 && r.last > 2.28);
      else assert.ok(Math.abs(r.last - (0.4 + 1.9 / r.speed)) < 0.065);
    }
    // Pause, seek, speed changes, replacing the cue and clearing a deck. A
    // short deadline must stay playable even when the processor cannot start.
    const probe = await page.evaluate(async () => {
      const x = new AudioContext(),
        buffer = x.createBuffer(2, x.sampleRate * 3, x.sampleRate);
      await x.resume();
      const d = { pitch: 0, rate: 1.04, root: 0, minor: 0 };
      await discStretch.prime(x, 1, d);
      const bus = x.createGain();
      bus.gain.value = 0;
      bus.connect(x.destination);
      let n;
      for (const offset of [0.01, 1.25, 0.3]) {
        n = discStretch.source(x, 1, d, x.currentTime + 0.22);
        n.buffer = buffer;
        n.playbackRate.value = 1.04;
        n.connect(bus);
        n.start(x.currentTime + 0.22, offset);
        n.playbackRate.value = 0.96;
        await new Promise((r) => setTimeout(r, 270));
        if (!discStretch.active(x, 1)) throw Error('unarmed');
        n.stop();
        n.disconnect();
      }
      const late = { ...d },
        fallback = discStretch.source(x, 1, late, x.currentTime + 0.001);
      const missing = { ...d };
      await discStretch.prime({}, 1, missing);
      const result = [
        discStretch.active(x, 1),
        fallback instanceof AudioBufferSourceNode,
        late.fallback,
        missing.fallback
      ];
      await x.close();
      return result;
    });
    assert.deepEqual(probe, [false, true, true, true]);
    assert.deepEqual(errors, []);
    console.log(
      'OK · provenance, hauteur, vitesse, position, impulsion, boucle, arrêt, délai insuffisant et module absent'
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
