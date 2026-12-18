// node tests/direction.cjs index.html [rapport.json] [--plein]
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const browser = await require('playwright-core').chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage(),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, "..", "index.html"))).href);
    const full = process.argv.includes('--plein');
    const ids = await p.evaluate(() => Object.keys(artDirection.portraits)),
      report = {},
      vocabulary = new Set();
    for (const id of ids) {
      const r = await p.evaluate(
        ({ id, full }) => {
          function check(test, why) {
            if (!test) throw Error(id + ' ' + why);
          }
          const A = artDirection,
            spec = studies[id],
            briefs = ['deep', 'story', 'peak'];
          const aggregate = {
            phrases: 0,
            overlaps: 0,
            gestures: 0,
            handovers: 0,
            protected: 0,
            repro: 0,
            checkedBars: 0,
            techniques: [],
            intents: {},
            states: {},
            exceptions: [],
            maximumAddedOnsets: 0
          };
          let timings = [],
            dictionary = new Set(),
            bads = new Set();
          const plans = full
            ? [
                [8, spec.length, 'wave', spec.demo ?? 541],
                [3, 128, 'wave', spec.demo ?? 541],
                [5, 64, 'peak', 79279],
                [4, 256, 'rise', 56235]
              ]
            : [[3, 128, 'wave', spec.demo ?? 541]];
          const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
          for (const [n, L, arc, s] of plans) {
            const list = buildSet(id, n, spec.bpm, L, s, arc),
              original = JSON.stringify(list);
            for (const brief of briefs) {
              const run = { active: true, list, repeat: false, entries: setTimeline(list, 0, 0) };
              let first = null;
              for (let c = 0; c < endMeasure(run); c += 8) {
                const { item, out, blending, next } = locateSet(run, c);
                A.policy.brief = 'source';
                const raw = planSetBar(run, c);
                A.policy.brief = brief;
                const t0 = performance.now();
                const pair = planSetBar(run, c);
                timings.push(performance.now() - t0);
                aggregate.phrases++;
                aggregate.checkedBars += 8;
                if (blending) aggregate.overlaps++;
                const a = raw[item.side],
                  b = pair[item.side],
                  tr = b.trace;
                const held = raw[1 - item.side];
                if (held) {
                  check(
                    pair[1 - item.side].code === held.code && same(pair[1 - item.side].mix, held.mix),
                    'CUE ou sortante'
                  );
                  aggregate.handovers++;
                }
                check(a.P.offset === b.P.offset && a.P.bpm === b.P.bpm && b.P.v.length === 8, 'timebase');
                if (blending) check(!tr && a.code === b.code && same(a.mix, b.mix), 'mix changed');
                if (tr) {
                  aggregate.states[tr.state] = (aggregate.states[tr.state] || 0) + 1;
                  if (tr.state === 'bypass') bads.add(tr.why);
                  if (tr.motif.length) {
                    if (!first) first = tr.motif;
                    else check(same(tr.motif, first), 'lost theme');
                  }
                  tr.tags.forEach(w => dictionary.add(w));
                }
                const changed = a.code !== b.code;
                if (changed) {
                  aggregate.gestures++;
                  aggregate.intents[brief] = (aggregate.intents[brief] || 0) + 1;
                  aggregate.maximumAddedOnsets = Math.max(aggregate.maximumAddedOnsets, tr.after - tr.before);
                  const compiled = compile(b.code);
                  check(
                    compiled.v.length === 8 && compiled.v.every((v, i) => v.name === a.P.v[i].name),
                    'instrument change'
                  );
                  for (let bar = 0; bar < 8; bar++) {
                    const local = b.age + bar;
                    let sum = 0;
                    const written = a.P.v.reduce((n, v) => n + cyc(v, a.P, local).length, 0);
                    for (let i = 0; i < 8; i++) {
                      const v = b.P.v[i],
                        notes = cyc(v, b.P, local);
                      for (const e of notes) {
                        const midiNote = midi(e.v, b.P, v, 0);
                        check(
                          Number.isFinite(midiNote) &&
                            midiNote >= 0 &&
                            midiNote <= 127 &&
                            e.d > 0 &&
                            e.b >= 0 &&
                            e.b < 1,
                          'bad pitch or onset'
                        );
                      }
                      if (
                        i === 0 ||
                        i === 1 ||
                        i === 3 ||
                        (id === 'croydon' && i === 4) ||
                        (id === 'nyDub' && i === 4)
                      ) {
                        check(
                          same(a.mix[v.name], b.mix[v.name]) && same(cyc(a.P.v[i], a.P, local), notes),
                          'anchor changed ' + v.name
                        );
                        aggregate.protected++;
                      }
                      sum += notes.length;
                    }
                    check(sum > 0 && sum <= Math.max(80, written + 7), 'density');
                  }
                }
                if (c % 32 === 0 || (changed && c % 24 === 0)) {
                  const twice = planSetBar(run, c)[item.side];
                  check(
                    same(tr, twice.trace) && b.code === twice.code && same(b.mix, twice.mix),
                    'replay differs'
                  );
                  aggregate.repro++;
                }
              }
              check(JSON.stringify(list) === original, 'modified plan');
              run.active = false;
              check(planSetBar(run, 0)[0].code === writeSetPhrase(run.entries[0], 0).code, 'manual');
            }
          }
          // A foreign style and a malformed brief must never modify the running source.
          const list = buildSet(id, 3, spec.bpm, 128, spec.demo ?? 541, 'wave'),
            run = { list, active: true, entries: setTimeline(list, 0, 0) };
          const item = run.entries[0],
            input = writeSetPhrase(item, 32);
          check(A.direct(run, item, 32, input, 'story', true).code === input.code, 'mix guard');
          check(A.direct(run, item, 32, input, 'unknown').code === input.code, 'recipe fallback');
          const other = { ...item, recipe: { ...item.recipe, style: 'house' } };
          check(A.direct(run, other, 32, input, 'story') === input, 'style fallback');
          const first0 = A.inspect(list, 0, 4, 'story'),
            ret = A.inspect(list, 1, 4, 'story');
          check(
            first0.trace.state === 'motif' &&
              ret.trace.state === 'memory' &&
              same(first0.trace.motif, ret.trace.motif),
            'recall ' + JSON.stringify(ret.trace)
          );
          // Replaying the text must recover the same solo and replies, with no
          // metadata inherited from the running director.
          for (const take of [first0, ret]) {
            const replay = compile(take.result.code);
            const played = A.scan(take.result.P, take.age), saved = A.scan(replay, take.age);
            check(same(played.lines, saved.lines), 'recall differs from saved code');
            check(saved.stats[take.trace.changed[0]].count > 0, 'silent theme');
            if (replay.listen) check(saved.sum === take.trace.after, 'wrong audible density');
          }
          const cues = ['rest', 'motif', 'breath', 'turn'].map(tag => daImage.cueFor(id, tag, 1));
          check(
            cues.every((c, i) => c.role === i && VIS.includes(c.mode) && Object.hasOwn(PAL, c.pal)),
            'répertoire visuel'
          );
          check(new Set(cues.map(c => c.mode + '/' + c.pal)).size === 4, 'différencier chaque rôle');
          if (id === 'roDub') {
            const opening = A.inspect(list, 1, 11, 'story');
            check(opening.trace.state === 'leave', 'sortie en creux');
            for (const name of ['wood', 'dub']) {
              const v = opening.result.P.v.find(x => x.kind === name);
              for (let b = 4; b < 8; b++)
                check(cyc(v, opening.result.P, opening.age + b).length === 0, 'espace réservé');
            }
          }
          const plus = artDirection.direct(run, { ...item, energyTarget: 5 }, 32, input, 'peak');
          check(plus.trace.energy > 1, 'energy');
          const loop = A.inspect(list, 2, 4, 'story', 1);
          check(same(first0.trace.motif, loop.trace.motif), 'loop');
          aggregate.techniques = [...dictionary].sort();
          aggregate.exceptions = [...bads];
          timings.sort((a, b) => a - b);
          aggregate.ms95 = +timings[Math.floor(0.95 * timings.length)].toFixed(2);
          aggregate.maxMs = +timings.at(-1).toFixed(2);
          return aggregate;
        },
        { id, full }
      );
      console.log(
        id,
        r.gestures + '/' + r.phrases,
        'mix',
        r.overlaps,
        'ms95',
        r.ms95,
        'vocab',
        r.techniques.length,
        r.exceptions
      );
      report[id] = r;
      r.techniques.forEach(k => vocabulary.add(k));
    }
    const wanted = 'chunk roll rarely iter struct off echo walk add jux follow arp strum mask cut form'.split(
      ' '
    );
    console.log(
      'VOCAB',
      Array.from(vocabulary).sort().join(' '),
      'missing',
      wanted.filter(w => !vocabulary.has(w))
    );
    if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(report, null, 2) + '\n');
    assert.deepEqual(errors, []);
    for (const [id, r] of Object.entries(report)) {
      assert.deepEqual(r.exceptions, [], id);
      assert.ok(r.intents.story && r.intents.deep && r.intents.peak, id);
    }
    if (full) assert.ok(wanted.every(k => vocabulary.has(k)));
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
