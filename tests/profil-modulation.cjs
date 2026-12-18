// Exercise import/export without using any physical MIDI device.
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1360, height: 800 }, acceptDownloads: true });
    p.setDefaultTimeout(12000);
    const html = await fs.readFile(path.join(__dirname, '../index.html'));
    await p.route('**/*', r =>
      r.request().resourceType() === 'document' ? r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' }) : r.abort()
    );
    const errors = [];
    p.on('pageerror', e => {
      errors.push(e.message);
      console.error(e.stack.slice(0, 250));
    });
    await p.addInitScript(() => {
      const ports = ['portSource', 'portTest'].map(id => ({ name: 'Virtual Twin', manufacturer: 'UnknownMaker', id }));
      const access = { inputs: new Map(ports.map(p => [p.id, p])) };
      Object.defineProperty(navigator, 'requestMIDIAccess', { value: async () => access });
      window.plug = b => {
        if (b) access.inputs.set(ports[1].id, ports[1]);
        else access.inputs.delete(ports[1].id);
        access.onstatechange();
      };
      window.ctrl = (i, n, v, op = 176) => ports[i].onmidimessage({ target: ports[i], data: [op, n, v] });
    });
    await p.goto('https://tripu.test/?live=acidTek&set=128.peak.141425&vue=A&mod=acid');
    await p.waitForSelector('#mrMidi');
    const click = id => p.click('#' + id);
    const value = () =>
      p.evaluate(() =>
        modSurface
          .play(
            live,
            0,
            live.P.v.find(v => v.name === 'acid')
          )
          .p.cut(0)
      );
    const port = id => p.selectOption('#profilePort', id);
    const open = async () => {
      await p.selectOption('#mrPad', 'profiles');
      await p.waitForSelector('#midiDlg[open] #profilePort');
    };
    const importFile = data =>
      p.setInputFiles('#profileFile', {
        name: 'profil.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(data))
      });
    await p.locator('#mrDials [data-key=cut] .knobFace').first().focus();
    await click('mrMidi');
    await p.evaluate(() => ctrl(0, 34, 45));
    await p.selectOption('#mrPad', 'voice');
    await p.evaluate(() => ctrl(0, 44, 120, 144));
    await open();
    assert.ok(await p.isDisabled('#profileOut'));
    await click('profileFind');
    await p.evaluate(() => ctrl(0, 44, 100, 144));
    assert.equal(await p.inputValue('#profilePort'), 'portSource');
    const [d] = await Promise.all([p.waitForEvent('download'), click('profileOut')]);
    const data = JSON.parse(await fs.readFile(await d.path(), 'utf8'));
    assert.equal(data.controls.length, 2);
    assert.ok(!/Virtual Twin|portTest|portSource|UnknownMaker/.test(JSON.stringify(data)));
    await port('portTest');
    const bad = structuredClone(data);
    bad.controls[0].parameter = 'constructor';
    await importFile(bad);
    await p.waitForFunction(() => $('profileNote').textContent.includes('invalide'));
    assert.ok(await p.isHidden('#profileApply'));
    assert.ok(await p.isDisabled('#profileOut'));
    await importFile(data);
    await p.waitForSelector('#profileApply');
    await p.evaluate(() => plug(false));
    assert.ok(await p.isHidden('#profileApply'));
    await p.evaluate(() => plug(true));
    await port('portTest');
    assert.ok(await p.isDisabled('#profileOut'));
    await importFile(data);
    await p.waitForSelector('#profileApply');
    await p.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await p.evaluate(
        () =>
          $('midiDlg').scrollWidth <= $('midiDlg').clientWidth + 1 && $('midiDlg').getBoundingClientRect().right <= innerWidth
      )
    );
    await click('profileApply');
    assert.ok(await p.isEnabled('#profileOut'));
    await p.keyboard.press('Escape');
    await p.setViewportSize({ width: 1360, height: 800 });
    await p.selectOption('#mrVoice', 'bass');
    const old = await value();
    await p.evaluate(() => {
      ctrl(1, 34, 127);
      ctrl(1, 44, 127, 144);
      ctrl(1, 34, 0);
    });
    assert.equal(await value(), old);
    assert.equal(await p.inputValue('#mrVoice'), 'acid');
    await p.evaluate(() => {
      ctrl(1, 34, 127);
      ctrl(1, 34, 75);
    });
    assert.notEqual(await value(), old);
    await p.evaluate(() => {
      ctrl(0, 34, 0);
      ctrl(0, 34, 127);
      ctrl(0, 34, 5);
    });
    const last = await value();
    assert.ok(last < old);
    await p.evaluate(() => ctrl(1, 34, 110));
    assert.equal(await value(), last);
    assert.deepEqual(errors, []);
    console.log('OK · profil sans identifiants, validation, annulation au débranchement, deuxième entrée, pad et rattrapage');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
