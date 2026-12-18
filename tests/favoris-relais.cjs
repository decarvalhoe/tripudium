// Node, Chrome, playwright-core. Accelerate the code commits, not the audio engine.
'use strict';
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict'),
  { pathToFileURL } = require('node:url'),
  path = require('node:path');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1500, height: 902 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route(/^https?:/, (r) => r.abort());
    await p.goto(
      pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=acidTek&set=128.peak.141425'
    );
    const report = await p.evaluate(() => {
      const run = liveLab.create('acidTek', 128, 141425, 'story');
      const [a, b] = run.entries;
      const apply = (i) => {
        commit(layout(writeSetPhrase(a, i * 8)), i * 8);
        commitB(layout(writeSetPhrase(b, b.start + i * 8)));
        syncEditor(true);
      };
      apply(0);
      for (const [i, name, k] of [
        [0, 'acid', 'cut'],
        [0, 'acid', 'reso'],
        [0, 'kick', 'db'],
        [1, 'acid', 'cut'],
        [1, 'acid', 'reso'],
        [1, 'kick', 'db']
      ]) {
        modSurface.open(i, name, k === 'db' ? 'bus' : 'tone');
        const fav = $('mrDials').querySelector('[data-key="' + k + '"] .mrFav');
        if (!fav) throw Error('Favori ' + i + ' ' + k);
        fav.click();
      }
      $('mrStars').click();
      const dials = [...$('mrDials').querySelectorAll('.knobFace')];
      if (dials.length !== 6) throw Error('Six favoris attendus, obtenu ' + dials.length);
      for (const [i, area] of [ta, tb].entries()) {
        area.value +=
          '\n// brouillon ' + i + '\n' + Array.from({ length: 38 }, (_, i) => '// phrase ' + i).join('\n');
        area.dispatchEvent(new Event('input', { bubbles: true }));
        area.setSelectionRange(164 + i, 177 + i);
      }
      dials[1].focus();
      ta.scrollTop = 144;
      tb.scrollTop = 211;
      const read = () => [ta, tb].map((a) => [a.value, a.scrollTop, a.selectionStart, a.selectionEnd]);
      const original = read(),
        problems = [],
        versions = new Set();
      for (let i = 1; i <= 16; i++) {
        apply(i % 16);
        versions.add(live.code + '|' + deckB.code);
        const now = read();
        if (document.activeElement !== dials[1] || !dials.every((el) => el.isConnected))
          problems.push([i, 'focus']);
        for (const [k, pair] of now.entries())
          for (let j = 0; j < pair.length; j++) if (pair[j] !== original[k][j]) problems.push([i, k, j]);
      }
      liveLab.dispose(run);
      return { versions: versions.size, scroll: original.map((a) => a[1]), problems: problems.slice(0, 8) };
    });
    console.log(report);
    assert.ok(report.versions >= 12);
    assert.ok(
      report.scroll.every((x) => x > 0),
      'défilement A/B'
    );
    assert.deepEqual(report.problems, []);
    assert.deepEqual(errors, []);
    console.log(
      'OK · 16 changements de partition, trois favoris par platine, focus, brouillons, sélections et défilement'
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
