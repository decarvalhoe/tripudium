const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict'),
  { pathToFileURL } = require('node:url');
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 896 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(29000);
    await p.route(/^https?:/, (r) => r.abort());
    await p.goto(
      pathToFileURL(require('node:path').resolve(__dirname, '../index.html')).href +
        '?live=hypnotic&set=128.peak.4242'
    );
    await p.click('#auto');
    await p.waitForFunction(() => playing && !!live.origin && isDirecting());
    const config = await p.evaluate(() => {
      window.records = [];
      const make = makeBar;
      makeBar = (c, t) => {
        const start = performance.now();
        make(c, t);
        let i = locateSet(showRun, c);
        records.push({
          bar: c,
          ms: performance.now() - start,
          blending: i.blending,
          kicks: plan.notes.filter((n) => n.V.kind === 'kick').length,
          cross
        });
      };
      $('liveNext').click();
      return [showRun.entries[1].start, showRun.entries[1].span, showRun.entries[1].side];
    });
    console.log('CONFIG', config);
    assert.equal(config[0], 8);
    await p.waitForFunction(() => curBar >= 9, null, { timeout: 38000 });
    const transition = await p.evaluate(() => [
      TripudiumLive.request({ op: 'score.read', deck: 'A' }).relay,
      $('liveEvent').textContent,
      $('voiceHandoffState').textContent,
      live.code.includes('mask'),
      deckB.code.includes('mask')
    ]);
    assert.equal(transition[0].bar, 8);
    assert.equal(transition[0].center, 24);
    assert.ok(transition[3] && transition[4]);
    console.log('Relais actif', transition[1]);
    await p.waitForFunction((c) => curBar > c, config[0] + config[1], { timeout: 105000 });
    const finish = await p.evaluate(() => [
      isDirecting(),
      cross,
      ...records.filter((r) => r.blending && r.bar % 8 === 0),
      Math.max(...records.map((r) => r.ms)),
      TripudiumLive.request({ op: 'score.read', deck: 'B' }).relay
    ]);
    assert.ok(finish[0] && finish[1] === 1);
    assert.equal(finish.at(-1), null);
    assert.equal(finish.length, 8);
    for (const r of finish.slice(2, -2)) assert.equal(r.kicks, 4);
    console.log('Temps maximal de préparation', finish.at(-2));
    await p.keyboard.press('m');
    await p.waitForFunction(() => !isDirecting() && playing);
    assert.deepEqual(errors, []);
    console.log('OK');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 360));
  process.exitCode = 1;
});
