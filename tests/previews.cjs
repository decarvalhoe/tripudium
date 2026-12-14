// All saved short plans must still match the public listening links.
// Exercise the phone-sized top button separately from the normal two-deck transport.
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url'),
  path = require('node:path'),
  fs = require('node:fs');
(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const dir = path.join(__dirname, '..', 'sets');
    const base = process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
    const page = await chrome.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(11500);
    await page.goto(base);
    await page.click('#setLink');
    assert.equal(await page.textContent('#deskPlay'), 'Jouer A/B');
    const ids = await page.evaluate(() => Object.keys(studies));
    const plans = [dir, path.join(dir, 'niches')]
      .flatMap(d => fs.readdirSync(d).map(f => path.join(d, f)))
      .filter(f => f.endsWith('.json'))
      .map(f => JSON.parse(fs.readFileSync(f, 'utf8')))
      .filter(p => ids.includes(p.tracks[0].style));
    assert.deepEqual(plans.map(p => p.tracks[0].style).sort(), ids.sort());
    const state = await page.evaluate(() => {
      saveNow();
      return localStorage.getItem(SESSION_KEY);
    });
    for (const [i, plan] of plans.entries()) {
      const id = plan.tracks[0].style;
      const width = [320, 390, 1024, 1366][i % 4];
      await page.setViewportSize({ width, height: 720 });
      const url = new URL(base);
      url.searchParams.set('ecoute', id);
      await page.goto(url.href);
      const data = await page.evaluate(() => {
        const label = el => el.textContent;
        if (playing || canSave || !$('studioDlg').open || pageStudio !== 'set') throw Error('demo guard');
        if (label($('deskBpm')) !== showList.bpm + ' BPM') throw Error('wrong starting tempo');
        if (label($('deskPlay')) !== 'Jouer le set') throw Error('transport label');
        const rect = $('deskPlay').getBoundingClientRect();
        if (rect.left < 0 || rect.top < 0 || rect.bottom > innerHeight || rect.right > innerWidth)
          throw Error('offscreen');
        if ($('studioDlg').scrollWidth > $('studioDlg').clientWidth + 2) throw Error('horizontal scroll');
        if (
          !label($('setNow')).includes(titleOf(showList.tracks[0])) ||
          !label($('setAfter')).includes(titleOf(showList.tracks[1]))
        )
          throw Error('deck names');
        return showList;
      });
      assert.deepEqual(data, plan);
      await page.click('#deskPlay');
      await page.waitForFunction('playing&&isDirecting()&&mark&&Math.max(...peaks)>.001');
      assert.ok(
        await page.evaluate(() => live.P.bpm === showList.bpm && !$('studioDlg').open && live.origin.index === 0)
      );
      await page.keyboard.press('Escape');
      await page.waitForFunction('!playing');
      assert.equal(await page.evaluate(() => localStorage.getItem(SESSION_KEY)), state);
      console.log(id, plan.bpm, width);
    }
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(base);
    await page.click('#setLink');
    await page.click('#deskPlay');
    await page.waitForFunction('playing&&!showRun');
    await page.click('#deskPlay');
    await page.waitForFunction('!playing');
    // Two recipes can have the same label in a historical plan. Never rewrite these.
    const saved = structuredClone(plans[0]);
    saved.tracks[2].seed = saved.tracks[0].seed + 12;
    await page.setInputFiles('#setFile', {
      name: 'legacy.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(saved))
    });
    await page.waitForFunction(v => showList.tracks[0].seed === v, saved.tracks[0].seed);
    assert.deepEqual(await page.evaluate(() => showList), saved);
    assert.deepEqual(errors, []);
    console.log('OK · stored plans, demo transport, manual mode and legacy title collision');
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
