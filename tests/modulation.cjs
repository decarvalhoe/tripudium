// Chrome, isolated origin, simulated MIDI. Never opens the real relays.
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
async function test() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1360, height: 800 } });
    p.setDefaultTimeout(15000);
    const errors = [];
    p.on('pageerror', e => {
      errors.push(e.message);
      console.error(e.stack?.slice(0, 250));
    });
    const html = fs.readFileSync(path.join(__dirname, '../index.html'));
    await p.route('**/*', r =>
      r.request().resourceType() === 'document' ? r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' }) : r.abort()
    );
    await p.addInitScript(() => {
      const port = { name: 'Test MIDI', manufacturer: 'Test', id: 'qa1' };
      const access = { inputs: new Map([[port.id, port]]) };
      Object.defineProperty(navigator, 'requestMIDIAccess', { value: async () => access });
      window.sendCC = (n, v, op = 176) => port.onmidimessage({ data: [op, n, v], target: port });
    });
    const click = id => p.click('#' + id);
    const face = k => p.locator('#mrDials [data-key="' + k + '"] .knobFace').first();
    const tone = key =>
      p.evaluate(key => {
        const v = live.P.v.find(v => v.name === 'acid');
        return modSurface.play(live, 0, v).p[key]?.(0);
      }, key);
    await p.goto('https://tripu.test/?live=acidTek');
    await p.waitForSelector('#stageOpen');
    await click('stageOpen');
    const before = await p.inputValue('#code');
    const folded = () =>
      p.evaluate(() => {
        const style = getComputedStyle(ta),
          lh = parseFloat(style.lineHeight);
        const top = ta.parentElement.getBoundingClientRect().top;
        const y = ta.getBoundingClientRect().top + parseFloat(style.paddingTop) + firstMusic(ta.value) * lh - ta.scrollTop;
        return {
          first: headRows(ta),
          y: y - top,
          full: ta.parentElement.clientHeight,
          start: ta.value.slice(ta.selectionStart, ta.selectionStart + 4)
        };
      });
    const first = await folded();
    assert.ok(first.first > 0 && first.y >= 0 && first.y < 12 && first.full >= 760);
    await p.keyboard.press('F7');
    assert.equal((await folded()).first, 0);
    await click('stGlobals');
    assert.equal((await folded()).first, first.first);
    assert.equal(await p.inputValue('#code'), before);
    const projection = await p.evaluate(() => {
      const ctx = document.createElement('canvas').getContext('2d'),
        texts = [];
      ctx.fillText = t => texts.push(t);
      const code = '// note\nbpm 130\nscale d minor\n\nacid2 "0 3"\n    | gain .7\nkick "x"';
      codePage(ctx, 1280, 720, code);
      const result = {
        first: codeLayout.first,
        rows: codeLayout.rows,
        firstText: texts[0],
        zero: firstMusic('hat "x"'),
        header: firstMusic('bpm 140\n// silence'),
        mute: firstMusic('bpm 123\n_bass2 "1 3"')
      };
      const keep = codeLook.style;
      codeLook.style = 'net';
      const now = performance.now();
      codeHits.push({ row: 4, col: 1, n: 1, t: now, text: code }, { row: 5, col: 1, n: 1, t: now, text: 'previous' });
      const projected = codeState(now).hits;
      result.aligned =
        Math.abs(projected[1] - codeLayout.y0 / codeLayout.h) < 0.0001 && projected[3] === 1 && projected[7] === 0;
      codeHits.length = 0;
      codeLook.style = keep;
      codePage(ctx, 1280, 720, live.code);
      return result;
    });
    assert.deepEqual(projection, { first: 4, rows: 3, firstText: 'acid2', zero: 0, header: 0, mute: 1, aligned: true });
    console.log('OK · en-tête, raccourci et projection multiligne', first);
    assert.ok(
      await p.evaluate(() => $('code').clientHeight >= innerHeight - 36 && !$('lcPanel').clientWidth && !$('codeB').clientWidth)
    );
    await p.keyboard.press('F6');
    assert.ok((await folded()).full >= 792);
    await click('stShow');
    const line = async name =>
      p.evaluate(name => {
        const a = $('code'),
          style = getComputedStyle(a);
        const y = unfold(a.value).find(r => keyOf(r.text) === name).line;
        const box = $('gutter').getBoundingClientRect();
        return [box.right - 8, box.y + parseFloat(style.paddingTop) + (y + 0.45) * parseFloat(style.lineHeight) - a.scrollTop];
      }, name);
    await p.mouse.click(...(await line('kick')));
    assert.equal(await p.inputValue('#mrVoice'), 'kick');
    await p.mouse.click(...(await line('bass')));
    assert.equal(await p.inputValue('#mrVoice'), 'bass');
    await p.selectOption('#mrVoice', 'acid');
    const orig = await tone('cut');
    const originalText = await p.inputValue('#code');
    await face('cut').press('Home');
    assert.equal(await tone('cut'), 40);
    assert.equal(await p.inputValue('#code'), originalText);
    await click('mrLfo');
    assert.ok(
      await p.evaluate(() => {
        const v = live.P.v.find(v => v.name === 'acid');
        const f = modSurface.play(live, 0, v).p.cut;
        return f(0) !== f(1);
      })
    );
    await click('mrRelease');
    assert.equal(await tone('cut'), orig);
    const bb = await face('reso').boundingBox();
    await p.mouse.move(bb.x + 24, bb.y + 24);
    await p.mouse.down();
    await p.mouse.move(bb.x + 24, bb.y + 89, { steps: 5 });
    await p.mouse.up();
    assert.ok((await tone('reso')) < 16);
    await p.click('#mrDials [data-key="reso"] .mrFav');
    await click('stBoth');
    assert.ok(
      await p.evaluate(() => [ta, tb].every(a => headRows(a) === firstMusic(a.value) && a.parentElement.clientHeight >= 560))
    );
    await p.evaluate(() => {
      window.qaFace = $('mrDials').querySelector('[data-key="reso"] .knobFace');
      $('code').scrollTop = 200;
      $('codeB').scrollTop = 100;
      $('editTarget').value = '1';
      syncEditor(true);
    });
    await p.waitForTimeout(240);
    assert.ok(await p.evaluate(() => qaFace.isConnected && !$('modRack').hidden));
    await click('stA');
    await click('mrSound');
    assert.ok(await p.evaluate(() => $('sqList').options.length > 1));
    await p.keyboard.press('Escape');
    assert.ok(await p.isHidden('#soundQuick'));
    console.log('OK · scène, défilement B, ligne, potentiomètres, oscillation, brouillon et instruments');
    await face('cut').focus();
    await p.selectOption('#mrLink', 'follow');
    await click('mrMidi');
    await p.evaluate(() => sendCC(45, 0));
    assert.equal(await tone('cut'), orig);
    await p.evaluate(() => {
      sendCC(45, 0);
      sendCC(45, 127);
      sendCC(45, 52);
    });
    const linked = await tone('cut');
    assert.notEqual(linked, orig);
    await p.selectOption('#mrVoice', 'bass');
    await p.selectOption('#mrPad', 'release');
    await p.evaluate(() => sendCC(39, 100, 144));
    await p.selectOption('#mrPad', 'globals');
    await p.evaluate(() => sendCC(38, 100, 144));
    await p.selectOption('#mrPad', 'voice');
    await p.evaluate(() => sendCC(40, 100, 144));
    await p.selectOption('#mrVoice', 'acid');
    await click('mrClose');
    await p.evaluate(() => {
      sendCC(40, 100, 144);
      sendCC(45, 0);
      sendCC(45, 127);
      sendCC(45, 104);
    });
    assert.ok(await p.isHidden('#modRack'));
    assert.equal(await tone('cut'), linked);
    assert.ok(
      await p.evaluate(() => {
        const v = live.P.v.find(v => v.name === 'bass');
        return modSurface.play(live, 0, v).p.cut(0) > 5000 && modSurface.play({ P: {}, origin: {} }, 0, v) === v;
      })
    );
    await p.evaluate(() => sendCC(38, 100, 144));
    assert.equal((await folded()).first, 0);
    await p.evaluate(() => {
      sendCC(38, 100, 144);
      sendCC(39, 100, 144);
    });
    assert.equal((await folded()).first, first.first);
    assert.ok(
      await p.evaluate(() => {
        const v = live.P.v.find(v => v.name === 'bass');
        return modSurface.play(live, 0, v) === v && $('modRack').hidden;
      })
    );
    assert.equal(await tone('cut'), linked);
    await click('stRack');
    assert.equal(await p.inputValue('#mrVoice'), 'bass');
    await click('mrSide');
    await p.selectOption('#mrVoice', 'kick');
    await p.click('#mrDials [data-key="gain"] .mrFav');
    await click('mrStars');
    assert.equal(await p.locator('#mrDials .mrDial').count(), 2);
    await click('mrClose');
    console.log('OK · MIDI, rattrapage, pad et CC suivi en aveugle, portée du titre, favoris A+B');
    await click('stStart');
    await p.waitForFunction(() => playing && isDirecting() && showRun.flow.history.length);
    assert.ok(await p.evaluate(() => !$('lcPatch').offsetHeight && ta.parentElement.clientHeight >= 760));
    await p.evaluate(() => {
      flxMessage(176, 15, 0);
      flxMessage(182, 31, 105);
    });
    assert.ok(await p.evaluate(() => playing && isDirecting()));
    await p.evaluate(() => modSurface.open(0, 'kick'));
    await click('mrBus');
    await face('db').press('End');
    assert.ok(await p.evaluate(() => mix.kick.db === 6 && isDirecting()));
    await click('mrClose');
    await p.focus('#code');
    await p.keyboard.press('Escape');
    assert.ok(await p.evaluate(() => playing && isDirecting()));
    await p.keyboard.press('Shift+Escape');
    assert.ok(await p.evaluate(() => !playing));
    await click('stExit');
    await p.setViewportSize({ width: 390, height: 825 });
    await p.keyboard.press('F2');
    await p.evaluate(() => modSurface.open(0, 'kick'));
    assert.ok(
      await p.evaluate(
        () =>
          $('modRack').scrollWidth <= $('modRack').clientWidth + 1 &&
          $('code').parentElement.clientHeight > 330 &&
          $('stageBar').scrollWidth <= innerWidth
      )
    );
    const levels = await p.evaluate(async () => {
      const code = 'bpm 142\nacid "0 0 7 0 1 0 0 3" gain .54 cut 750 reso 4 decay .19';
      const P = compile(code);
      commit({ code, P });
      syncEditor(true);
      modSurface.open(0, 'acid');
      const v = P.v[0];
      const render = async key => {
        const face = document.querySelector('#mrDials [data-key="cut"] .knobFace');
        face.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
        const x = new OfflineAudioContext(2, 48000, 48000),
          u = mk(x, 91);
        const voice = modSurface.play(live, 0, v),
          strip = bus(v, u);
        setGains(P, {}, 0, true, u);
        strip.main.connect(x.destination);
        for (const e of cyc(v, P, 0, voice).slice(0, 4)) hit(u, P, voice, e, 0.03 + e.b * 1.7, 1.7, e.b, strip);
        const data = (await x.startRendering()).getChannelData(0);
        const level = 10 * Math.log10(data.reduce((s, n) => s + n * n, 0) / data.length);
        return { hz: voice.p.cut(0), dB: +level.toFixed(2) };
      };
      const low = await render('Home'),
        high = await render('End'),
        base = await render('Enter');
      return { low, high, base, unchanged: live.code === code };
    });
    console.log('Rendu acid ·', levels);
    assert.ok(levels.unchanged && levels.base.hz === 750 && levels.high.dB > levels.low.dB + 1);
    await p.goto('https://tripu.test/?live=acidTek&set=128.peak.141421&vue=A&mod=acid');
    assert.ok(
      await p.evaluate(
        () =>
          !playing &&
          temporaryStudio &&
          !$('modRack').hidden &&
          $('mrVoice').value === 'acid' &&
          headRows(ta) === 12 &&
          document.body.classList.contains('playCode')
      )
    );
    await p.mouse.click(...(await line('bass')), { button: 'right' });
    await p.selectOption('#sqList', 'rubber');
    await click('sqApply');
    await click('stStart');
    await p.waitForFunction(() => playing && isDirecting() && live.origin?.instruments?.bass === 'rubber');
    await p.mouse.click(...(await line('bass')), { button: 'right' });
    await p.selectOption('#sqList', 'muted');
    await click('sqApply');
    await p.waitForFunction(() => playing && isDirecting() && live.origin?.instruments?.bass === 'muted');
    await p.keyboard.press('Shift+Escape');
    const pasted = await p.evaluate(() => {
      const original = ta.value;
      ta.focus();
      ta.setSelectionRange(0, original.length);
      const next = original + '\n// essai';
      const allowed = ta.dispatchEvent(
        new InputEvent('beforeinput', { inputType: 'insertFromPaste', bubbles: true, cancelable: true, data: next })
      );
      if (allowed) document.execCommand('insertText', false, next);
      const full = ta.value === next;
      if (!headRows(ta)) modSurface.toggleGlobals(0);
      const rows = headRows(ta);
      ta.setSelectionRange(ta.musicStart, ta.musicStart);
      const blocked = !ta.dispatchEvent(
        new InputEvent('beforeinput', { inputType: 'deleteContentBackward', bubbles: true, cancelable: true })
      );
      return { allowed, full, blocked, unchanged: ta.value === next, reopened: !!rows && !headRows(ta) };
    });
    assert.deepEqual(pasted, { allowed: true, full: true, blocked: true, unchanged: true, reopened: true });
    console.log('OK · remplacer tout et protéger le début de la première voix');
    assert.deepEqual(errors, []);
    console.log('OK · filtre et crossfader FLX4 non rattrapés, tranche, Échap et mobile');
  } finally {
    await browser.close();
  }
}
test().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
