// node tests/banques.cjs [site URL] · isolated Chrome, generated audio only.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');

function tone(hz, name, sec = 14) {
  const n = 16000 * sec,
    buf = Buffer.alloc(44 + 2 * n);
  buf.write('RIFF');
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(16000, 24);
  buf.writeUInt32LE(32000, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++)
    buf.writeInt16LE(
      Math.round(
        15100 * Math.sin((i * Math.PI * hz) / 8000) * (0.11 + 0.89 * Math.exp((-10 * (i % 8000)) / 8000))
      ),
      44 + i * 2
    );
  return { mimeType: 'audio/wav', name: name + '.wav', buffer: buf };
}
(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await b.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [],
      requests = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.setDefaultTimeout(9000);
    const ev = (fn, arg) => page.evaluate(fn, arg),
      click = (sel) => page.locator(sel).first().click(),
      wait = (fn) => page.waitForFunction(fn);
    const a = (sel) => '#crDeckA [data-cr="' + sel + '"]',
      bb = (sel) => '#crDeckB [data-cr="' + sel + '"]';
    const url = new URL(process.argv[2] || 'http://localhost/tripudium/');
    // A secure local origin is required for origin-private test files.
    if (!process.argv[2])
      await page.route('http://localhost/tripudium/**', (r) =>
        r.fulfill({
          path: path.resolve(__dirname, '..', 'index.html'),
          contentType: 'text/html; charset=utf-8'
        })
      );
    url.searchParams.set('banques', '1');
    await page.goto(url.href);
    await page.waitForSelector('#crates[open]');
    page.on('request', (req) => {
      if (/^https?:/.test(req.url()) && req.url() !== url.href && !req.url().endsWith('/favicon.ico'))
        requests.push(req.url());
    });
    const files = [
      tone(220, 'Projetprivé - Été'),
      tone(405, 'Projetprivé - Nuit'),
      { name: 'xx.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('invalid') }
    ];
    await page.setInputFiles('#crFileInput', files);
    await wait(() => $('crItems').querySelectorAll('.crRow').length === 3);
    assert.ok(await ev(() => !JSON.stringify(snapshot()).includes('Projetprivé')));
    await page.fill('#crSearch', 'ete');
    assert.equal(await page.locator('.crRow .crA').count(), 1);
    await click('.crMark');
    await click('#crFavFilter');
    await page.fill('#crSearch', '');
    assert.equal(await page.locator('.crRow .crA').count(), 1);
    await click('.crA');
    await wait(() => crates.has(0));
    await click(a('draw'));
    await wait(() => $('crNotice').textContent.includes('estimé'));
    assert.ok(Math.abs(Number(await page.inputValue(a('bpm'))) - 120) < 0.5);
    await click('#crFavFilter');
    await page.fill('#crSearch', 'nuit');
    await click('.crB');
    await wait(() => crates.has(1));
    await page.fill('#crSearch', 'xx');
    await click('.crA');
    await wait(() => $('crNotice').textContent.includes('Impossible'));
    assert.equal(await page.textContent('#crDeckA strong'), 'Été');
    await page.fill('#crSearch', '');
    for (const w of [1440, 1280, 850, 768, 390, 320]) {
      await page.setViewportSize({ width: w, height: 820 });
      assert.ok(
        await ev(() => {
          const box = $('crContent');
          return (
            box.scrollWidth <= box.clientWidth + 1 &&
            document.body.scrollWidth <= innerWidth + 1 &&
            [...document.querySelectorAll('#crates button,#crates input')].every(
              (el) => el.getBoundingClientRect().right <= $('crates').getBoundingClientRect().right + 1
            )
          );
        }),
        'layout ' + w
      );
    }
    await page.setViewportSize({ width: 1366, height: 820 });
    await click(a('play'));
    await wait(() => playing && Math.max(...peaks) > 0.008);
    assert.deepEqual(await ev(() => [R.program.gain.value, R.other.program.gain.value, consoleMix[0].on]), [
      0,
      0,
      true
    ]);
    await click('.crA');
    await wait(() => $('crNotice').textContent.includes('occupée'));
    await click(a('mark'));
    await ev(() => flxMessage(0x90, 12, 127));
    await wait(() => !$('crDeckA').hasAttribute('data-live'));
    await ev(() => flxMessage(0x90, 11, 127));
    await wait(() => $('crDeckA').hasAttribute('data-live'));
    await click(bb('play'));
    await wait(() => $('crDeckB').hasAttribute('data-live'));
    await click('#crToB');
    await wait(() => cross === 1 && R.other.fader.gain.value > 0.97 && Math.max(...peaks) > 0.01);
    await click('#crFade');
    await wait(() => cross < 0.97);
    await ev(() => flxMessage(0x90, 88, 127));
    const held = await ev(() => cross);
    await wait(() => $('crNotice').textContent.includes('interrompu'));
    await click(a('play'));
    await wait(() => !$('crDeckA').hasAttribute('data-live'));
    assert.equal(await ev(() => cross), held);
    await click('#crToB');
    await ev(() => {
      const el = document.querySelector('#crDeckB [data-cr=seek]');
      el.value = String(Number(el.max) - 1.6);
      el.oninput();
    });
    await click('#crWait');
    await wait(
      () => cross === 0 && !$('crDeckB').hasAttribute('data-live') && $('crDeckA').hasAttribute('data-live')
    );
    await click('#crBack');
    assert.equal(await page.locator('.deckPanel.crFile .crConsole:visible').count(), 2);
    await click('#deckB [data-file=code]');
    await wait(() => R.other.program.gain.value > 0.98 && R.program.gain.value < 0.001);
    assert.equal(await page.locator('.deckPanel.crFile .crConsole:visible').count(), 1);
    assert.ok(await ev(() => !JSON.stringify(snapshot()).includes('Projetprivé')));
    await page.keyboard.press('Escape');
    await wait(() => !playing && !R && !crates.inUse());
    await click('#play');
    await wait(() => playing && Math.max(...peaks) > 0.01 && $('crDeckA').hasAttribute('data-live'));
    await click('#play');
    await wait(() => !playing && !R);
    console.log(
      'OK · recherche, favoris, BPM, repère, lecture A/B, protection, FLX4 simulée, fondu, retour au code et arrêt.'
    );
    // A real origin-private handle exercises IndexedDB, recursion, refresh and removal
    // without asking for access to the user's music directory.
    await page.reload();
    await page.waitForSelector('#crates[open]');
    await ev(
      async (samples) => {
        const root = await (
          await navigator.storage.getDirectory()
        ).getDirectoryHandle('Test local', { create: true });
        const folder = await root.getDirectoryHandle('Sous-dossier', { create: true });
        const wav = await folder.getFileHandle('Original.wav', { create: true });
        const stream = await wav.createWritable();
        await stream.write(Uint8Array.from(atob(samples), (c) => c.charCodeAt(0)));
        await stream.close();
        window.showDirectoryPicker = async () => root;
      },
      tone(231, 'Original', 1).buffer.toString('base64')
    );
    await click('#crFolder');
    await wait(() => $('crItems').querySelector('.crA') && $('crNotice').textContent.includes('mémorisé'));
    await click('.crMark');
    await click('#crAgain');
    await wait(() => !$('crAgain').disabled);
    await page.reload();
    await wait(() => $('crItems').querySelector('.crA'));
    assert.equal(await page.locator('.crMark').first().getAttribute('aria-pressed'), 'true');
    await click('.crA');
    await wait(() => crates.has(0));
    await page.selectOption('#crChoose', { index: 1 });
    await click('#crRemove');
    assert.equal(await page.locator('.crA').count(), 0);
    await click(a('play'));
    await wait(() => playing && Math.max(...peaks) > 0.01);
    await click('#crHalt');
    await wait(() => !playing);
    await page.reload();
    await page.waitForSelector('#crates[open]');
    assert.equal(await page.locator('#crChoose option').count(), 1);
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log(
      'OK · dossier récursif, accès local, actualisation, restauration, retrait sans perte, aucune requête sortante.'
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
