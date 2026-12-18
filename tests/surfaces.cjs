// Run with Node, Chrome and playwright-core. Browser audio stays muted.
const { chromium } = require('playwright-core');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');

async function run() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(5200);
    // Cold start loads the embedded instruments. Keep the live interaction
    // budget separate and report the navigation time instead of hiding it.
    page.setDefaultNavigationTimeout(20000);
    const click = selector => page.locator(selector).first().click(),
      ev = fn => page.evaluate(fn);
    async function drag(selector, x, y, dest) {
      const box = await page.locator(selector).first().boundingBox();
      const start = [box.x + box.width / 2, box.y + box.height / 2];
      await page.mouse.move(...start);
      await page.mouse.down();
      if (dest) {
        const target = await page.locator(dest).first().boundingBox();
        await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 7 });
      } else await page.mouse.move(start[0] + x, start[1] + y, { steps: 7 });
      await page.mouse.up();
    }
    await page.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const startup = await ev(() => performance.getEntriesByType('navigation')[0].loadEventEnd);
    console.log('Chargement initial du studio · ' + Math.round(startup) + ' ms');
    await click('#createMusic');
    await click('#duo');
    await page.keyboard.press('Escape');
    await click('#play');
    await page.waitForFunction('playing&&Math.max(...peaks)>.01');
    await ev(() => {
      window.firstEngine = R;
      window.firstTime = R.x.currentTime;
    });
    assert.equal(await page.locator('#surface .lanes .strip').count(), 16);
    await drag('#stripsB .vert', 0, 28);
    assert.ok(await ev('deckB.mix.kick.db < 0'));
    await click('#stripsB .solo');
    assert.ok(await ev('deckB.mix.kick.solo&&!mix.kick.solo'));
    await click('#stripsB .solo');
    await click('#stripsB .pfl');
    assert.ok(await ev("cueTrack[1]==='kick'"));
    await click('#stripsB .pfl');
    await page.selectOption('#deckB .stripLayer', 'echo');
    await drag('#stripsB .knobFace', 0, -33);
    assert.ok(await ev('deckB.mix.kick.echo>.15'));
    await drag('#deckA .eqBank .knobFace', 0, -24);
    assert.ok(await ev('consoleMix[0].trim>0'));
    await page.locator('#deckA .eqBank .knobFace').first().dblclick();
    assert.equal(await ev('consoleMix[0].trim'), 0);
    await click('#cutB');
    assert.equal(await ev('cross'), 1);
    await page.locator('#liveCross').dblclick();
    assert.equal(await ev('cross'), 0.5);
    await click('#deckA .maximize');
    assert.equal(await page.locator('#surface .dockCell').count(), 1);
    await click('#focusExit');
    await click('#arrange');
    const shape = () => ev('panelsOf(currentBoard())');
    const original = await shape();
    const width = await page.locator('#deckA').evaluate(n => n.clientWidth);
    await drag('.colSize', 90, 0);
    assert.ok((await page.locator('#deckA').evaluate(n => n.clientWidth)) > width + 45);
    const height = await page.locator('#deckA').evaluate(n => n.clientHeight);
    await drag('.rowSize', 0, -68);
    assert.ok((await page.locator('#deckA').evaluate(n => n.clientHeight)) < height - 40);
    await drag('[data-panel=deckA] .dragName', 0, 0, '[data-panel=deckB]');
    assert.equal((await shape())[0], 'deckB');
    await click('#layoutUndo');
    assert.deepEqual(await shape(), original);
    await click('[data-panel=pads] .hideModule');
    assert.ok(!(await shape()).includes('pads'));
    await click('#addPanel');
    await page.selectOption('#insertAt', 'before/mixer');
    await page.locator('#libraryList button', { hasText: 'Tranche' }).click();
    assert.ok((await shape()).includes('channelFX'));
    await click('#finishBoard');
    await click('#stripsB .strip:nth-child(3) .stripTitle');
    assert.equal(await ev('inspectDeck+":"+inspectIndex'), '1:2');
    await click('#newBoard');
    await page.fill('#surfaceTitle', 'Concert');
    await click('#saveBoard');
    await click('#finishBoard');
    assert.equal(await ev('currentBoard().name'), 'Concert');
    await page.keyboard.press('Control+Alt+3');
    assert.equal(await ev('boards.active'), 2);
    await page.selectOption('#padAction', 'mute');
    await click('#padGroup1 .padHit');
    assert.ok(await ev('deckB.mix.kick.mute'));
    await click('#padGroup1 .padHit');
    await click('#surfaceTabs button:nth-child(5)');
    assert.ok(await ev('R===firstEngine&&playing&&R.x.currentTime>firstTime&&cross===.5'));
    assert.equal(await ev("$('deckB').querySelector('.stripLayer').value"), 'echo');
    await click('#arrange');
    await click('#manageBoard');
    const nextFile = page.waitForEvent('download');
    await click('#exportBoard');
    const download = await nextFile;
    const contents = JSON.parse(require('node:fs').readFileSync(await download.path(), 'utf8'));
    assert.deepEqual(Object.keys(contents.surface).sort(), ['icon', 'layers', 'name', 'rows', 'target']);
    await page.setInputFiles('#importBoardFile', path.join(__dirname, '..', 'surfaces', 'Regie-16.json'));
    await page.waitForFunction("currentBoard().name==='Régie 16'");
    assert.deepEqual(await shape(), ['deckA', 'deckB', 'channelFX', 'mixer', 'soundFX']);
    assert.ok(await ev('R===firstEngine&&playing&&cross===.5'));
    await click('#arrange');
    await click('#manageBoard');
    page.once('dialog', dialog => dialog.accept());
    await click('#removeBoard');
    assert.equal(await ev('currentBoard().name'), 'Concert');
    const saved = await ev('JSON.stringify(boards)');
    await ev(() => {
      const v = JSON.parse(JSON.stringify(snapshot()));
      validate(v);
      const bad = structuredClone(v);
      bad.surfaces.items[0].rows[0].cells[0].id = 'untrusted';
      let fail = false;
      try {
        validate(bad);
      } catch {
        fail = true;
      }
      if (!fail) throw Error('untrusted surface');
      delete v.surfaces;
      validate(v);
      saveNow();
    });
    await page.reload();
    assert.equal(await ev('JSON.stringify(boards)'), saved);
    assert.ok(await ev('!playing && deckB.mix.kick.db<0 && deckB.mix.kick.echo>.15'));
    await click('#arrange');
    await click('#manageBoard');
    page.once('dialog', dialog => dialog.accept());
    await click('#removeBoard');
    assert.equal(await ev('boards.items.length'), 4);
    await click('#surfaceTabs button:nth-child(2)');
    await page.selectOption('#sceneDest', '1');
    const codeA = await ev('live.code');
    await click('#store');
    await page.selectOption('#slot', '4');
    await page.fill('#sceneName', 'Mon B');
    await click('#saveSlot');
    assert.ok(await ev('scenes[4].code === deckB.code && scenes[4].mix.kick.db === deckB.mix.kick.db'));
    await page.keyboard.press('Alt+3');
    assert.ok(await ev('scenes[2].code === deckB.code'));
    assert.equal(await ev('live.code'), codeA);
    for (const width of [1920, 1366, 1280, 1024, 820, 390, 320]) {
      await page.setViewportSize({ width, height: width === 1280 ? 720 : 850 });
      for (const i of [0, 1, 2, 3]) {
        await page.evaluate(index => switchBoard(index), i);
        const over = await ev(() =>
          [...document.querySelectorAll('body>header,#surface,#surface .head,#surface .unitParams,#surface .strip')]
            .filter(x => x.scrollWidth > x.clientWidth + 2)
            .map(x => x.id || x.className || x.tagName)
        );
        assert.deepEqual(over, [], width + 'px / ' + i + ' / ' + over.join(' '));
      }
    }
    assert.deepEqual(errors, []);
    console.log('OK · 16 pistes, contrôles, deux axes, mobilité, sauvegarde, quatre surfaces, sept formats.');
  } finally {
    await browser.close();
  }
}
run().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
