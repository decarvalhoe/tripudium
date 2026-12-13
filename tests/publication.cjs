// node tests/publication.cjs [URL de la racine du site]
// Use an isolated context for both the public listening links and the persistent studio.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL, fileURLToPath } = require('node:url');
const { chromium } = require('playwright-core');

(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await chrome.newPage({ viewport: { width: 1366, height: 820 } });
    const base = new URL(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const book = new URL('recherche/index.html', base);
    const errors = [];
    p.setDefaultTimeout(15000);
    p.on('pageerror', err => errors.push(err.message));
    p.on('response', r => {
      if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(r.status() + ' ' + r.url());
    });
    await p.goto(base.href);
    const plan = await p.evaluate(() => {
      if (!canSave || playing || $('daDlg').open || artDirection.policy.brief !== 'source')
        throw Error('studio');
      scenes[0].name = 'SESSION TÉMOIN';
      saveNow();
      return showList;
    });
    await p.click('#setLink');
    await p.click('#daEdit');
    await p.selectOption('#daBrief', 'peak');
    await p.keyboard.press('Escape');
    assert.deepEqual(await p.evaluate(() => [showList, artDirection.policy.brief]), [plan, 'source']);
    await p.goto(book.href);
    const locals = await p.evaluate(() =>
      [...document.querySelectorAll('a[href],audio,img')].map(x => x.href || x.src)
    );
    for (const url of new Set(locals)) {
      const link = new URL(url);
      if (link.protocol === 'file:') assert.ok(fs.existsSync(fileURLToPath(link)), url);
      if (link.pathname === book.pathname && link.hash)
        assert.equal(await p.locator(link.hash).count(), 1, url);
    }
    const links = await p.locator('a.scene').evaluateAll(nodes => nodes.map(x => x.href));
    assert.equal(new Set(links).size, 11);
    assert.equal(await p.locator('figure.listen audio').count(), 13);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 844 });
      assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth), 'largeur carnet ' + width);
    }
    await p.setViewportSize({ width: 1366, height: 820 });
    for (let i = 0; i < 13; i++) {
      const group = p.locator('figure.listen').nth(i),
        last = group.locator('button').last();
      const t = Number(await last.getAttribute('data-t'));
      await last.click();
      await p.waitForFunction(
        ([i, t]) => {
          const list = Array.from(document.querySelectorAll('audio'));
          return list[i].currentTime > t && !list[i].paused && list.filter(a => !a.paused).length === 1;
        },
        [i, t]
      );
    }
    console.log('OK · carnet, 13 lecteurs, repères et 5 largeurs.');
    let file;
    for (const url of links) {
      await p.goto(url);
      assert.ok(
        await p.evaluate(() => !playing && !canSave && $('daDlg').open && daUI.report().scene === demoStyle)
      );
      if (new URL(url).searchParams.get('ecoute') === 'berlinArc') {
        await p.selectOption('#daBrief', 'deep');
        await p.selectOption('#daVideo', 'off');
        await p.fill('#daSeed', '32145');
        await p.locator('#daSeed').blur();
        file = await p.evaluate(() => daUI.report());
      }
    }
    assert.equal(file.graine, 32145);
    await p.goto(base.href);
    assert.deepEqual(await p.evaluate(() => [scenes[0].name, showList]), ['SESSION TÉMOIN', plan]);
    await p.click('#setLink');
    const upload = value =>
      p.setInputFiles('#setFile', {
        name: 'conduite.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(value))
      });
    await upload({ ...file, intention: 'unknown' });
    await p.waitForFunction(() => $('studioMsg').textContent.includes('invalide'));
    assert.deepEqual(await p.evaluate(() => showList), plan);
    await upload(file);
    await p.waitForFunction(() => artDirection.policy.brief === 'deep');
    await p.evaluate(() => saveNow());
    await p.reload();
    assert.deepEqual(
      await p.evaluate(() => [showList, artDirection.policy.brief, daImage.control.linked, canSave]),
      [file.plan, 'deep', false, true]
    );
    await p.click('#setLink');
    await p.click('#daEdit');
    const restored = await p.evaluate(() => daUI.report());
    assert.deepEqual(restored, file);
    await p.click('#daStart');
    await p.waitForFunction(() => playing && isDirecting() && Math.max(...peaks) > 0.005);
    await p.keyboard.press('m');
    await p.waitForFunction(() => !isDirecting() && playing);
    await p.click('#play');
    assert.deepEqual(errors, []);
    console.log(
      'OK · 11 scènes isolées, annulation, rejet, import et restitution de Berlin, départ, reprise manuelle.'
    );
  } finally {
    await chrome.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
