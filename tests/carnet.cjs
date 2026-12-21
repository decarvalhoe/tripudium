'use strict';
// node tests/carnet.cjs. No application server, model, audio device or user profile required.
const assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs');
const { pathToFileURL } = require('node:url'),
  { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  const errors = [];
  try {
    const target =
      pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href +
      '?live=goaTrance&set=128.story.393256&atelier=1';
    const visit = async () => {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.context().setOffline(true);
      page.on('pageerror', (e) => errors.push(e.message));
      page.setDefaultTimeout(9000);
      await page.goto(target);
      await page.waitForSelector('#fbMap[data-bars="128"]');
      return page;
    };
    const p = await visit();
    const button = (k) => p.locator('#fb' + k).click(),
      ev = (fn) => p.evaluate(fn);
    const api = (r) => p.evaluate((r) => TripudiumLive.request(r), r);
    const read = () => api({ op: 'feedback.read', deck: 'A' });
    const value = (k) => p.locator('#fb' + k).textContent();
    const download = async (k) => {
      const pending = p.waitForEvent('download');
      await button(k);
      return fs.readFileSync(await (await pending).path());
    };
    const point = async (v, t) => {
      const { x, y, width, height } = await p.locator('canvas[data-voice="' + v + '"]').boundingBox();
      return [x + (width * (t - 0.5)) / 128, y + height * 0.5];
    };
    const drag = async (v, a, b = a) => {
      await p.mouse.move(...(await point(v, a)));
      await p.mouse.down();
      await p.mouse.move(...(await point(v, b)), { steps: 3 });
      await p.mouse.up();
    };
    assert.equal(await ev(() => playing), false);
    assert.equal(await p.locator('#fbMap canvas').count(), 9);
    assert.match(await value('Meta'), /743375/);
    const actions = await ev(() => {
      const actions = ['db:-3', 'thin', 'rest', 'grid:x,~,~,~,~,~,o,~,~,~,~,~,~,~,~,~'];
      return actions.map((action) => {
        const p = compile(arranged('kick "x x x x" retouch "3:' + action + '"'));
        return [1, 2, 3].map((bar) => cyc(p.v[0], p, bar).map((e) => [e.b, e.velocity ?? 1]));
      });
    });
    assert.deepEqual(
      actions.map((a) => a.map((b) => b.length)),
      [
        [4, 4, 4],
        [4, 2, 4],
        [4, 0, 4],
        [4, 2, 4],
      ],
    );
    assert.ok(Math.abs(actions[0][1][0][1] - 10 ** (-3 / 20)) < 0.0001);
    assert.equal(actions[3][1][1][0], 6 / 16);
    await p.locator('#fbSections button').nth(3).click();
    assert.equal(await value('Target'), 'Ensemble · m. 49–64');
    await button('B');
    assert.match(await value('Meta'), /794238/);
    await button('A');
    await p.waitForSelector('#fbMap[data-bars="128"]');
    await drag('hat', 39, 46);
    await button('Change');
    await p.fill('#fbText', 'Laisse respirer la réponse');
    assert.equal(await value('Target'), 'hat · m. 39–46');
    assert.equal((await read()).count, 0);
    await button('Save');
    await p.waitForFunction(() => $('fbSave').textContent === 'Dupliquer');
    await button('Share');
    const row = (await read()).notes[0];
    assert.deepEqual(
      [row.voice, row.from, row.to, row.seed, row.movement, row.comment],
      ['hat', 39, 46, 743375, 3, 'Laisse respirer la réponse'],
    );
    assert.ok(row.events.length && !row.source);
    assert.deepEqual(
      row.events[0].bars.map((b) => b[0]),
      [39, 40, 41, 42, 43, 44, 45, 46],
    );
    assert.equal((await api({ op: 'feedback.read', deck: 'B' })).count, 0);
    const request = {
      op: 'feedback.propose',
      deck: 'A',
      id: row.id,
      revision: row.revision,
      seedKey: row.seedKey,
      fix: { action: 'rest' },
    };
    assert.equal((await api(request)).ok, false);
    await ev(() => {
      const e = $('writeMode0');
      e.value = 'suggest';
      e.onchange();
    });
    assert.equal((await api({ ...request, seedKey: 'other' })).ok, false);
    assert.equal((await api({ ...request, fix: { action: 'grid', pattern: 'x y' } })).ok, false);
    assert.equal((await api(request)).status, 'preview');
    assert.equal((await api(request)).ok, false);
    assert.equal(await ev(() => $('fbApply').disabled), true);
    const title = async () =>
      ev(() => {
        const r = liveLab.openingEntry(0).recipe;
        const bars = (r, i) => {
          const p = compile(phraseCode(r, i)),
            v = p.v.find((v) => v.name === 'hat');
          return v.retouched?.map((x) => x?.action || null) || [];
        };
        return [bars(r, 4), bars(r, 5), bars({ ...r, seed: r.seed + 1 }, 4), bars(r, 6)];
      });
    assert.deepEqual(await title(), [[], [], [], []]);
    await button('Version');
    await button('Loop');
    await button('Solo');
    await button('Listen');
    await p.waitForFunction(() => $('fbNow').textContent.includes('Marquer m.'));
    await button('Listen');
    await button('Apply');
    const after = await title();
    assert.deepEqual(after[0].slice(6), ['rest', 'rest']);
    assert.deepEqual(after[1], Array(6).fill('rest'));
    assert.deepEqual(after.slice(2), [[], []]);
    await p.waitForTimeout(250);
    await p.reload();
    await p.waitForSelector('#fbMap[data-bars="128"]');
    assert.deepEqual(await title(), after);
    await button('History');
    await p.locator('#fbList button').first().click();
    assert.equal(await value('Target'), 'hat · m. 39–46');
    await button('Revert');
    assert.deepEqual(await title(), [[], [], [], []]);
    await button('Detail');
    await p.locator('[data-row=kick][data-bar="35"]').click();
    await button('Keep');
    await button('New');
    await button('Change');
    await p.selectOption('#fbAction', 'thin');
    assert.ok(await ev(() => $('fbTry').disabled));
    await button('Delete');
    await button('Undo');
    assert.ok(await ev(() => $('fbTry').disabled));
    await button('Delete');
    await button('Overview');
    await p.waitForSelector('#fbMap[data-bars="128"]');
    await drag('bass', 50);
    await button('Edit');
    const original = await p.inputValue('#fbCode');
    await p.fill('#fbCode', 'not a valid song');
    await button('Commit');
    await p.waitForSelector('#fbEditStatus.fbError');
    await p.fill('#fbCode', original.trim() + '\n// édition test du bassiste');
    await button('Commit');
    await p.waitForSelector('#fbCode', { state: 'hidden' });
    await button('Project');
    assert.equal((await download('Midi')).subarray(0, 4).toString(), 'MThd');
    const buffer = await download('Download'),
      song = JSON.parse(buffer);
    assert.equal(song.pages.length, 16);
    assert.equal(song.notes.length, 2);
    assert.ok(song.pages[6].code.includes('édition test du bassiste'));
    assert.ok(!song.pages[7].code.includes('édition test du bassiste'));
    const q = await visit();
    const send = async (data) =>
      q
        .locator('#fbFile')
        .setInputFiles({ name: 'avis.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
    await send(song);
    await q.waitForFunction(() => $('fbStatus').textContent.includes('Morceau ouvert'));
    assert.equal(await q.evaluate(() => TripudiumLive.request({ op: 'feedback.read', deck: 'A' }).count), 0);
    assert.equal(await q.locator('#fbCount').textContent(), '2');
    await send({ ...song, pages: song.pages.slice(1) });
    await q.waitForSelector('#fbStatus.fbError');
    assert.equal(await q.locator('#fbCount').textContent(), '2');
    await q.close();
    await button('Project');
    await button('Edit');
    await button('Restore');
    await p.waitForFunction(() => $('fbStatus').textContent.includes('rétablie'));
    await button('Edit');
    assert.equal(await p.inputValue('#fbCode'), original);
    await button('Cancel');
    await button('Continue');
    await button('Listen');
    await p.waitForFunction(() => $('fbNow').textContent.includes('m. 51'));
    await p.keyboard.press('F9');
    assert.equal(await value('Target'), 'bass · m. 51');
    assert.match(await value('Listen'), /Arrêter/);
    await button('Listen');
    await p.keyboard.press('Escape');
    await p.click('#auto');
    await p.waitForFunction(() => playing && live.origin && curBar >= 1);
    await p.keyboard.press('Shift+F9');
    assert.ok(await ev(() => playing && $('fbSource').textContent.startsWith('Joué')));
    const targetBar = await value('Target');
    await p.fill('#fbText', 'En live');
    await p.waitForTimeout(1900);
    assert.equal(await value('Target'), targetBar);
    assert.equal(await p.inputValue('#fbText'), 'En live');
    assert.ok(await ev(() => playing));
    assert.deepEqual(errors, []);
    console.log(
      'OK · carte 128, deux platines, sélection inter-phrases, agent, correction locale, persistance, historique, partition, MIDI, import hors ligne, F9 et mix.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
