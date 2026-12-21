'use strict';
// node tests/reperes-live.cjs. A real loopback receiver confined to a temporary directory.
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { once } = require('node:events'),
  assert = require('node:assert/strict');
const { chromium } = require('playwright-core'),
  { inbox } = require('../src/atelier.cjs');
const origin = 'https://decarvalhoe.github.io',
  url = origin + '/tripudium/?live=goaTrance&set=128.story.393256';
(async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'Tripudium-avis-'));
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  const srv = inbox(root),
    host = '127.0.0.1';
  const start = async (n) => {
    srv.listen(n, host);
    await once(srv, 'listening');
  };
  const close = async () => {
    if (srv.listening) {
      srv.closeAllConnections();
      await new Promise((ok) => srv.close(ok));
    }
  };
  try {
    await start(0);
    const port = srv.address().port,
      base = 'http://' + host + ':' + port;
    const headers = { Origin: origin, 'Content-Type': 'application/json', 'X-Tripudium': 'avis-v1' };
    const post = (h, body = '{}') => fetch(base + '/avis', { method: 'POST', headers: h, body });
    assert.equal((await post({ ...headers, Origin: 'null' })).status, 403);
    assert.equal((await post({ ...headers, Origin: 'https://example.org' })).status, 403);
    assert.equal((await post({ Origin: origin })).status, 403);
    assert.equal((await post(headers, '{"path":"project.json"}')).status, 400);
    assert.equal((await fetch(base + '/avis', { headers })).status, 403);
    const file = path.join(root, 'avis-pages.json'),
      read = async () => JSON.parse(await fs.readFile(file, 'utf8')).notes;
    const html = (await fs.readFile(path.resolve(__dirname, '../index.html'), 'utf8')).replaceAll(
      '127.0.0.1:17859',
      host + ':' + port,
    );
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await context.newPage();
    p.setDefaultTimeout(14000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    let writes = 0;
    srv.on('request', (req) => {
      if (req.method === 'POST') writes++;
    });
    await p.context().route('**/*', (r) => {
      const u = r.request().url();
      if (u.startsWith(origin + '/tripudium/?')) return r.fulfill({ contentType: 'text/html', body: html });
      if (u === base + '/avis') return r.continue();
      return r.abort();
    });
    await p.context().grantPermissions(['local-network-access'], { origin });
    await p.goto(url);
    const button = (k) => p.locator('#fb' + k).click();
    const show = (col, row) =>
      p
        .locator('#lcNotes')
        .boundingBox()
        .then((box) => p.mouse.click(box.x + ((col - 0.5) * box.width) / 8, box.y + ((row - 0.5) * box.height) / 8));
    const mark = async (col, row, vote, span = 'cell') => {
      await show(col, row);
      if (span !== 'cell') await p.click('#liveTag [data-span=' + span + ']');
      await p.click('#liveTag [data-mark=' + vote + ']');
    };
    await p.waitForFunction(() => $('lcKeys').children.length === 8);
    await p.focus('#codeB');
    await p.waitForFunction(() => editorSide === 1);
    await p.waitForTimeout(320);
    await show(7, 2);
    assert.match(await p.textContent('#ltWhere'), /^B · .* · m. 7$/);
    await p.click('#ltLater');
    await show(7, 2);
    await p.click('#ltUndo');
    await p.focus('#code');
    await p.waitForFunction(() => editorSide === 0);
    await p.waitForTimeout(250);
    await mark(5, 6, 'note');
    assert.equal(await p.isVisible('#feedbackDesk'), false);
    await mark(5, 6, 'note'); // accidental double click
    await mark(8, 3, 'keep', 'line');
    await mark(6, 5, 'change', 'all');
    await button('Open');
    await button('Queue');
    assert.equal(await p.locator('#fbList button').count(), 3);
    assert.match(await p.textContent('#fbList'), /lead · m. 5/);
    assert.match(await p.textContent('#fbList'), /Ensemble · m. 6/);
    assert.match(await p.textContent('#fbList'), /hat · m. 1–8/);
    assert.equal(writes, 0);
    await p.check('#fbConnect');
    const sync = () => p.waitForFunction(() => $('fbWireState').dataset.ok === '1');
    await sync();
    assert.equal((await read()).length, 3);
    const second = await p.context().newPage();
    await second.goto(url + '&atelier=1');
    await second.waitForSelector('#fbMap[data-bars="128"]');
    await second.click('#fbQueue');
    assert.equal(await second.locator('#fbList button').count(), 3);
    await second.close();
    await p.bringToFront();
    const intro = p.locator('#fbList button').filter({ hasText: 'lead · m. 5' });
    await intro.click();
    await p.fill('#fbText', 'Réponse trop chargée');
    assert.equal(await p.evaluate(() => TripudiumLive.request({ op: 'feedback.read', deck: 'A' }).count), 0);
    await p.waitForTimeout(1400);
    const lead = (await read()).find((n) => n.voice === 'lead');
    assert.ok(
      lead.done &&
        lead.seed === 743375 &&
        lead.from === 5 &&
        lead.comment === 'Réponse trop chargée' &&
        lead.line.includes('lead') &&
        !lead.source,
    );
    await close();
    await p.fill('#fbText', 'Réponse plus aérée');
    await p.waitForFunction(() => $('fbWireState').dataset.ok === '0');
    await start(port);
    await sync();
    assert.equal((await read()).find((n) => n.voice === 'lead').comment, 'Réponse plus aérée');
    await p.keyboard.press('Escape');
    await p.click('#auto');
    await p.waitForFunction(() => playing && curBar >= 0 && live.origin && deckB.origin);
    await p.click('#duo0 .duoRail [data-voice=hat]');
    assert.ok(await p.evaluate(() => !$('duoFeedback') && !$('feedbackDesk').open && playing && isDirecting()));
    await button('Open');
    await button('Queue');
    const cuts = p.locator('#fbList button').filter({ hasText: 'Refus en live' });
    assert.equal(await cuts.count(), 1);
    await cuts.click();
    assert.match(await p.textContent('#fbTarget'), /^hat · m\./);
    await p.selectOption('#fbCause', 'density');
    await p.fill('#fbText', 'Laisser du vide');
    await p.locator('#fbText').blur();
    await p.keyboard.press('Escape');
    await p.click('#duoBook');
    assert.equal(await p.inputValue('#memNote'), 'Laisser du vide');
    assert.equal(await p.inputValue('#memWhy'), 'density');
    await p.click('#memClose');
    await p.click('#duo0 .duoRail [data-voice=clap]');
    await p.click('#duo0 .duoRail [data-voice=clap][data-off]');
    await p.waitForTimeout(1400);
    const notes = await read();
    assert.equal(notes.filter((n) => n.marker === 'cut').length, 1);
    assert.equal(notes.find((n) => n.marker === 'cut').reason, 'density');
    assert.ok(notes.find((n) => n.marker === 'cut').setBar >= 1);
    await p.waitForFunction(() => curBar % 8 >= 6);
    await show(4, 1);
    const where = await p.textContent('#ltWhere');
    await p.waitForFunction(() => curBar >= 8 && curBar % 8 < 4);
    assert.equal(await p.textContent('#ltWhere'), where);
    await p.click('#ltLater');
    await button('Open');
    await button('Queue');
    assert.ok((await p.textContent('#fbList')).includes(where.slice(4)));
    await p.uncheck('#fbConnect');
    const before = writes;
    await p.locator('#fbList button').first().click();
    await p.fill('#fbText', 'Gardé sur ce navigateur');
    await p.waitForTimeout(1450);
    assert.equal(writes, before);
    assert.deepEqual(errors, []);
    console.log(
      'OK · repères, mémoire des refus, annulation, passage de phrase, copie locale facultative, coupure, reprise et pause.',
    );
  } finally {
    await browser.close();
    await close();
    await fs.rm(root, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
