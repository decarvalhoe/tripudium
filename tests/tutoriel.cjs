// node tests/tutoriel.cjs [--online]
// The guide uses the real editor, transport, volume and agent in a fresh profile.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');
const home = 'https://decarvalhoe.github.io/tripudium/';
const file = path.join(__dirname, '..', 'index.html');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const errors = [];
    async function studio() {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 880 }, serviceWorkers: 'block' });
      ctx.setDefaultTimeout(10000);
      ctx.on('page', page => page.on('pageerror', err => errors.push(err.message)));
      ctx.on('request', req => {
        const url = new URL(req.url());
        if (req.method() !== 'GET' || (url.protocol !== 'blob:' && !req.url().startsWith(home)))
          errors.push('unexpected ' + url.hostname);
      });
      if (!process.argv.includes('--online'))
        await ctx.route(home + '**', r => r.fulfill({ path: file, contentType: 'text/html; charset=utf-8' }));
      return ctx.newPage();
    }
    const step = async (p, n) => p.waitForSelector('#firstMix[data-step="' + n + '"]');
    const click = async (p, n) => {
      await p.click('#tourAction');
      await step(p, n);
    };
    const guest = await studio();
    await guest.goto(home + '?live=roDub&set=128.deep.541');
    assert.ok((await guest.isHidden('#firstMix')) && (await guest.isVisible('#sharedLaunch')));
    await guest.goto(home + '?live=roDub');
    assert.ok(await guest.isHidden('#firstMix'));
    await guest.evaluate(() => {
      localStorage.removeItem('tripudium.first-mix.1');
      scenes[0].name = 'EXISTANT';
      saveNow();
    });
    await guest.goto(home);
    assert.ok((await guest.isHidden('#firstMix')) && (await guest.evaluate(() => scenes[0].name === 'EXISTANT')));
    await guest.context().close();
    const p = await studio();
    await p.goto(home);
    await step(p, 1);
    assert.ok(
      await p.evaluate(
        () => !playing && !starting && editorVisible() && canSave && $('lcStyle').classList.contains('tourTarget')
      )
    );
    const prev = await p.evaluate(() => [live.code, deckB.code]);
    await p.selectOption('#lcStyle', 'deepTek');
    await step(p, 2);
    assert.ok(await p.evaluate(([a, b]) => !playing && a !== live.code && b !== deckB.code, prev));
    await p.click('#tourBack');
    await step(p, 1);
    await click(p, 2);
    await click(p, 3);
    await p.waitForFunction(
      () => playing && showRun?.active && showRun.flow.style === 'deepTek' && Math.max(...peaks) > 0.001
    );
    assert.equal(await p.inputValue('#vol'), '0.32');
    await p.click('#tourAction');
    assert.equal(await p.evaluate(() => showRun.flow.directive?.kind), 'rest');
    await click(p, 4);
    const a = await p.inputValue('#code');
    await p.click('#tourAction');
    const knob = p.locator('#knobPop input').first();
    await knob.waitFor();
    assert.equal(await p.inputValue('#code'), a, 'visiting the gain control must not modify the code');
    assert.ok((await knob.boundingBox()).width > 130);
    await knob.press('ArrowLeft');
    assert.ok(
      await p.evaluate(
        old =>
          live.code !== old &&
          ta.value === live.code &&
          playing &&
          showRun?.active &&
          document.querySelector('#duo0 [data-pinned]') !== null,
        a
      )
    );
    await click(p, 5);
    await p.click('#tourAlt');
    await p.waitForSelector('#shareDlg[open]');
    await p.keyboard.press('Escape');
    await p.click('#tourAction');
    assert.ok(
      (await p.isHidden('#firstMix')) &&
        (await p.evaluate(() => playing && showRun?.active && !document.querySelector('.tourTarget')))
    );
    await p.click('#play');
    await p.waitForFunction(() => !playing);
    await p.evaluate(() => {
      scenes[0].name = 'MON SET';
      saveNow();
    });
    await p.reload();
    assert.ok(await p.isHidden('#firstMix'));
    const saved = await p.evaluate(() => ({ ...localStorage }));
    await p.click('#help');
    const [replay] = await Promise.all([p.waitForEvent('popup'), p.click('#dlg .tourReplay')]);
    await step(replay, 1);
    assert.equal(replay.url(), home + '?tuto=1');
    assert.ok(
      await replay.evaluate(() => !canSave && !playing && scenes[0].name !== 'MON SET' && $('sharedNotice').hidden)
    );
    for (const [width, height] of [
      [1366, 768],
      [820, 880],
      [768, 1024],
      [390, 844],
      [320, 650]
    ]) {
      await replay.setViewportSize({ width, height });
      assert.ok(
        await replay.evaluate(() => {
          const bar = $('firstMix'),
            action = $('tourAction').getBoundingClientRect();
          return (
            bar.scrollWidth <= bar.clientWidth + 1 &&
            bar.scrollHeight <= bar.clientHeight + 1 &&
            action.right <= innerWidth &&
            action.bottom <= innerHeight &&
            ['play', 'tourExit', 'tourAction', 'lcStyle'].every(id => {
              const el = $(id),
                r = el.getBoundingClientRect();
              return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
            })
          );
        }),
        'onboarding at ' + width
      );
    }
    await replay.setViewportSize({ width: 390, height: 844 });
    await click(replay, 2);
    await replay.click('#tourAlt'); // no sound
    await step(replay, 3);
    await replay.click('#tourAction');
    assert.equal(await replay.inputValue('#lcDirection'), 'deep');
    await click(replay, 4);
    await replay.click('#tourAction');
    const slider = replay.locator('#knobPop input').first();
    await slider.waitFor();
    assert.ok((await slider.boundingBox()).width > 130);
    await slider.press('ArrowLeft');
    await click(replay, 5);
    await replay.click('#tourAction');
    assert.ok((await replay.isVisible('#sharedSave')) && (await replay.isHidden('#firstMix')));
    assert.ok(await replay.evaluate(() => !playing && !starting && !showRun && !canSave));
    await replay.close();
    assert.deepEqual(await p.evaluate(() => ({ ...localStorage })), saved);
    await p.context().close();
    const skip = await studio();
    await skip.goto(home);
    await skip.click('#tourExit');
    assert.ok((await skip.isHidden('#firstMix')) && (await skip.evaluate(() => !playing && !starting)));
    await skip.reload();
    assert.ok(await skip.isHidden('#firstMix'));
    await skip.setViewportSize({ width: 390, height: 844 });
    await skip.click('#menu');
    assert.ok(await skip.isVisible('#session .tourReplay'));
    await skip.context().close();
    assert.deepEqual(errors, []);
    console.log(
      'OK · premier mix, son, consigne, gain, partage, visite silencieuse, mobile, reprise et session protégée.'
    );
  } finally {
    await browser.close();
  }
})().catch(err => {
  console.error(err.stack.slice(0, 950));
  process.exitCode = 1;
});
