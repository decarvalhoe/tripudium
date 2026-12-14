// node tests/partage.cjs [--online]
// Serve the local HTML under its public URL, or check the real deployment.
// Mock the share sheet and clipboard so the test never sends or copies anything.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const home = 'https://decarvalhoe.github.io/tripudium/';
const html = path.join(__dirname, '..', 'index.html');

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 840 }, serviceWorkers: 'block' });
    const errors = [];
    context.on('request', req => {
      const url = new URL(req.url());
      // Chrome reports the in-memory audio clock worker as a script on a real HTTPS page.
      const localScript = url.protocol === 'blob:' && url.origin === new URL(home).origin && req.resourceType() === 'script';
      if (req.method() !== 'GET' || (!req.url().startsWith(home) && !localScript))
        errors.push('Unexpected request ' + url.protocol + ' ' + url.hostname);
    });
    context.on('page', page => page.on('pageerror', err => errors.push(err.message)));
    if (!process.argv.includes('--online'))
      await context.route(home + '**', route =>
        route.fulfill({ path: html, contentType: 'text/html; charset=utf-8' })
      );
    await context.addInitScript(() => {
      window.testShare = [];
      Object.defineProperties(navigator, {
        clipboard: {
          value: {
            writeText: async url => {
              window.testShare.push(url);
            }
          }
        },
        share: {
          value: async data => {
            window.testShare.push(data.url);
          }
        },
        canShare: { value: () => true }
      });
    });
    const p = await context.newPage();
    p.setDefaultTimeout(12500);
    await p.goto(home + '?live=deepTek&ignored=local#personal');
    await p.selectOption('#lcDirection', 'deep');
    await p.selectOption('#lcLength', '64');
    const initial = await p.evaluate(() => [live.code, deckB.code]);
    await p.click('#shareStudio');
    assert.equal(await p.inputValue('#shareUrl'), home);
    await p.click('#shareCopy');
    const [image] = await Promise.all([p.waitForEvent('download'), p.click('#sharePng')]);
    assert.equal(image.suggestedFilename(), 'Tripudium-Studio.png');
    const png = fs.readFileSync(await image.path());
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), png.readUInt32BE(20));
    assert.ok(png.readUInt32BE(16) >= 720);
    assert.equal(await p.locator('#shareOffline a').evaluate(a => a.href), home + 'index.html');
    assert.equal(await p.getAttribute('#shareOffline a', 'download'), 'Tripudium.html');
    // Chrome's download manager bypasses route interception. Only contact Pages in online mode.
    if (process.argv.includes('--online')) {
      const [download] = await Promise.all([p.waitForEvent('download'), p.click('#shareOffline a')]);
      assert.equal(download.suggestedFilename(), 'Tripudium.html');
      assert.ok(
        fs.readFileSync(html).equals(fs.readFileSync(await download.path())),
        'download must be the unmodified studio'
      );
    }
    await p.click('#shareSet');
    const link = await p.inputValue('#shareUrl');
    assert.ok(link.startsWith(home + '?live=deepTek&set=64.deep.'));
    const seed = Number(link.split('.').at(-1));
    assert.ok(seed > 0 && seed < 1000000);
    assert.equal(link, home + '?live=deepTek&set=64.deep.' + seed);
    await p.click('#shareSend');
    assert.deepEqual(await p.evaluate(() => testShare), [home, link]);
    await p.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        throw Error('denied');
      };
    });
    await p.click('#shareCopy');
    assert.ok(
      await p.evaluate(() => {
        const u = $('shareUrl');
        return u === document.activeElement && u.selectionStart === 0 && u.selectionEnd === u.value.length;
      })
    );
    await p.keyboard.press('Escape');
    await p.click('#auto');
    await p.waitForFunction(() => playing && showRun?.active);
    await p.click('#shareStudio');
    await p.click('#shareSet');
    assert.equal(await p.inputValue('#shareUrl'), link);
    assert.ok(await p.evaluate(seed => playing && showRun?.active && showRun.flow.seed === seed, seed));
    await p.keyboard.press('Escape');
    await p.click('#play');
    await p.waitForFunction(() => !playing);
    await p.selectOption('#lcStyle', 'classic');
    await p.click('#shareStudio');
    assert.ok(await p.isDisabled('#shareSet'));
    await p.keyboard.press('Escape');
    const previous = await p.evaluate(() => {
      scenes[0].name = 'STUDIO ORIGINAL';
      saveNow();
      localStorage.setItem('tripudium.dj.memory.1', '[]');
      return { ...localStorage };
    });
    await p.close();
    const guest = await context.newPage();
    guest.setDefaultTimeout(15000);
    await guest.goto(link);
    assert.ok(
      await guest.evaluate(
        () =>
          !canSave &&
          !playing &&
          !showRun &&
          $('lcStyle').value === 'deepTek' &&
          $('lcLength').value === '64' &&
          $('lcDirection').value === 'deep'
      )
    );
    assert.ok(await guest.isVisible('#sharedLaunch'));
    assert.ok(await guest.evaluate(([a, b]) => live.code === a && deckB.code === b, initial), 'opening A/B');
    for (const width of [1440, 1024, 768, 621, 390, 320]) {
      await guest.setViewportSize({ width, height: 800 });
      await guest.click('#shareStudio');
      await guest.click('#shareSet');
      assert.equal(await guest.inputValue('#shareUrl'), link);
      assert.ok(
        await guest.evaluate(() => {
          const qr = $('shareQr').getBoundingClientRect(),
            dlg = $('shareDlg'),
            url = $('shareUrl');
          return (
            qr.width >= 140 &&
            qr.width === qr.height &&
            dlg.scrollWidth <= dlg.clientWidth &&
            url.scrollHeight <= url.clientHeight + 1
          );
        }),
        'share panel at ' + width
      );
      await guest.keyboard.press('Escape');
    }
    await guest.click('#sharedLaunch');
    await guest.waitForFunction(() => playing && showRun?.active && Math.max(...peaks) > 0.001);
    assert.ok(
      await guest.evaluate(
        seed => showRun.flow.seed === seed && showRun.flow.intent === 'deep' && showRun.list.length === 64,
        seed
      )
    );
    await guest.click('#play');
    await guest.waitForFunction(() => !playing);
    const [saved] = await Promise.all([guest.waitForEvent('download'), guest.click('#sharedSave')]);
    assert.ok(saved.suggestedFilename().endsWith('.json'));
    assert.ok(!fs.readFileSync(await saved.path(), 'utf8').includes('STUDIO ORIGINAL'));
    await guest.selectOption('#lcStyle', 'roDub');
    await guest.evaluate(() => saveNow());
    assert.deepEqual(await guest.evaluate(() => ({ ...localStorage })), previous);
    await guest.goto(home);
    assert.ok(
      await guest.evaluate(
        () => canSave && !playing && scenes[0].name === 'STUDIO ORIGINAL' && $('lcStyle').value === 'classic'
      )
    );
    assert.ok(
      await guest.evaluate(() => {
        const read = s => readOpening(new URLSearchParams(s));
        return (
          [
            'live=__proto__&set=64.deep.1',
            'live=roDub&set=64.deep.0',
            'live=roDub&set=64.deep.1000000',
            'live=roDub&set=64.deep.2&live=deepTek',
            'live=roDub&set=64.deep.2&agent=claude',
            'live=roDub&set=64.deep.2%0a',
            'live=roDub&set=64.unknown.1',
            'live=roDub&set=128.story.1more'
          ].every(v => !read(v)) &&
          Object.keys(studies).every(style => read('live=' + style + '&set=256.peak.999999')?.style === style)
        );
      })
    );
    assert.deepEqual(errors, []);
    console.log(
      'OK · liens, copie et partage simulés, QR carré, téléchargement, graine A/B, son, export, session préservée et 45 niches.'
    );
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.stack.slice(0, 1200));
  process.exitCode = 1;
});
