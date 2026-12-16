// Run with Node, playwright-core and Chrome. No permission, network or audio hardware needed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function main() {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await chrome.newPage(),
      errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    await page.click('#studio');
    const result = await page.evaluate(async () => {
      function check(v, msg) {
        if (!v) throw Error(msg);
      }
      const before = snapshot(),
        old = { ...before };
      delete old.studio;
      validate(old);
      const bad = structuredClone(before);
      bad.studio.sound.feedback = 1;
      let refused = false;
      try {
        validate(bad);
      } catch {
        refused = true;
      }
      check(refused, 'invalid feedback accepted');
      let bars = 0;
      for (const style of Object.keys(styles)) {
        const s = styles[style],
          recipe = checkRecipe({
            style,
            seed: 731,
            bpm: s.bpm,
            root: s.root,
            mode: s.mode,
            hook: s.hook,
            chords: s.chords[0],
            energy: 4
          });
        for (let part = 0; part < 8; part++) {
          const code = scoreCode(recipe, part);
          check(scoreCode(recipe, part) === code, 'non-deterministic score');
          const p = compile(code);
          check(p.v.length === 8, 'not eight channels');
          for (let i = 0; i < 8; i++) {
            check(
              // A held note fills the bars after its attack.
              p.v.some(v => Array.from({ length: i + 1 }, (_, b) => cyc(v, p, b).some(e => b === i || b + e.b + e.d > i + 0.01)).some(Boolean)),
              'empty bar'
            );
            bars++;
          }
        }
      }
      const recipe = recipeFromControls();
      useScore(0, recipe, true);
      useScore(1, recipe, true);
      for (const i of [0, 1]) {
        check(advanceScore(i, 7) === null && advanceScore(i, 8)?.P.v.length === 8, 'phrase length');
        manual(i);
        check(!advanceScore(i, 16), 'manual takeover');
      }
      for (const text of ['{}', '{"code":"not a score"}', JSON.stringify({ ...recipe, hook: Array(8).fill(null) })]) {
        let accepted = false;
        try {
          parseScore(text);
          accepted = true;
        } catch {}
        check(!accepted, 'invalid score accepted');
      }
      const event = (...data) => midiMessage({ data, target: { name: 'DDJ-FLX4' } });
      event(182, 31, 127);
      check(cross === 0, 'jumped before pickup');
      event(182, 31, 0);
      event(182, 31, 64);
      check(Math.abs(cross - 0.5) < 0.01, 'crossfader');
      event(151, 1, 127);
      event(154, 2, 127);
      check(mix.clap.mute && deckB.mix.hat.solo, 'pads');
      event(151, 16, 127);
      event(176, 4, 89);
      event(176, 4, 50);
      check(mix.kick.db < -10 && consoleMix[0].trim === 0, 'FX pad controls channel gain');
      event(144, 27, 127);
      check(!flxStrip[0], 'exit track mode');
      const bcode = Array.from({ length: 24 }, (_, j) => 'hat' + j + ' "x"').join('\n');
      setB(bcode, 'Bank');
      stepBank(1);
      event(153, 1, 127);
      check(deckB.mix.hat9.mute, 'bank');
      restore(before);
      // Check the actual samples on every channel. A silent master must stay silent while cueing B.
      async function render(mode, cueOnly) {
        const channels = mode === 'four' ? 4 : 2,
          x = new OfflineAudioContext(channels, 24000, 48000);
        x.createMediaStreamDestination = () => x.createGain();
        consoleMix = [newDeck(!cueOnly), newDeck(true)];
        consoleMix[1].cue = true;
        cross = 0;
        phones = 0.5;
        blend = 0;
        R = mk(x);
        R.vol.gain.value = 0.71;
        wireAudio(R, mode);
        for (const unit of [R, R.other]) {
          const P = compile(unit === R ? 'kick "x*4"' : 'pluck "4*8"'),
            v = P.v[0];
          setGains(P, {}, 0, true, unit);
          hit(unit, P, v, cyc(v, P, 0)[0], 0.04, 2, 0, bus(v, unit));
        }
        const buf = await x.startRendering(),
          peaks = [];
        for (let j = 0; j < channels; j++) {
          let pk = 0;
          for (const x of buf.getChannelData(j)) pk = Math.max(pk, Math.abs(x));
          check(pk < 1, 'invalid peak');
          peaks.push(pk);
        }
        const main = mode === 'split' ? 1 : 2;
        check(
          peaks.slice(0, main).every(v => (cueOnly ? v === 0 : v > 0.01)),
          'master leakage or silence ' + peaks
        );
        check(
          peaks.slice(main).every(v => v > 0.01),
          'cue signal missing'
        );
        return peaks;
      }
      const checks = [];
      for (const mode of ['main', 'split', 'four'])
        for (const cueOnly of [true, false]) checks.push(await render(mode, cueOnly));
      return { bars, checks, styles: Object.keys(styles).length };
    });
    assert.deepEqual(errors, []);
    assert.ok(result.styles >= 9);
    assert.equal(result.bars, result.styles * 8 * 8); // styles × sections × bars
    console.log(result);
  } finally {
    await chrome.close();
  }
}
main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
