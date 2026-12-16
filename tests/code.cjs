// Folded lines, automatic layout, code as a picture and the graphic editor.
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
  });
  try {
    const page = await chrome.newPage({ viewport: { width: 1440, height: 900 } }),
      errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const layout = await page.evaluate(() => {
      // Same notes, same settings, at every bar: a layout must never be audible.
      // A value that moves at each reading (pan rand) has nothing to compare.
      const heard = code => {
        const P = compile(code);
        return JSON.stringify(
          Array.from({ length: 16 }, (_, c) =>
            P.v.map(V => [V.name, cyc(V, P, c).map(e => [e.b.toFixed(6), e.d.toFixed(6), e.v, e.tr, e.velocity, ...Object.keys(V.p).sort().filter(k => k !== 'feel' && V.p[k](0.5) === V.p[k](0.5)).map(k => +V.p[k](c + e.b).toFixed(6))])])
          )
        );
      };
      const L = DEFAULTS.map(s => s.code);
      let pilot = '';
      for (const ops of STEPS) L.push((pilot = applyOps(pilot, ops)));
      for (const id of Object.keys(studies)) {
        const s = studies[id];
        L.push(phraseCode(setRecipe({ bpm: s.bpm, length: 128 }, { style: id, mode: s.mode, root: s.root, energy: 4, seed: 541 }), 12));
      }
      for (const code of L)
        for (const cols of [46, 92]) {
          const next = pretty(code, { cols });
          if (heard(next) !== heard(code)) throw Error('layout changes the music: ' + code.slice(0, 60));
          if (pretty(next, { cols }) !== next) throw Error('layout is not stable: ' + code.slice(0, 60));
        }
      return L.length;
    });
    assert(layout > 70);
    await page.evaluate(() => {
      const ok = (v, what) => {
          if (!v) throw Error(what);
        },
        refuses = code => {
          try {
            compile(code);
          } catch {
            return true;
          }
        };
      const P = compile('bpm 130\nbass "0 2\n  | 4 5" gain .5\n  | cut 400\nvisu "<flux!2 code!2>" "<lime rose>"\ntexte "<~ neon>" 0..1/4:up');
      ok(P.v.length === 1 && P.v[0].raw.split('\n').length === 3 && cyc(P.v[0], P, 0).length === 4, 'fold');
      ok(placeOf(P.v[0].raw, P.v[0].line, cyc(P.v[0], P, 0)[2].col).join() === '2,4', 'place of a folded note');
      ok([0, 1, 2, 3].map(c => sceneAt(P, c).mode).join() === 'flux,flux,code,code' && sceneAt(P, 1).pal === 'rose', 'visu pattern');
      ok(P.texte.amount(0) < P.texte.amount(3), 'text amount');
      ok(['visu nimporte lime', 'texte nimporte', '| gain .5'].every(refuses), 'invalid words');
      ok(compile('texte neon 4').texte.amount(0) === 1, 'amount limit');
      ok(compile('hat "0 3 7" chop 8 fit 1').v[0].p.chop(0) === 8, 'chop');
      // Every technique applies to a folded program.
      ok(flatten('bass "0\n  | 2"\n  | gain .5') === 'bass "0 2" gain .5', 'flatten ' + flatten('bass "0\n  | 2"\n  | gain .5'));
      switchBoard(1);
    });
    await page.evaluate(() => play());
    const run = await page.evaluate(async () => {
      ta.value = 'bpm 240\nscale a minor\nvisu "<flux code>" lime\ntexte "<net glitch>" .5\nkick "x*4" gain .8\nbass "0 2" cut 300..900/4';
      hand();
      evaluate();
      const modes = new Set(),
        styles = new Set();
      let lit = 0;
      for (let i = 0; i < 22; i++) {
        await nap(120);
        const s = codeState(performance.now());
        modes.add(vis.mode);
        styles.add(s.code[0]);
        lit = Math.max(lit, s.hits[3]);
      }
      return { modes: [...modes], styles: [...styles], lit, same: ta.value === live.code };
    });
    assert(run.modes.includes('code') && run.modes.includes('flux'), 'score drives the picture');
    assert(run.styles.includes(1) && run.styles.includes(4), 'score drives the text');
    assert(run.lit > 0.2 && run.same, 'played signs');
    // Each text treatment draws something of its own.
    const looks = await page.evaluate(async () => {
      const cv = document.createElement('canvas'),
        draw = createRenderer(cv, 'T'),
        seen = new Set();
      for (const style of ['non', ...Object.keys(TEXTS)]) {
        codeLook = { style, amount: 0.8 };
        // Ripple is intentionally blank when no voice has sounded recently.
        const time = performance.now();
        if (style === 'ripple') playedCode.hit(0, live.P.v[0], { v: 'x' }, time / 1000);
        for (let i = 0; i < 2; i++) draw(time, 160, 90, plain);
        const g = document.createElement('canvas');
        g.width = 160;
        g.height = 90;
        g.getContext('2d').drawImage(cv, 0, 0);
        seen.add(g.toDataURL());
      }
      codeLook = { style: 'auto', amount: 0.6 };
      return [seen.size, Object.keys(TEXTS).length + 1];
    });
    assert.equal(looks[0], looks[1], 'text treatments');
    // A slider writes the score and is heard without an evaluation.
    const knob = await page.evaluate(async () => {
      await nap(100);
      const k = knobs.find(k => k.name === 'kick' && k.key === 'gain');
      ta.focus();
      ta.setSelectionRange(k.at + 1, k.at + 1);
      openKnob();
      const i = $('knobPop').querySelector('input');
      i.value = 0.25;
      i.oninput();
      const out = [ta.value === live.code, live.P.v[0].p.gain(0), $('knobPop').hidden, /gain \.?\d/.test(ta.value)];
      closeKnob();
      return out;
    });
    assert(knob[0] && knob[1] < 0.6 && !knob[2] && knob[3], 'slider ' + knob);
    await page.evaluate(() => ta.setSelectionRange(ta.value.length, ta.value.length));
    await page.keyboard.type('\nfm "0" sq');
    assert.deepEqual(await page.evaluate(() => offers.map(o => o[0])), ['squelch']);
    await page.keyboard.press('Escape');
    assert(await page.evaluate(() => playing && !offers.length), 'Escape closes the list, not the sound');
    await page.keyboard.type('u');
    await page.keyboard.press('Tab');
    assert.match(await page.evaluate(() => ta.value), /fm "0" squelch \.7$/);
    // Settings survive a saved session, and an older one without them.
    await page.evaluate(() => {
      codeLook = { style: 'onde', amount: 0.3 };
      repl.light = 'neon';
      const s = JSON.parse(JSON.stringify(snapshot()));
      codeLook.style = 'auto';
      restore(validate(s));
      if (codeLook.style !== 'onde' || repl.light !== 'neon') throw Error('session settings');
      delete s.codeLook;
      delete s.repl;
      restore(validate(JSON.parse(JSON.stringify(s))));
      if (codeLook.style !== 'auto' || repl.light !== 'bloc') throw Error('older session');
    });
    for (const width of [390, 768, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(400);
      assert(
        await page.evaluate(() => !editorVisible() || $('editor').scrollWidth <= $('editor').clientWidth + 1),
        'editor width ' + width
      );
    }
    assert.deepEqual(errors, []);
    console.log('OK · ' + layout + ' programs laid out, code as picture, sliders, completion, sessions.');
  } finally {
    await chrome.close();
  }
})();
