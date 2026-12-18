// node tests/generation.cjs [URL] · Chrome, playwright-core. No MIDI device or API needed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');

// Independent SMF decoder for the event types emitted by the arranger.
function checkMidi(bytes, length, style, silent = []) {
  const b = Buffer.from(bytes);
  assert.equal(b.toString('ascii', 0, 4), 'MThd');
  assert.deepEqual([b.readUInt16BE(8), b.readUInt16BE(10), b.readUInt16BE(12)], [1, 9, 480]);
  let cursor = 14;
  const variable = () => {
    let value = 0;
    for (let i = 0; i < 4; i++) {
      const n = b[cursor++];
      value = value * 128 + (n & 127);
      if (n < 128) return value;
    }
    throw Error('invalid MIDI message');
  };
  for (let track = 0; track < 9; track++) {
    assert.equal(b.toString('ascii', cursor, cursor + 4), 'MTrk');
    const end = cursor + 8 + b.readUInt32BE(cursor + 4);
    cursor += 8;
    let ticks = 0,
      notes = 0,
      markers = 0,
      eot = 0;
    const active = new Set(), velocities = [], pitches = new Set();
    while (cursor < end) {
      ticks += variable();
      const status = b[cursor++];
      if (status === 255) {
        const type = b[cursor++],
          size = variable();
        if (type === 6) markers++;
        if (type === 47) eot++;
        cursor += size;
      } else if (status >> 4 === 12) cursor++;
      else {
        const note = b[cursor++],
          velocity = b[cursor++];
        assert.ok(note < 128 && velocity < 128);
        if (status >> 4 === 9) {
          assert.ok(!active.has(note) && velocity > 0);
          active.add(note);
          velocities.push(velocity);
          pitches.add(note);
          notes++;
        } else {
          assert.equal(status >> 4, 8);
          assert.ok(active.delete(note), [style, track, ticks, note, 'off sans attaque'].join(' · '));
        }
      }
    }
    assert.equal(cursor, end);
    assert.equal(eot, 1);
    assert.equal(active.size, 0);
    assert.equal(ticks, length * 1920);
    if (style === 'coincident' && track === 1) {
      assert.equal(notes, 3);
      assert.ok(velocities[0] > velocities[1]);
    }
    if (style === 'bristolRoll') {
      if (track === 2) assert.ok(Math.min(...velocities) < 45 && Math.max(...velocities) > 75, 'snare accents');
      if (track === 3) assert.deepEqual([...pitches].sort(), [42, 44], 'sliced hats');
      if (track === 8) assert.deepEqual([...pitches], [46], 'open hat on a separate MIDI note');
    }
    // A track holds notes exactly when its strip plays somewhere in the score.
    if (track) assert.equal(notes > 0, !silent[track - 1], style + ' track ' + track);
    else assert.equal(markers, length / 8);
  }
  assert.equal(cursor, b.length);
}

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } }),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    await p.click('#createMusic');
    // A duplicate key at zero, another one tick later and a rounded-up last
    // attack must all survive quantisation with a positive gate.
    const collision = await p.evaluate(async () => {
      const song = arrangement(recipeFromControls(), 0);
      const original = visitMeasure;
      try {
        visitMeasure = (s, b, visit) => {
          if (b) return;
          const p = s.programs[0], v = p.v[0];
          for (const [offset,velocity] of [[0,.2],[0,.8],[1,.57],[1919.91,.7]])
            visit(p, v, {b:offset/1920,d:.1,v:'x',velocity},0);
        };
        return Array.from(new Uint8Array(await midiSong(song).arrayBuffer()));
      } finally { visitMeasure = original; }
    });
    checkMidi(collision, 8, 'coincident', [false,true,true,true,true,true,true,true]);
    const coverage = await p.evaluate(() => {
      function check(v, why) {
        if (!v) throw Error(why);
      }
      let bars = 0;
      const counts = {};
      for (const style of Object.keys(styles)) {
        $('genre').value = style;
        $('genre').onchange();
        const hooks = new Set(),
          roots = new Set(),
          bass = new Set();
        for (let n = 1; n <= 128; n++) {
          $('seed').value = n;
          const r = checkRecipe(recipeFromControls()),
            p = compile(scoreCode(r, 2));
          hooks.add(r.hook.join());
          roots.add(r.chords.join());
          bass.add(
            cyc(p.v[3], p, 1)
              .map(e => e.b)
              .join()
          );
        }
        counts[style] = [hooks.size, roots.size, bass.size];
        // Motifs and charts are chosen among good ones, no longer drawn note by note: a hypnotic
        // style has few pitches and one or two visiting chords by design.
        check(hooks.size >= 48 && roots.size >= 8 && bass.size >= 16, 'insufficient variety in ' + style);
        for (let i = 0; i < noteOptions.length; i++) {
          const r = {
            ...recipeFromControls(),
            seed: i + 1,
            mode: noteOptions[i],
            length: i % 2 ? 64 : 128,
            root: keysList[(i * 2) % 12],
            energy: 1 + (i % 5),
            feel: i % 2 ? 0 : 100,
            swing: i % 2 ? 0 : 65,
            variation: 5 - (i % 5)
          };
          r.hook = writeHook(r);
          r.chords = progression(r);
          if (!i) {
            r.hook = [-5, 14, null, 2, 7, 1, 8, -5];
            r.chords = [-4, 7, 0, 2];
          }
          const song = arrangement(checkRecipe(r));
          const names = song.programs[0].v.map(v => v.name).join();
          check(song.programs.length === r.length / 8, 'length');
          for (let k = 0; k < song.programs.length; k++) {
            const code = phraseCode(r, k);
            check(code === phraseCode(structuredClone(r), k), 'seed reproducibility');
            check(song.programs[k].v.map(v => v.name).join() === names, 'inconsistent mixer channels');
          }
          // A held note fills the bars after its attack.
          let held = 0;
          for (let c = 0; c < song.length; c++) {
            let notes = 0;
            visitMeasure(song, c, (p, v, e) => {
              const pitch = midi(e.v, p, v, 0);
              check(pitch > 0 && pitch <= 127 && e.b >= 0 && e.b < 1 && e.d > 0 && e.velocity > 0, 'invalid note');
              notes++;
              held = Math.max(held, c + e.b + e.d);
            });
            check(notes > 0 || held > c + 0.01, 'silent bar ' + c);
            bars++;
          }
        }
      }
      return { counts, bars };
    });
    assert.ok(Object.hasOwn(coverage.counts, 'roDub'));
    assert.equal(coverage.bars, Object.keys(coverage.counts).length * 768);
    console.log(coverage);
    for (const style of Object.keys(coverage.counts)) {
      await p.selectOption('#songDemo', style);
      const midi = await p.evaluate(async () =>
        Array.from(new Uint8Array(await midiSong(arrangement(recipeFromControls())).arrayBuffer()))
      );
      const bars = await p.evaluate(() => recipeFromControls().length);
      assert.ok([64, 128, 256].includes(bars));
      // A București or peak-time title may rest a strip for its whole length: its intention says
      // which. Read that from the score itself.
      const silent = await p.evaluate(() => {
        const song = arrangement(recipeFromControls());
        return song.programs[0].v.map((_, i) => !song.programs.some(P => [0, 1, 2, 3, 4, 5, 6, 7].some(b => cyc(P.v[i], P, b).length)));
      });
      assert.ok(silent.filter(Boolean).length <= (style === 'roDub' || style === 'peakTek' ? 3 : 0), style + ' silent strips');
      checkMidi(midi, bars, style, silent);
    }
    await p.selectOption('#songDemo', 'garage');
    const before = await p.evaluate(() => recipeFromControls());
    await p.click('#families div:nth-child(4) button:last-child');
    await p.click('#reroll');
    const next = await p.evaluate(() => recipeFromControls());
    assert.equal(next.lanes[3], before.seed);
    assert.deepEqual(next.hook, before.hook);
    await p.click('#undoGen');
    assert.deepEqual(await p.evaluate(() => recipeFromControls()), before);
    await p.click('#families div:nth-child(1) button:first-child');
    const same = await p.evaluate(r => {
      const lines = recipe => scoreCode(recipe, 2).split('\n').slice(-8);
      const orig = lines(r),
        now = lines(recipeFromControls());
      return now.map((line, i) => line === orig[i]);
    }, before);
    assert.ok(same.slice(3, 7).every(Boolean) && !same.every(Boolean));
    await p.selectOption('#harmonyGen select:first-child', '3');
    await p.selectOption('#motifGen select:first-child', '7');
    await p.selectOption('#formGen', '128');
    const test = await p.evaluate(async () => {
      function check(v, why) {
        if (!v) throw Error(why);
      }
      const r = recipeFromControls(),
        state = snapshot(),
        old = structuredClone(state);
      delete old.studio.composer;
      validate(old);
      check(r.hook[0] === 7 && r.chords[0] === 3, 'editing');
      for (const bad of [
        { length: 12 },
        { lanes: [1] },
        { swing: 200 },
        { feel: -1 },
        { variation: 0 },
        { code: 'js' }
      ]) {
        let rejected = false;
        try {
          parseScore(JSON.stringify({ ...r, ...bad }));
        } catch {
          rejected = true;
        }
        check(rejected, 'unsafe recipe');
      }
      const before = live.code;
      await hearScore();
      check(previewingScore && !R && !playing && live.code === before, 'preview leaked into live engine');
      endAudition();
      bindings['1/Note/71'] = 'musicGroup1';
      midiMessage({ data: [144, 71, 112] });
      check(recipeFromControls().lanes[1] !== r.lanes[1] && live.code === before, 'MIDI preparation');
      restore(validate(state));
      check(JSON.stringify(recipeFromControls()) === JSON.stringify(r) && locks[3], 'session recall');
      $('partGen').value = 2;
      useScore(0, r, true);
      useScore(1, r, true);
      for (const i of [0, 1]) {
        check(advanceScore(i, 8).code === scoreCode(r, 2, 0, 1), 'extended phrase');
        check(advanceScore(i, 16).code === scoreCode(r, 3), 'section change');
        check(advanceScore(i, 128).code === scoreCode(r, 2, 1), 'new cycle');
      }
      mix.kick.db = -9;
      deckB.mix.kick = { ...freshMix(), db: -8 };
      useScore(0, r, false, true);
      useScore(1, r, false, true);
      check(mix.kick.db === -9 && deckB.mix.kick.db === -8 && !scores.some(Boolean), 'manual recall');
      const saved = JSON.stringify(snapshot());
      const phrase = arrangement(r, 2);
      phrase.length = 2;
      const audio = await renderSong(phrase, {});
      const pcm = new DataView(await pcmWave(audio).arrayBuffer());
      check(
        pcm.getUint32(0) === 0x52494646 &&
          pcm.getUint32(24, true) === 48000 &&
          pcm.getUint16(22, true) === 2 &&
          pcm.getUint32(40, true) === audio.length * 4,
        'audio format'
      );
      for (let i = 0; i < 2; i++) {
        let peak = 0;
        for (const sample of audio.getChannelData(i)) peak = Math.max(peak, Math.abs(sample));
        check(peak > 0.05 && peak < 1, 'audio peak');
      }
      check(JSON.stringify(snapshot()) === saved && !R, 'render mutated a deck');
      return Array.from(new Uint8Array(await midiSong(arrangement(r)).arrayBuffer()));
    });
    checkMidi(test, 128);
    assert.deepEqual(errors, []);
    console.log('OK · variations, sections, édition, écoute, MIDI, WAV, sauvegarde et mix manuel.');
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
