// Run with Node, Chrome and playwright-core. An unreadable session must never be lost.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function main() {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await chrome.newPage(),
      errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const stored = key => page.evaluate(k => localStorage.getItem(k), key),
      main = 'tripudium.stage.1',
      spare = main + '.secours';
    // canSave is cleared so that pagehide does not replace the fixture.
    const plant = raw =>
      page.evaluate(
        ([k, v]) => {
          canSave = false;
          localStorage.setItem(k, v);
        },
        [main, raw]
      );
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    assert.ok(await page.evaluate("$('rescueBox').hidden && canSave"));

    // A healthy session is restored without creating a copy.
    await page.evaluate(() => {
      scenes[0].name = 'MON SET';
      saveNow();
    });
    await page.reload();
    assert.equal(await page.evaluate('scenes[0].name'), 'MON SET');
    assert.equal(await stored(spare), null);

    // Out-of-range data: the exact text survives autosave and further reloads.
    const bad = await page.evaluate(() => JSON.stringify({ ...snapshot(), quant: 3 }));
    await plant(bad);
    await page.reload();
    await page.evaluate('saveNow()');
    await page.reload();
    await page.reload();
    assert.deepEqual(JSON.parse(await stored(spare)).map(v => v.raw), [bad]);
    await page.evaluate("$('session').showModal()");
    const next = page.waitForEvent('download');
    await page.click('#rescue');
    assert.equal(fs.readFileSync(await (await next).path(), 'utf8'), bad);

    // Truncated JSON, duplicates and the three-copy limit.
    for (const raw of ['{"a', '{"a', '{"b', '{"c']) {
      await plant(raw);
      await page.reload();
    }
    assert.deepEqual(JSON.parse(await stored(spare)).map(v => v.raw), ['{"a', '{"b', '{"c']);

    // If the copy cannot be written, the original stays in place.
    await plant('{"d');
    await page.addInitScript(key => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === key) throw new DOMException('full', 'QuotaExceededError');
        return set.call(this, k, v);
      };
    }, spare);
    await page.reload();
    assert.ok(await page.evaluate("!canSave && $('msg').textContent.includes('suspendue')"));
    await page.evaluate('saveNow()');
    await page.reload();
    assert.equal(await stored(main), '{"d');
    assert.deepEqual(errors, []);
    console.log('OK · session saine, copie de secours, export, limite et stockage plein.');
  } finally {
    await chrome.close();
  }
}
main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
