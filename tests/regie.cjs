// node tests/regie.cjs index.html [répertoire facultatif pour les captures]
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict'),
  udp = require('node:dgram'),
  path = require('node:path');
const { start } = require('../src/regie.cjs');
(async () => {
  const packets = [],
    errors = [],
    sink = udp.createSocket('udp4');
  let chrome, gate;
  await new Promise(ok => sink.bind(0, '127.0.0.1', ok));
  sink.on('message', buf => {
    const d = {};
    assert.equal(buf.subarray(0, 7).toString(), '#bundle');
    assert.equal(buf.readBigUInt64BE(8), 1n);
    for (let i = 16; i < buf.length;) {
      const end = i + 4 + buf.readUInt32BE(i);
      assert.equal(buf.subarray(end - 8, end - 6).toString(), ',f');
      d[buf.subarray(i + 4, buf.indexOf(0, i + 4)).toString()] = buf.readFloatBE(end - 4);
      i = end;
    }
    packets.push(d);
  });
  try {
    gate = await start(process.argv[2] || 'index.html', sink.address().port);
    chrome = await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--mute-audio', '--enable-unsafe-swiftshader']
    });
    const p = await chrome.newPage({ viewport: { width: 1366, height: 820 }, acceptDownloads: true }),
      out = await chrome.newPage({ viewport: { width: 800, height: 450 } });
    const capture = async (q, f) => {
      if (process.argv[3]) await q.screenshot({ path: path.join(process.argv[3], f + '.png') });
    };
    for (const page of [p, out]) {
      page.setDefaultTimeout(7000);
      page.on('pageerror', e => {
        console.warn(e.message);
        errors.push(e.message);
      });
      page.on('response', r => {
        if (r.status() >= 400 && r.url().endsWith('frame')) console.log('Trame refusée', r.status());
      });
    }
    await out.goto(gate.scene, { waitUntil: 'domcontentloaded' });
    await p.goto(gate.url);
    const frame = new URL('frame', gate.url);
    for (const [code, origin, body] of [
      [403, 'https://example.org', '{}'],
      [400, frame.origin, '{}'],
      [413, frame.origin, ' '.repeat(3100)]
    ]) {
      assert.equal(
        (await fetch(frame, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body }))
          .status,
        code
      );
    }
    assert.equal(
      await p.evaluate(
        () => !canSave && !playing && $('daDlg').open && $('daChoices').childElementCount === 11
      ),
      true
    );
    await capture(p, 'direction');
    const click = sel => p.click('#' + sel);
    await click('daChoices button:nth-child(4)');
    await p.selectOption('#daBrief', 'peak');
    await p.selectOption('#daLength', '8');
    assert.ok(
      await p.evaluate(() => $('daTracks').childElementCount === 8 && daUI.report().scene === 'berlinArc')
    );
    await p.selectOption('#daLength', '3');
    await click('daChoices button:first-child');
    await p.selectOption('#daBrief', 'story');
    assert.equal(await p.evaluate(() => daUI.report().timeline.length), 48);
    await click('daHear');
    await p.waitForFunction('daUI.playing()', null, { timeout: 30000 });
    for (const sel of ['daA', 'daB']) {
      await click(sel);
      assert.equal(await p.getAttribute('#' + sel, 'aria-pressed'), 'true');
    }
    await click('daTracks button:nth-child(2)');
    assert.ok(await p.evaluate(() => !daUI.playing()));
    await click('daTracks button:first-child');
    const [dl] = await Promise.all([p.waitForEvent('download'), click('daSave')]);
    assert.equal(JSON.parse(require('node:fs').readFileSync(await dl.path())).timeline.length, 48);
    assert.equal(packets.length, 0);
    await p.check('#daRelay');
    await click('daStart');
    try {
      await p.waitForFunction('playing&&isDirecting()&&mark&&Math.max(...peaks)>.005');
    } catch (e) {
      console.error(await p.evaluate(() => [playing, isDirecting(), $('daDlg').open, $('daMsg').textContent]));
      throw e;
    }
    const illuminated = 'getComputedStyle(document.querySelector("canvas")).visibility==="visible"';
    await out.waitForFunction(illuminated);
    await capture(out, 'scene');
    // Notes cross the relay as objects and are drawn there.
    await p.evaluate(() => setVisual('objets', 'lime', false));
    await out.waitForFunction('outputState()?.mode===13&&outputState().objs.some((v,i)=>i%4===3&&v<1)');
    await out.waitForFunction(illuminated);
    await capture(out, 'scene-objets');
    // The first video frame and the first OSC bundle travel independently.
    const receivedLiveFrame = () =>
      packets.some(
        t =>
          t['/tripudium/running'] === 1 &&
          t['/tripudium/bpm'] === 124 &&
          t['/tripudium/auto'] === 1 &&
          t['/tripudium/style'] === 1
      );
    const deadline = Date.now() + 2000;
    while (!receivedLiveFrame() && Date.now() < deadline) await new Promise(done => setTimeout(done, 25));
    assert.ok(receivedLiveFrame());
    await click('liveState');
    await capture(p, 'regie');
    await click('daHand');
    await p.waitForFunction('!isDirecting()&&playing');
    await click('daHand');
    await p.waitForFunction('isDirecting()&&playing');
    await p.keyboard.press('m');
    await p.waitForFunction('!isDirecting()&&playing');
    await p.keyboard.press('Shift+M');
    await p.waitForFunction('isDirecting()&&playing');
    await click('daStart');
    await p.keyboard.press('m');
    await p.waitForFunction('!isDirecting()&&playing');
    await p.keyboard.press('Shift+M');
    await p.waitForFunction('isDirecting()&&playing');
    assert.equal(
      await p.evaluate(() => {
        const hold = locked;
        locked = true;
        const check = daImage.packet().auto === 0;
        locked = hold;
        setVisual('orbite', 'ambre', true);
        const manual = daImage.control.manual && daImage.packet().auto === 0;
        daImage.setLink(true);
        blackout = true;
        return check && manual && daImage.packet().black === 1;
      }),
      true
    );
    await out.waitForFunction('!(' + illuminated + ')');
    await p.evaluate(() => {
      blackout = false;
    });
    await out.waitForFunction(illuminated);
    await click('liveState');
    await p.uncheck('#daRelay');
    await out.waitForFunction('!(' + illuminated + ')');
    await p.waitForTimeout(180);
    assert.equal(packets.at(-1)['/tripudium/black'], 1);
    assert.equal(packets.at(-1)['/tripudium/running'], 0);
    await click('daStart');
    await click('play');
    assert.equal(
      await p.evaluate(() => {
        saveNow();
        return localStorage.getItem(SESSION_KEY);
      }),
      null
    );
    await p.evaluate(() => daUI.open());
    await click('daSet');
    assert.equal(await p.evaluate(() => $('studioDlg').open && showList.length === 128), true);
    assert.deepEqual(errors, []);
    console.log(
      'OK · A/B, 11 profils, export, live, reprise manuelle, retour agent, contrôle VJ, noir et déconnexion, préparation. OSC ' +
        packets.length +
        ' paquets · ' +
        Object.keys(packets[0]).length +
        ' valeurs.'
    );
  } finally {
    if (chrome) await chrome.close();
    if (gate) gate.close();
    sink.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
