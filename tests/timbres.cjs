// node tests/timbres.cjs [URL] · isolated Chrome, muted output, no bridge.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const url = new URL(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    url.searchParams.set('live', 'roDub');
    const p = await browser.newPage({ viewport: { width: 1440, height: 878 } });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(25500);
    await p.goto(url.href);
    assert.equal(await p.evaluate(() => studioTones.ready), true);
    const audio = await p.evaluate(async () => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      for (const bad of ['kick "x" sound piano', 'dub "0" sound nope', 'hat "x" sound']) {
        let rejected = false;
        try {
          compile(bad);
        } catch {
          rejected = true;
        }
        ok(rejected, bad);
      }
      const original = '_dub2 "0 ~" // sound piano\n | sound harp gain .2 // keep';
      const edit = orchestration.override(original, { dub2: 'vibes' });
      ok(
        edit === original.replace('sound harp', 'sound vibes') && compile(edit).v[0].sound === 'vibes',
        'rewrite'
      );
      ok(!compile(orchestration.override(edit, { dub2: '' })).v[0].sound, 'original');
      const names = Object.keys(studioTones.names),
        rate = 48000;
      for (const id of ['cuivre', 'ceramique']) {
        ok(names.includes(id) && studioTones.options('ping').includes(id), 'instrument ' + id);
        ok(TIMBRES[id]?.length === 4 && TIMBRES[id].every(Number.isFinite), 'profil ' + id);
      }
      const ctx = new OfflineAudioContext(2, rate * names.length, rate),
        u = mk(ctx, 2048);
      u.vol.gain.value = 0.75;
      for (const [index, id] of names.entries()) {
        const lane = ['kick', 'bass', 'hat', 'dub'].find(k => studioTones.options(k).includes(id));
        const code =
          lane + ' "' + (DR.includes(lane) ? 'x' : '0') + '" sound ' + id + ' gain .68 decay .28 room 0 delay 0';
        const P = compile(pretty(code)),
          v = P.v[0];
        ok(v.sound === id, code);
        setGains(P, {}, index, true, u);
        const s = hit(u, P, v, cyc(v, P, 0)[0], index + 0.02, 240 / P.bpm, 0, bus(v, u));
        ok(!!s[0].portion === studioTones.has(id), 'routing ' + id);
      }
      // A user sample assigned to the role takes precedence over sound.
      const monitor = mk(new AudioContext());
      const manual = monitor.x.createBuffer(1, 480, rate),
        P = compile('dub "0" sound piano'),
        v = P.v[0];
      kits[0].set(v.name, { buffer: manual });
      try {
        const s = hit(monitor, P, v, cyc(v, P, 0)[0], 0.7, 2, 0, bus(v, monitor));
        ok(s[0].buffer === manual, 'priority');
      } finally {
        kits[0].delete(v.name);
        await monitor.x.close();
      }
      const b = await ctx.startRendering();
      const peaks = names.map((id, j) => {
        let peak = 0;
        for (let i = j * rate; i < j * rate + rate * 0.4; i++)
          peak = Math.max(peak, Math.abs(b.getChannelData(0)[i]));
        ok(peak > 0.001 && peak < 1, id + ' peak ' + peak);
        return peak;
      });
      return { sounds: names.length, samples: names.filter(studioTones.has).length, peak: Math.max(...peaks) };
    });
    console.log(audio);
    assert.equal(audio.samples, 61);
    assert.equal(audio.sounds, 136);
    // A transposed chord or a change of velocity does not count as a new rhythm.
    const variety = await p.evaluate(() => {
      const run = liveLab.create('roDub', 128, 18437, 'story'),
        casts = new Set(),
        pairs = new Set();
      let last,
        tracks = 0,
        total = 0,
        stable = null;
      for (let c = 0; c < 3600 && tracks < 24; c += 8) {
        const pair = planSetBar(run, c),
          { item } = locateSet(run, c),
          age = c - item.start;
        const P = pair[item.side].P,
          names = P.v.map(v => v.sound || v.kind);
        if (age === 32) stable = names.join();
        if (age !== 48) continue;
        if (names.join() !== stable) throw Error('Orchestration changed mid-title at ' + c);
        casts.add(names.join());
        pairs.add(names.slice(4, 6).join());
        const grid = new Set();
        for (const lane of [1, 2, 3, 4, 5, 7])
          for (let bar = 0; bar < 8; bar++)
            for (const e of cyc(P.v[lane], P, age + bar)) grid.add(lane * 256 + 16 * bar + Math.round(e.b * 16));
        if (last) total += [...grid].filter(k => last.has(k)).length / new Set([...grid, ...last]).size;
        last = grid;
        tracks++;
      }
      return { tracks, casts: casts.size, pairs: pairs.size, overlap: total / (tracks - 1) };
    });
    console.log(variety);
    assert.equal(variety.tracks, 24);
    assert.ok(variety.casts >= 20 && variety.pairs >= 8 && variety.overlap < 0.38);
    // Prime a title, change the melody in-flight, hold and edit without replacing the playing code.
    await p.click('#lcSounds');
    // The opening title is drawn at random. Ask for an instrument it does not already play.
    const other = async (slot, a, b) => ((await p.inputValue('#soundOf' + slot)) === a ? b : a);
    const first = await other(4, 'clavi', 'marimba');
    await p.selectOption('#soundOf4', first);
    await p.click('#toneList > div:nth-child(5) button');
    await p.waitForFunction(() => $('toneMsg').textContent.startsWith('Écoute ·'));
    await p.click('#toneApply');
    assert.equal(
      await p.evaluate(() => compile(JSON.parse(JSON.stringify(snapshot())).program).v[4].sound),
      first
    );
    await p.click('#auto');
    await p.waitForFunction(() => playing && nextBar > 0);
    await p.click('#lcSounds');
    assert.equal(await p.isDisabled('#toneList button:first-of-type'), true);
    const second = await other(5, 'bala', 'zither');
    await p.selectOption('#soundOf5', second);
    await p.click('#toneApply');
    assert.equal(await p.evaluate(id => live.P.v[5].sound === id, second), false);
    await p.waitForFunction(([a, b]) => live.P.v[5].sound === b && live.P.v[4].sound === a && showRun.active, [first, second]);
    await p.click('#auto');
    await p.click('#lcSounds');
    await p.selectOption('#soundOf4', 'harp');
    await p.click('#toneApply');
    assert.ok(
      await p.evaluate(
        id => playing && !showRun.active && compile(ta.value).v[4].sound === 'harp' && live.P.v[4].sound === id,
        first
      )
    );
    await p.close();
    const q = await browser.newPage({ viewport: { width: 390, height: 844 } });
    q.on('pageerror', e => errors.push(e.message));
    await q.addInitScript(() => {
      OfflineAudioContext.prototype.decodeAudioData = async () => {
        throw Error('codec');
      };
    });
    await q.goto(url.href);
    assert.equal(await q.evaluate(() => studioTones.ready), false);
    assert.equal(
      await q.evaluate(async () => {
        const P = compile('dub "0" sound piano'),
          v = P.v[0];
        const x = new OfflineAudioContext(2, 44100, 44100),
          r = mk(x, 32);
        r.vol.gain.value = 0.72;
        setGains(P, {}, 0, true, r);
        hit(r, P, v, cyc(v, P, 0)[0], 0.01, 2, 0, bus(v, r));
        return (await x.startRendering()).getChannelData(0).some(x => Math.abs(x) > 0.001);
      }),
      true
    );
    await q.click('#lcAgent');
    await q.click('#lcSoundsAlt');
    assert.ok(
      await q.evaluate(() => ['toneList', 'toneDesk'].every(k => $(k).scrollWidth <= $(k).clientWidth + 1))
    );
    assert.deepEqual(errors, []);
    console.log('OK · instruments, kit priority, contrast, live and manual switching, phone, codec fallback');
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
