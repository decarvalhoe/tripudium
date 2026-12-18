// node tests/hybride.cjs [URL] · Chrome, no external audio, about one minute.
'use strict';
const assert = require('node:assert/strict'),
  { chromium } = require('playwright-core'),
  path = require('node:path');
const { pathToFileURL } = require('node:url');

function record(hz) {
  const rate = 16000,
    frames = rate * 140,
    buf = Buffer.alloc(44 + 2 * frames);
  buf.write('RIFF');
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(frames * 2, 40);
  for (let i = 0; i < frames; i++) {
    const beat = (i % 8000) / 8000;
    buf.writeInt16LE(
      Math.round(14800 * Math.sin((i * Math.PI * hz) / 8000) * (0.32 + 0.68 * (1 - beat) ** 4)),
      44 + i * 2
    );
  }
  return { mimeType: 'audio/wav', name: 'EssaiPrivé - Pulsation ' + hz + '.wav', buffer: buf };
}
(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 810 } });
    const errors = [],
      requests = [];
    p.on('pageerror', (err) => errors.push(err.message));
    p.setDefaultTimeout(12500);
    await p.goto(process.argv[2] || pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    p.on('request', (req) => {
      if (/^https?:/.test(req.url()) && !req.url().endsWith('favicon.ico')) requests.push(req.url());
    });
    const click = (id) => p.click('#' + id),
      wait = (fn, timeout = 12000) => p.waitForFunction(fn, null, { timeout });
    await click('crOpen');
    const track = record(220);
    await p.setInputFiles('#crFileInput', [track, { ...track, name: 'EssaiPrivé - Copie.wav' }, record(330)]);
    await wait(() => crates.selection('all').length === 3);
    await click('crHybrid');
    await click('hyScan');
    await wait(() => $('hyStats').textContent === '3 / 3 analysés' && !$('hyPrepare').disabled);
    assert(
      await p.evaluate(() =>
        crates.selection('all').every((r) => Math.abs(r.bpm - 120) < 0.2 && r.profile.wave.length === 160)
      )
    );
    const exported = p.waitForEvent('download');
    await click('hyExport');
    const file = await (await exported).path();
    const json = require('node:fs').readFileSync(file, 'utf8');
    assert(!json.includes('EssaiPrivé'));
    assert.equal(JSON.parse(json).type, 'tripudium-profiles');
    await p.setInputFiles('#hyFile', {
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"type":"tripudium-profiles","version":1,"rows":[{}]}')
    });
    await wait(() => $('hyNote').hasAttribute('data-error'));
    await p.setInputFiles('#hyFile', file);
    await wait(() => /empreintes/.test($('hyNote').textContent));
    await click('hyPrepare');
    await wait(() => $('hyList').querySelectorAll('.hyMusic').length === 2);
    await p.fill('#hyTempo', '170');
    await click('hyPrepare');
    await wait(() => /compatible/.test($('hyNote').textContent));
    await p.fill('#hyTempo', '120');
    // A niche chosen by the performer writes the creations, the records keep their own direction.
    for (const niche of ['goaTrance', 'acidTek']) {
      await p.selectOption('#hyStyle', niche);
      await click('hyPrepare');
      await wait(() => $('hyList').querySelectorAll('.hyMusic').length === 2);
      const made = await p.$$eval('#hyList .hyRow:not(.hyMusic)', rows => rows.map(r => r.textContent));
      const label = await p.evaluate(id => styles[id].label, niche);
      assert(made.length >= 2 && made.every(t => t.includes(label) || t.includes('Pont percussif')), label + ' / ' + made.join(' / '));
    }
    await p.selectOption('#hyStyle', 'auto');
    await p.selectOption('#hyLength', '0');
    await click('hyPrepare');
    await wait(() => $('hyList').children.length === 3);
    for (const width of [1366, 850, 390, 320]) {
      await p.setViewportSize({ width, height: 830 });
      assert(
        await p.evaluate(() => ['hyList', 'hyDlg'].every((id) => $(id).scrollWidth <= $(id).clientWidth + 1))
      );
    }
    await p.setViewportSize({ width: 1366, height: 810 });
    assert.equal(await p.inputValue('#hyKey'), '0');
    await click('hyGo');
    await wait(() => playing && !!showRun?.entries[1]?.buffer);
    assert(
      await p.evaluate(() => isDirecting() && endMeasure(showRun) === 32 && showRun.entries[1].start === 8)
    );
    await wait(() => crates.muted(1) && cross > 0.73 && Math.max(...peaks) > 0.01, 35000);
    assert(
      await p.evaluate(() => {
        const track = showRun.entries[1];
        if (
          crates.fileEntry(1) !== track ||
          track.disc.pitch !== 0 || !discStretch.active(R.x,1) ||
          track.buffer ||
          track.failed ||
          !$('crDeckB').hasAttribute('data-live')
        )
          return false;
        const all = JSON.stringify(snapshot()) + composerRequest();
        if (all.includes('EssaiPrivé') || all.includes(track.disc.rec.audioId)) return false;
        flxMessage(0x91, 88, 127);
        return !isDirecting() && playing && crates.muted(1);
      })
    );
    // The silent score under a record stays out of the picture, even when the text is forced.
    assert(
      await p.evaluate(() => {
        codeLook.style = 'neon';
        const during = codeState(performance.now()).code[0];
        codeLook.style = 'auto';
        return during === 0;
      })
    );
    const held = await p.evaluate(() => cross);
    await p.waitForTimeout(380);
    assert.equal(await p.evaluate(() => cross), held);
    await p.evaluate(() => flxMessage(0x91, 96, 127));
    assert(await p.evaluate(() => isDirecting() && crates.muted(1) && showRun.join.side === 1));
    await wait(() => cross < 0.05 && !crates.muted(1) && Math.max(...peaks) > 0.01, 35000);
    await wait(() => !playing && !showRun, 22000);
    assert(await p.evaluate(() => !crates.inUse() && !crates.has(1)));
    // A late or missing file must never suppress the generated safety phrase.
    assert(
      await p.evaluate(() => {
        const list = buildSet('club', 3, 120, 64, 3, 'wave'),
          entries = setTimeline(list, 0, 0);
        const run = { list, entries, hybrid: true, repeat: false };
        entries[1].disc = { rec: crates.selection('all')[0] };
        hybrid.atBar(run, entries[1].start, 0);
        return entries[1].failed && !crates.muted(1) && planSetBar(run, entries[1].start)[1].P.v.length > 0;
      })
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log(
      'OK · analyse, index, dédoublonnage, tempo, A → disque B → A, FLX4 simulée, fin et secours sans réseau.'
    );
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
