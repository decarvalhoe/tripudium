'use strict';
const assert = require('node:assert/strict');
const { gzipSync } = require('node:zlib');
const { chromium } = require('playwright-core');
const { Atelier } = require('../src/partition.cjs');
const { studio } = require('../outils/direct-live.cjs');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

async function test() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tripu-édition-'));
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    let received;
    const pilot = {
      socket: true,
      call: async (action, p) => {
        if (action === 'ping') return { commands: ['tripudium_studio'] };
        if (p.op === 'hello') return { protocol: 1, session: 'local', names: [], tempo: 124 };
        assert.equal(p.session, 'local');
        if (p.op === 'capture')
          return {
            lanes: [
              {
                name: 'Solo',
                notes: [
                  [88, 60, 120, 104],
                  [1920, 67, 365, 82]
                ]
              }
            ],
            bpm: 132
          };
        assert.equal(p.op, 'arrange');
        received = p;
        return {
          tracks: p.lanes.length,
          clips: 24,
          tempo: p.bpm,
          notes: p.lanes.reduce((s, l) => s + l.notes.length, 0),
          missing: []
        };
      }
    };
    const desk = new Atelier(pilot, dir),
      errors = [];
    const context = await browser.newContext({ viewport: { width: 1410, height: 935 } });
    const page = await context.newPage();
    page.setDefaultTimeout(14000);
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.stack.slice(0, 350));
    });
    await page.route(/^https?:/, async (route) => {
      const r = route.request(),
        u = new URL(r.url());
      if (u.origin !== studio) return route.abort();
      if (u.pathname === '/')
        return route.fulfill({ path: path.resolve(__dirname, '../index.html'), contentType: 'text/html' });
      if (u.pathname !== '/live') return route.abort();
      const { action, ...data } = r.postDataJSON();
      if (action === 'status') return route.fulfill({ json: { phase: 'offline' } });
      return route.fulfill({ json: await desk.handle(action.slice(5), data) });
    });
    await page.goto(studio + '/?ableton=1');
    await page.waitForSelector('#edTitle option', { state: 'attached' });
    await page.selectOption('#edStyle', 'tribalPsy');
    const before = await page.evaluate(() => [ta.value, tb.value]);
    await page.click('#edSend');
    await page.waitForFunction(() => $('edMessage').textContent.includes('notes relues'));
    assert.equal(received.bars, 64);
    assert.equal(received.sections.length, 8);
    assert.ok(received.lanes.some((l) => l.notes.at(-1)[0] > 56 * 3840));
    assert.equal(received.followTempo, false);
    await assert.rejects(desk.handle('capture', { client: desk.client, scene: -2 }));
    await assert.rejects(desk.handle('arrange', { client: desk.client, song: { ...received, sections: [] } }));
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#edMidi')]);
    await page.click('#edIn');
    await page.setInputFiles('#edFile', await download.path());
    await page.waitForSelector('#edNotes');
    await page.selectOption('#edTarget', 'goaTrance');
    await page.click('#edSave');
    assert.match(await page.innerText('#edMessage'), /conservée/);
    await page.click('#edSeed');
    const seed = await page.evaluate(() => recipeFromControls());
    assert.equal(seed.style, 'goaTrance');
    assert.ok(seed.motifLive.notes.length > 1);
    assert.deepEqual(await page.evaluate(() => [ta.value, tb.value]), before);
    await page.click('#edCurrent');
    await page.click('#edIn');
    await page.click('#edCapture');
    await page.waitForFunction(() => $('edSummary').textContent.includes('Set ouvert'));
    const coverage = await page.evaluate(() => {
      const c = liveCompositions;
      const info = c.analyse({
        lanes: [
          {
            name: 'Solo',
            notes: [
              [88, 60, 120, 104],
              [1920, 67, 365, 82]
            ]
          }
        ],
        bpm: 132
      });
      const missed = [],
        names = new Set(c.catalogue().map((e) => e.recipe.style));
      for (const style of names) {
        const r = c.fromMusic(info, style, 0, 0, 1, 'c');
        const p = sharedScore(scoreCode(r, 2), 0, 1);
        if (
          !p.lanes.some(
            (l) => !l.mute && l.notes.some((n) => n[0] === 88 && n[1] === 60 && n[2] === 120 && n[3] === 104)
          )
        )
          missed.push(style);
      }
      return { missed, count: names.size, all: Object.keys(styles).length };
    });
    assert.equal(coverage.count, coverage.all);
    assert.deepEqual(coverage.missed, []);
    const xml =
      '<Ableton><LiveSet><Tracks><MidiTrack><Name><UserName Value="Clavier"/></Name>' +
      '<DeviceChain><MainSequencer><ClipTimeable><ArrangerAutomation><Events><MidiClip>' +
      '<CurrentStart Value="12"/><CurrentEnd Value="20"/><Loop><LoopStart Value="1"/>' +
      '<LoopEnd Value="3"/><StartRelative Value="0.5"/><LoopOn Value="true"/></Loop>' +
      '<Notes><KeyTracks><KeyTrack><MidiKey Value="61"/><Notes>' +
      '<MidiNoteEvent Time="2" Duration="0.25" Velocity="103"/>' +
      '<MidiNoteEvent Time="2.5" Duration="0.2" Velocity="99" IsEnabled="false"/>' +
      '</Notes></KeyTrack></KeyTracks></Notes></MidiClip></Events></ArrangerAutomation></ClipTimeable>' +
      '</MainSequencer></DeviceChain></MidiTrack></Tracks></LiveSet></Ableton>';
    await page.setInputFiles('#edFile', {
      name: 'Essai.als',
      mimeType: 'application/octet-stream',
      buffer: gzipSync(xml)
    });
    await page.waitForFunction(() => $('edSummary').textContent.includes('Essai.als'));
    assert.match(await page.innerText('#edSummary'), /4 notes/);
    await page.fill('#edFirst', '4');
    await page.click('#edSeed');
    assert.deepEqual(
      await page.evaluate(() => recipeFromControls().motifLive.notes.map((n) => n[0])),
      [480, 2400, 4320, 6240]
    );
    await page.reload();
    await page.waitForSelector('#edTitle option', { state: 'attached' });
    const reopened = await page.context().newPage();
    await reopened.route(/^http:/, (r) =>
      r.request().method() === 'GET'
        ? r.fulfill({ path: path.resolve(__dirname, '../index.html'), contentType: 'text/html' })
        : r.fulfill({ json: { phase: 'offline' } })
    );
    await reopened.goto(studio + '/?ableton=1');
    await reopened.waitForSelector('#edTitle option', { state: 'attached' });
    assert.ok(await reopened.evaluate(() => recipeFromControls().motifLive?.notes?.length === 4));
    await reopened.close();
    await page.selectOption('#edStyle', 'goaTrance');
    assert.match(await page.locator('#edTitle option').first().innerText(), /◆/);
    await page.setViewportSize({ width: 390, height: 830 });
    assert.ok(await page.evaluate(() => $('edition').scrollWidth <= $('edition').clientWidth + 1));
    await page.click('#edIn');
    await page.setInputFiles('#edFile', {
      name: 'illisible.mid',
      mimeType: 'audio/midi',
      buffer: Buffer.from('invalid')
    });
    await page.waitForFunction(() => $('edMessage').dataset.error === 'true');
    assert.ok(await page.isHidden('#edAnalysis'));
    assert.deepEqual(errors, []);
    console.log(
      'OK ·',
      coverage.count,
      'niches, Arrangement, graine, MIDI, ALS bouclé, rechargement, intégrité des platines et mobile'
    );
  } finally {
    await browser.close();
    fs.rmdirSync(dir);
  }
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
