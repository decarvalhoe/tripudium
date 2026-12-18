// Isolated Chrome profile, real Web Audio scheduling and two virtual MIDI inputs.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const { gunzipSync } = require('node:zlib');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1360, height: 800 }, acceptDownloads: true });
    p.setDefaultTimeout(20000);
    const errors = [],
      requests = [];
    p.on('pageerror', e => {
      errors.push(e.message);
      console.error(e.stack.slice(0, 280));
    });
    const html = await fs.readFile(path.join(__dirname, '../index.html'));
    await p.route('**/*', r => {
      if (r.request().resourceType() === 'document') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
      requests.push(new URL(r.request().url()).pathname);
      return r.abort();
    });
    await p.addInitScript(() => {
      const ports = ['localA', 'localB'].map(id => ({ id, name: 'Virtual', manufacturer: 'Studio' }));
      const midi = { inputs: new Map(ports.map(port => [port.id, port])) };
      Object.defineProperty(navigator, 'requestMIDIAccess', { value: async () => midi });
      window.qaReconnect = () => {
        midi.inputs.delete(ports[0].id);
        midi.onstatechange();
        midi.inputs.set(ports[0].id, ports[0]);
        midi.onstatechange();
      };
      window.qaCC = (i, value) => ports[i].onmidimessage({ target: ports[i], data: [176, 61, value] });
    });
    const click = id => p.click('#' + id);
    const face = k => p.locator('#mrDials [data-key="' + k + '"] .knobFace').first();
    const download = async () => {
      const [d] = await Promise.all([p.waitForEvent('download'), click('takeExport')]);
      return fs.readFile(await d.path());
    };
    const upload = data =>
      p.setInputFiles('#takeFile', {
        name: 'test.tripu',
        mimeType: 'application/octet-stream',
        buffer: Buffer.isBuffer(data) ? data : Buffer.from(JSON.stringify(data))
      });
    await p.goto('https://tripu.test/?live=acidTek&set=128.peak.141425&vue=A&mod=acid');
    await p.waitForSelector('#stTake');
    await p.evaluate(() => {
      window.qaEvents = [];
      const run = hit;
      hit = function (...args) {
        const [unit, P, v, e, , , pos] = args;
        if (unit === R && plan && v.name === 'kick') {
          qaEvents.push([plan.c, +e.b.toFixed(5), v.p.gain(pos), v.p.decay(pos)]);
        }
        return run(...args);
      };
    });
    // Give two identically named devices the same CC on different parameters.
    await p.selectOption('#mrVoice', 'kick');
    for (const [i, k] of ['decay', 'gain'].entries()) {
      await face(k).focus();
      await click('mrMidi');
      await p.evaluate(i => qaCC(i, 0), i);
    }
    await p.evaluate(() => {
      qaCC(0, 0);
      qaCC(0, 127);
      qaCC(0, 10);
      qaCC(1, 0);
      qaCC(1, 127);
      qaCC(1, 55);
    });
    const read = () =>
      p.evaluate(() => {
        const k = live.P.v.find(v => v.name === 'kick');
        const v = modSurface.play(live, 0, k);
        return [v.p.decay(0), v.p.gain(0)];
      });
    const first = await read();
    await p.evaluate(() => qaCC(0, 20));
    assert.notEqual((await read())[0], first[0]);
    assert.equal((await read())[1], first[1]);
    const beforeReconnect = await read();
    await p.evaluate(() => {
      qaReconnect();
      qaCC(0, 127);
      qaCC(1, 127);
    });
    assert.deepEqual(await read(), beforeReconnect);
    await p.evaluate(() => {
      qaCC(0, 0);
      qaCC(0, 10);
      qaCC(1, 0);
      qaCC(1, 55);
    });
    // An LFO, a held MIDI parameter and a second-deck override can coexist.
    await face('decay').focus();
    await click('mrLfo');
    await p.selectOption('#mrPeriod', '2');
    await click('mrSide');
    await p.selectOption('#mrVoice', 'kick');
    await face('decay').press('Home');
    await click('mrSide');
    await p.selectOption('#mrVoice', 'kick');
    await face('gain').focus();
    await p.keyboard.press('F8');
    assert.equal(await p.getAttribute('#stTake', 'aria-pressed'), 'true');
    await click('stStart');
    await p.waitForFunction(() => playing && isDirecting() && !!mark);
    await p.waitForFunction(() => atBeat > 1.1);
    await p.evaluate(() => qaCC(1, 35));
    const handoff = await p.evaluate(() => {
      const v = live.P.v.find(v => v.name === 'kick');
      const d = live;
      const g = atBeat / 4 - (d.P.offset || 0);
      const held = modSurface.play(d, 0, v).p.gain(g);
      $('mrRelease').click();
      const moved = { ...v, p: { ...v.p, gain: () => 1.2 } };
      const fn = modSurface.play(d, 0, moved).p.gain;
      return [held, fn(g), fn(g + 2), fn(g + 4), $('mrRelease').textContent];
    });
    assert.equal(handoff[1], handoff[0]);
    assert.ok(Math.abs(handoff[2] - (1.2 + handoff[0]) * 0.5) < 0.0002);
    assert.equal(handoff[3], 1.2);
    assert.equal(handoff[4], 'Finir le retour');
    await p.waitForFunction(() => curBar >= 1);
    await p.evaluate(() => {
      qaCC(1, 0);
      qaCC(1, 127);
      qaCC(1, 60);
    });
    await p.waitForFunction(() => !$('mrDials').querySelector('[data-key=gain]').hasAttribute('data-returning'));
    await p.selectOption('#mrReturn', '1');
    await click('mrRelease');
    await p.waitForFunction(() => $('mrRelease').disabled && playing);
    assert.ok(await p.evaluate(() => isDirecting() && document.querySelector('[data-key=decay] .mrMark').textContent === '∿'));
    // Finish while the transport is still running, then compare the completed bars.
    await p.waitForFunction(() => curBar >= 3);
    await p.keyboard.press('F8');
    await p.waitForFunction(() => $('takeShelf').querySelector('button'));
    assert.equal(await p.getAttribute('#stTake', 'aria-pressed'), 'false');
    assert.ok(await p.evaluate(() => playing && isDirecting()));
    await p.keyboard.press('Shift+Escape');
    await p.keyboard.press('F2');
    await click('takes');
    const raw = await download(),
      song = JSON.parse(gunzipSync(raw));
    const liveEvents = await p.evaluate(() => qaEvents.splice(0).filter(e => e[0] < 3));
    console.log('Live', raw.length, 'octets,', song.bars.length, 'mesures,', liveEvents.length, 'attaques');
    assert.ok(liveEvents.length >= 5);
    assert.equal(song.version, 2);
    assert.ok(song.bars.some(r => r[8]?.some(l => l[0] === 0 && l[2].length > 1)));
    assert.ok(song.bars.some(r => r[8]?.some(l => l[0] === 1)));
    assert.ok(!JSON.stringify(song).includes('localA'));
    assert.ok(await p.isVisible('#takeGestures'));
    assert.ok(raw.length < 9000);
    const invalid = structuredClone(song);
    invalid.bars.find(r => r[8])[8][0][2][0][1][0] = '__proto__';
    await upload(invalid);
    await p.waitForFunction(() => $('takeAlert').textContent.includes('non enregistrée'));
    assert.equal(await p.locator('#takeShelf button').count(), 1);
    await upload(raw);
    await p.waitForFunction(() => $('takeShelf').children.length === 2);
    for (let i = 0; i < 2; i++) {
      if (i) await click('takes');
      await click('takeListen');
      await p.waitForFunction(() => playing && codeTakes.playing && !!mark);
      await p.evaluate(() => {
        qaCC(0, 127);
        qaCC(1, 0);
      });
      await p.waitForFunction(() => !playing && !codeTakes.playing);
      const take = await p.evaluate(() => qaEvents.splice(0).filter(e => e[0] < 3));
      assert.deepEqual(take, liveEvents);
    }
    // M on an early beat keeps the current LFO and the current gain, even
    // though another instrument change comes later in the same bar.
    await p.keyboard.press('F2');
    await p.keyboard.press('Shift+F8');
    await p.waitForSelector('#takeDesk[open]');
    await click('takeListen');
    await p.waitForFunction(() => playing && codeTakes.playing && !!mark && atBeat > 0.1);
    const manual = await p.evaluate(() => {
      const time = atBeat / 4;
      takeControl('Test');
      const k = live.P.v.find(v => v.name === 'kick');
      const v = modSurface.play(live, 0, k);
      const phase = time - (live.P.offset || 0);
      return [playing, !codeTakes.playing, v.p.gain(phase), v.p.decay(phase), v.p.decay(phase + 0.25), !!plan?.gestures.replay];
    });
    assert.ok(manual[0] && manual[1] && !manual[5]);
    assert.equal(manual[2], liveEvents[0][2]);
    assert.notEqual(manual[3], manual[4]);
    await p.keyboard.press('Shift+Escape');
    await p.goto('https://tripu.test/?live=acidTek&set=256.peak.141425&vue=A&mod=acid');
    // Advance the real phrase generator with an accelerated clock, then verify
    // the addresses, parameter values and actual DOM positions for every phrase.
    await p.click('#stStart');
    await p.waitForFunction(() => playing && live.origin && deckB.origin && isDirecting() && !!mark);
    const stress = await p.evaluate(() => {
      worker?.terminate();
      clearInterval(timer);
      marks = [];
      codeTakes.tick();
      const held = (i, key) => {
        const d = onDeck(i),
          v = d.P.v.find(v => v.name === 'kick');
        return v && modSurface.play(d, i, v).p[key]?.(0);
      };
      const press = (i, key, end) => {
        modSurface.open(i, 'kick');
        const row = $('mrDials').querySelector('[data-key="' + key + '"]');
        row.querySelector('.knobFace').dispatchEvent(new KeyboardEvent('keydown', { key: end, bubbles: true }));
        row.querySelector('.mrFav').click();
      };
      press(0, 'gain', 'Home');
      press(0, 'decay', 'End');
      press(1, 'decay', 'Home');
      $('mrStars').click();
      const nodes = [...$('mrDials').querySelectorAll('.knobFace')],
        f = [],
        codes = new Set(),
        coords = nodes.map(n => n.getBoundingClientRect().left);
      for (let c = 1; c <= 128; c++) {
        const t = R.x.currentTime;
        makeBar(c, t);
        advance(t);
        atBeat = c * 4;
        codeTakes.tick();
        modSurface.tick(performance.now() + 100 * c);
        if (c % 8 === 0) {
          codes.add(live.code);
          const sample = [
            c,
            held(0, 'gain'),
            held(0, 'decay'),
            held(1, 'decay'),
            nodes.every((n, i) => n.isConnected && n.getBoundingClientRect().left === coords[i]),
            mark.gestures?.moves.map(row => row[0]),
            live.origin?.start,
            deckB.origin?.start
          ];
          f.push(sample);
        }
      }
      return [nodes.length, codes.size, f];
    });
    assert.equal(stress[0], 3);
    assert.equal(stress[1], 16);
    assert.equal(stress[2].length, 16);
    for (const [bar, gainA, decayA, decayB, stable, sides] of stress[2]) {
      assert.deepEqual([gainA, decayA, decayB, stable, sides], [0, 4, 0.01, true, [0, 1]], 'mesure ' + bar);
    }
    console.log(
      'OK · même CC sur deux entrées, reconnexion sans saut, trois commandes stables sur seize changements de phrase'
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log(
      'OK · deux ports, retour interrompu, cible évolutive, prise v2, import filtré, deux relectures identiques sans réseau'
    );
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
