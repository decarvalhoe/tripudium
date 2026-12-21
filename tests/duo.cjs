// Run with node tests/duo.cjs. Uses a fresh browser, muted audio, no API or MIDI device.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(24000);
    const ev = fn => p.evaluate(fn);
    await p.goto(
      process.argv[2] || pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href + '?live=roDub'
    );
    await p.waitForFunction(() => !!live?.P?.liveInfo);
    const a = await p.locator('#code').boundingBox(),
      b = await p.locator('#codeB').boundingBox();
    assert.ok(a.width > 400 && b.width > 400 && a.x + a.width <= b.x);
    assert.ok(await ev(() => ta.value !== tb.value && !playing && live.P.bpm === deckB.P.bpm));
    await p.click('#auto');
    await p.waitForFunction(() => playing && live.origin && deckB.origin && showRun.active);
    await ev(() => {
      window.initialEngine = R;
    });
    const projection = await ev(() => {
      const time = performance.now();
      const frame = () => playedCode.frame(time, 0.55);
      const left = live.P.v[0],
        right = deckB.P.v[3];
      const originalCross = cross,
        originalLevel = consoleMix[1].level;
      playedCode.clear();
      playedCode.hit(1, right, { v: '-1' }, 0);
      const hidden = frame().hits.every(v => v === 0);
      cross = 0.5;
      playedCode.hit(0, left, { v: 'x' }, 0);
      playedCode.hit(1, right, { v: '-1' }, 0);
      const both = frame();
      const lines = ({ hits }) => {
        const strings = [];
        for (let i = 0; i < 96; i += 16)
          if (hits[i]) {
            let s = '';
            for (let j = i + 4; j < i + 16; j++)
              for (let d = 1; d <= 9216; d *= 96)
                s += String.fromCharCode(32 + (Math.floor(hits[j] / d) % 96));
            strings.push(s.trim());
          }
        return strings;
      };
      consoleMix[1].level = 0;
      const faded = lines(frame());
      consoleMix[1].level = originalLevel;
      cross = originalCross;
      const gone = lines(playedCode.frame(time + 1900, 0.55));
      const backdrop = labelSpec({ ...both, caption: true }, 'screen', plain, aspect);
      const atlas = backdrop.create();
      playedCode.clear();
      return { hidden, lines: lines(both), faded, gone, width: atlas.width, count: both.hits.length };
    });
    assert.ok(projection.hidden);
    assert.equal(projection.lines.length, 2);
    assert.match(projection.lines[0], /^A +kick +"x"/);
    assert.match(projection.lines[1], /^B +bass +"-1"/);
    assert.deepEqual(projection.faded, [projection.lines[0]]);
    assert.deepEqual(projection.gone, []);
    assert.equal(projection.width, 1920);
    assert.equal(projection.count, 96);
    console.log('OK · projected events, both decks, fade and bridge packet');
    const edit = async (selector, value) => {
      const text = await p.inputValue(selector);
      // The instrument can wrap the gain control onto a continuation line.
      const kick = /^(kick[^\n]*(?:\n[ \t]*\|[^\n]*)*?\bgain\s+)[.\d]+/m;
      assert.match(text, kick);
      await p.fill(selector, text.replace(kick, '$1' + value));
    };
    await edit('#codeB', '.711');
    await p.click('#duo1 .duoPlay');
    // The deep kick may start below .677. The learning test needs an actual reduction.
    assert.ok(await ev(() => live.P.v[0].p.gain(0) > 0.417));
    await edit('#code', '.417');
    await p.keyboard.press('Control+Enter');
    await p.waitForFunction(() => live.code.includes('.417') && deckB.code.includes('.711'));
    assert.ok(await ev(() => ta.value === live.code && tb.value === deckB.code && !dirtyB && isDirecting()));
    assert.ok(await ev(() => R === initialEngine && R.tracks.get('kick').audible));
    assert.ok(
      await ev(() => {
        selectFlx(1, 0);
        flxMessage(0xb1, 11, 64);
        flxMessage(0xb1, 11, 83);
        deckStrip(0, 0, 'space', 0.31);
        return isDirecting() && deckB.mix.kick.pan > 0.1 && mix.kick.space === 0.31;
      })
    );
    console.log('OK · independent quantised edits and simulated FLX4 strip controls');
    await p.fill('#codeB', (await p.inputValue('#codeB')) + '\ninvalid "oops"');
    await p.keyboard.press('Control+Enter');
    assert.ok(await ev(() => badB >= 0 && !deckB.code.includes('oops') && isDirecting()));
    // Keep the gain node processing even across a rest in a generated pattern.
    await ev(() => {
      const probe = R.x.createConstantSource();
      probe.offset.value = 1e-6;
      probe.connect(R.tracks.get('hat').main);
      probe.start();
      probe.stop(R.x.currentTime + 3);
    });
    await p.click('#duo0 .duoRail [data-voice=hat]');
    await p.waitForTimeout(380);
    assert.ok(
      await ev(
        () => R.tracks.get('hat').main.gain.value < 0.03 && R.tracks.get('kick').audible && isDirecting()
      )
    );
    assert.equal(await p.locator('#duoFeedback').count(), 0);
    await p.click('#duo0 .duoRail [data-voice=hat][data-off]');
    await p.waitForFunction(() => R.tracks.get('hat').audible);
    await p.click('#duo0 .duoNav [data-voice=dub]');
    await p.keyboard.press('Alt+Backspace');
    assert.equal(await p.locator('#duoFeedback').count(), 0);
    await p.click('#duoBook');
    assert.equal(await p.locator('#memList button').count(), 1);
    assert.match(await p.textContent('#memCode'), /dub\s+"/);
    await p.selectOption('#memWhy', 'harmony');
    await p.fill('#memNote', 'Frottement sur les accords');
    await p.click('#memSave');
    await p.waitForFunction(() => live.P.v.some(v => v.name === 'dub' && v.mute));
    await p.waitForFunction(() => live.P.liveInfo?.bar >= 8);
    assert.ok(
      await ev(
        () =>
          live.code.includes('.417') && !live.P.v.find(v => v.name === 'kick').mute && mix.kick.space === 0.31
      )
    );
    assert.ok(await ev(() => live.P.v.find(v => v.name === 'dub').mute && isDirecting()));
    assert.ok(await ev(() => tb.value.includes('oops') && dirtyB && deckB.code.includes('.711')));
    await p.click('#duo1 .duoDiscard');
    assert.ok(await ev(() => !dirtyB && tb.value === deckB.code && isDirecting()));
    await p.waitForFunction(() =>
      JSON.parse(localStorage.getItem('tripudium.dj.memory.1')).some(h => h.good && h.bias?.gain < 1)
    );
    await p.click('#duoBook');
    assert.ok((await p.locator('#memList button', { hasText: 'Retenue' }).count()) >= 1);
    await p.click('#memClose');
    assert.ok(await ev(() => R === initialEngine && isDirecting()));
    console.log('OK · draft, emergency fade, undo, later feedback and phrase retention');
    assert.ok(
      await ev(() => {
        const other = liveLab.create('roDub', 128, 67891, 'story');
        const e = other.entries[0];
        const candidate = writeSetPhrase(e, 0);
        const kept = live.P.v.find(x => x.name === 'kick');
        const before = candidate.P.v.find(x => x.name === 'kick').p.gain(0);
        const after = duo.arrange(other, e, candidate, 0).P.v.find(x => x.name === 'kick');
        if (!(after.p.gain(0) < before && after.raw !== kept.raw)) return false;
        const entry = JSON.parse(localStorage.getItem('tripudium.dj.memory.1')).find(h => !h.good);
        const quoted = entry.raw.replace(/gain [\d.]+/, 'gain .556');
        const code = unfold(candidate.code)
          .map(g => (keyOf(g.text) === 'dub' ? quoted : g.raw))
          .join('\n');
        const replay = { ...candidate, code, P: compile(code) };
        if (!duo.arrange(other, e, replay, 0).P.v.find(v => v.name === 'dub').mute) return false;
        const unrelated = { ...e, recipe: { ...e.recipe, style: 'elsewhere' } };
        if (duo.arrange(other, unrelated, replay, 0).P.v.find(v => v.name === 'dub').mute) return false;
        // Even cached material and a real overlap must pass through the final overlay.
        const transition = showRun.entries[1].start;
        const pair = planSetBar(showRun, transition);
        return (
          pair[0].code.includes('.417') &&
          pair[0].mix.kick.space === 0.31 &&
          pair[1].code.includes('.711') &&
          pair[1].mix.kick.pan > 0.1
        );
      })
    );
    // Undo after a bar has committed the mute must also clear its original gate.
    await p.click('#duo0 .duoNav [data-voice=hat]');
    await p.keyboard.press('Alt+Backspace');
    await p.waitForFunction(() => live.P.v.some(v => v.name === 'hat' && v.mute));
    await p.click('#duo0 .duoRail [data-voice=hat][data-off]');
    await p.waitForFunction(() => !live.P.v.find(v => v.name === 'hat').mute && R.tracks.get('hat').audible);
    await p.click('#duo0 .duoFree');
    assert.ok(await ev(() => $('duo0').querySelector('.duoFree').hidden));
    await p.click('#auto');
    assert.ok(await ev(() => playing && !isDirecting()));
    await ev(() => {
      stop(true);
      saveNow();
    });
    await p.reload();
    await p.click('#duoBook');
    await p.click('#memList button:has-text("Dissonance")');
    assert.equal(await p.inputValue('#memNote'), 'Frottement sur les accords');
    await p.click('#memForget');
    assert.equal(await p.locator('#memList button:has-text("Dissonance")').count(), 0);
    await p.click('#memClose');
    // Free mode must keep an unfinished draft through its four-bar rewrite too.
    await p.selectOption('#editTarget', '0');
    await p.selectOption('#lcStyle', 'classic');
    await p.click('#auto');
    await p.waitForFunction(() => auto && playing);
    await edit('#code', '.589');
    await p.keyboard.press('Control+Enter');
    await p.waitForFunction(() => auto && live.code.includes('.589'));
    const incomplete = (await p.inputValue('#code')) + '\n// passage libre';
    await p.fill('#code', incomplete);
    await p.waitForFunction(() => curBar >= 8 && !pend);
    assert.ok(await ev(() => auto && live.code.includes('.589') && ta.value.endsWith('passage libre')));
    await p.click('#auto');
    assert.ok(await ev(() => playing && !auto && ta.value.endsWith('passage libre')));
    await ev(() => stop(true));
    await p.setViewportSize({ width: 390, height: 844 });
    const first = await p.locator('#code').boundingBox(),
      second = await p.locator('#codeB').boundingBox();
    assert.ok(first.height > 90 && second.height > 90 && first.y + first.height <= second.y);
    assert.deepEqual(errors, []);
    console.log('OK · reload, selective forgetting, manual handoff and compact layout');
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
