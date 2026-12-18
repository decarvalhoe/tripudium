// node tests/gestes-agent.cjs — Chrome isolé, aucune connexion ni sortie audible.
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
const { music, output } = require('../src/abonnements.cjs');
(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 960 } }),
      errors = [],
      packets = [];
    p.on('pageerror', e => errors.push(e.message.slice(0, 120)));
    const moves = ['bass', 'keep', 'rest'].map(move => ({ move, brief: 'deep' }));
    await p.route(/^https?:/, async r => {
      const req = r.request(),
        u = new URL(req.url());
      if (u.port !== '17854') return r.abort();
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST',
        'access-control-allow-headers': 'Content-Type,X-Tripudium',
        'access-control-allow-private-network': 'true'
      };
      if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      if (u.pathname === '/local-models')
        return r.fulfill({ headers, json: { session: 'demo', mixProtocol: 'named-v1', targetMix: true, pulseMix: true, hints: true, models: [{ id: 'test' }] } });
      packets.push(req.postDataJSON());
      const current = packets.at(-1);
      if (current.accent) {
        // Extra fields cannot replace a planned move or grant a writing turn.
        const idx = current.duet.knobs.findIndex(([n,k]) => n === 'deck' && k === 'mid') + 1;
        return r.fulfill({headers, json: {
          moves: Array(3).fill({move:'hook',brief:'peak'}), write: 'kick "x"',
          touch: [[idx, 1, 4, 2]]
        }});
      }
      if (current.duet?.signs) {
        const wrong = packets.at(-1).hint.includes('inverse');
        return r.fulfill({headers, json: {moves, touch: [[1, 0, wrong ? 3 : -3, -1], [2, 1, 3, 2]]}});
      }
      const addr = (name, key) =>
        packets.at(-1)?.duet?.knobs?.findIndex(([n, k]) => n === name && k === key) + 1;
      const routes = [addr('deck', 'mid'), addr('master', 'feedback')].filter(Boolean);
      return r.fulfill({
        headers,
        json: {
          moves,
          touch: [[1, 2, 4, 1], [2, -2, -5, 2], ...routes.map(i => [i, 0, 48, -12])]
        }
      });
    });
    await p.goto(
      pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=acidTek&set=128.peak.141425'
    );
    const ask = async r => p.evaluate(r => TripudiumLive.request(r), r);
    const result = await p.evaluate(() => {
      const code =
        'bpm 128\nscale a minor\nkick "x*4"\nacid "0 ~ 2 ~ 4 ~ 2 ~" cut 420..1800/4:sin reso 8\nhat "~ x"';
      const P = compile(code),
        first = TripudiumLive.request({ op: 'score.read', deck: 'A' });
      const pools = new Set(),
        ranks = new Set(),
        measure = new Set();
      for (const style of Object.keys(studies)) {
        const read = TripudiumLive.request({ op: 'direction.read', style });
        const assessment = TripudiumLive.request({ op: 'score.assess', code, style, bars: 4 });
        if (!read.ok || !assessment.ok || read.brief.style !== style || assessment.heard.attacks !== 36)
          throw Error(style + JSON.stringify(assessment));
        const patterns = musicalReply.candidates(P, P.v[1], { style, age: 0, seed: 43 }).map(x => x.pattern);
        if (!patterns.length) throw Error(style);
        ranks.add(patterns.join('/'));
        pools.add(patterns.sort().join('/'));
        measure.add(JSON.stringify(assessment.heard));
      }
      const end = TripudiumLive.request({ op: 'score.read', deck: 'A' });
      return [
        pools.size,
        ranks.size,
        measure.size,
        first.code === end.code && first.revision === end.revision
      ];
    });
    assert.ok(result[0] === 1 && result[1] > 1 && result[2] > 1 && result[3], JSON.stringify(result));
    console.log('45 niches · mêmes possibilités, classements et mesures distincts', result);
    const read = (deck = 'A') => ask({ op: 'knobs.read', deck });
    const play = (r, paths, extra = {}) =>
      ask({
        op: 'knobs.play',
        deck: r.deck,
        title: r.title,
        session: r.session,
        revision: r.revision,
        token: r.token,
        paths,
        ...extra
      });
    await p.click('#auto');
    await p.waitForFunction(() => playing && isDirecting() && live.origin && showRun.flow.history.length);
    await p.click('#lcAgent');
    await p.click('#duetDesk > summary');
    const grant = mode => p.selectOption('#duetMode0', mode);
    const initial = await read();
    assert.equal((await play(initial, [[1, 1]])).error.reason, 'revoked');
    await grant('suggest');
    assert.equal((await play(initial, [[1, 1]])).error.reason, 'stale');
    await p.click('#duetMotion0');
    const pending = (await read()).pending;
    assert.ok(pending.paths.length > 1 && pending.status === 'waiting');
    await p.click('#duetNo0');
    assert.equal((await read()).pending, null);
    await grant('direct');
    const a = await read(),
      other = await read('B');
    assert.ok(a.knobs.length > 8);
    assert.equal((await play(other, [[1, 6]])).error.reason, 'revoked');
    const address = (name, key) => a.knobs.findIndex(([x, y]) => x === name && y === key) + 1;
    const cut = address('acid', 'cut'),
      res = address('acid', 'reso'),
      pan = address('hat', 'pan');
    assert.ok(cut && res && pan, JSON.stringify(a.knobs));
    for (const paths of [
      [
        [cut, 2],
        [cut, 1]
      ],
      [
        [cut, 2],
        [0, 2]
      ],
      [[res, 101]],
      [[pan, 0.1]],
      [[pan, ...Array(33).fill(0)]],
      []
    ])
      assert.equal((await play(a, paths)).error.reason, 'paths');
    assert.equal((await play(a, [[pan, 9]], { bar: 0 })).error.reason, 'late');
    assert.equal((await play(a, [[pan, 9]], { revision: -1 })).error.reason, 'stale');
    const paths = [
      [cut, 9, -7, 12],
      [res, -4, 6, 2],
      [pan, 12, 6, -6]
    ];
    const out = await play(a, paths, { bars: 4 });
    assert.ok(out.ok && out.status === 'applied' && out.paths.length === 3, JSON.stringify(out));
    const sampled = await p.evaluate(start => {
      const d = live,
        v = d.P.v.find(x => x.name === 'acid'),
        bar = Math.floor(start),
        local = bar - (d.P.offset || 0);
      const trace = modSurface.beginBar(bar, null),
        positions = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
      const sample = record =>
        positions.map((t, j) => {
          const w = modSurface.play(d, 0, v, record, j, local, t);
          return [w.p.cut(local + t), w.p.reso(local + t)];
        });
      const liveValues = sample(trace),
        replay = sample(modSurface.beginBar(bar, structuredClone(trace.moves)));
      return {
        same: JSON.stringify(liveValues) === JSON.stringify(replay),
        steps: trace.moves[0]?.[2]?.length
      };
    }, out.bar - 1);
    assert.ok(sampled.same && sampled.steps >= 3, JSON.stringify(sampled));
    const timings = await p.evaluate(
      ({ a, paths }) => {
        const start = performance.now();
        for (let i = 0; i < 100; i++) {
          const result = TripudiumLive.request({ ...a, op: 'knobs.play', bars: 4, paths });
          if (!result.ok) throw Error(JSON.stringify(result));
        }
        return performance.now() - start;
      },
      { a, paths }
    );
    console.log('100 lots × 3 courbes', timings.toFixed(2), 'ms · relecture', sampled);
    await p.waitForFunction(() =>
      TripudiumLive.inspect('A').recent.some(
        e => e.voice === 'hat' && Number.isFinite(e.controls.pan) && Math.abs(e.controls.pan) > 0.001
      )
    );
    await p.click('#lcDesk [data-close]');
    await p.evaluate(() => {
      modSurface.open(0, 'acid');
      const node = $('mrDials').querySelector('[data-key="cut"] .knobFace');
      node.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    });
    const owner = key =>
      p.evaluate(
        k =>
          TripudiumLive.inspect('A')
            .score.voices.find(v => v.name === 'acid')
            .controls.find(c => c.param === k).owner,
        key
      );
    assert.equal(await owner('cut'), 'dj');
    assert.equal(await owner('reso'), 'agent');
    assert.equal((await play(a, paths)).error.reason, 'held_by_dj');
    const fresh = await read();
    assert.ok(!fresh.knobs.some(([v, k]) => v === 'acid' && k === 'cut'));
    assert.equal((await play(a, [[res, -2]])).error.reason, 'stale');
    await p.click('#lcAgent');
    await grant('observe');
    assert.equal(await owner('reso'), 'score');
    assert.equal(await owner('cut'), 'dj');
    await grant('direct');
    await p.check('#duetLoop0');
    const last = await p.evaluate(() => TripudiumLive.inspect('A').history.at(-1)?.id ?? 0);
    await p.waitForFunction(
      id =>
        TripudiumLive.inspect('A').history.some(
          h => h.id > id && h.status === 'applied' && h.duration === 2 && h.paths?.length
        ),
      last,
      { timeout: 12500 }
    );
    const autoplay = await p.evaluate(() => TripudiumLive.inspect('A').history.at(-1));
    assert.ok(autoplay.paths.every(([name, k]) => name !== 'kick' && !(name === 'acid' && k === 'cut')));
    await grant('observe');
    assert.ok(!(await p.isChecked('#duetLoop0')));
    await grant('direct');
    await p.check('#mixGrant0');
    await p.selectOption('#fxGrant', 'A');
    await p.click('#pilotLocal');
    await p.click('#localList');
    await p.click('#localStart');
    await p.waitForFunction(() => showRun.flow.pilot?.plan.size === 3);
    const received = packets.at(-1);
    assert.ok(received.duet.knobs.length > 8);
    assert.ok(!received.duet.knobs.some(([n,k]) => n === 'kick' && ['pan','buspan','room','busecho'].includes(k)));
    assert.ok(!received.duet.knobs.some(([n,k]) => n === 'kit' && k === 'grouppan'));
    assert.ok(received.duet.knobs.some(([n,k]) => n === 'kick' && k === 'decay'));
    assert.ok(!received.duet.knobs.some(([v, k]) => v === 'acid' && k === 'cut'));
    assert.ok(received.duet.knobs.some(([n, k]) => n === 'deck' && k === 'mid'));
    assert.ok(received.duet.knobs.some(([n, k]) => n === 'master' && k === 'feedback'));
    const task = music(received, false);
    assert.equal(task.schema.properties.touch.type, 'array');
    assert.deepEqual(
      output(
        {
          moves,
          touch: [
            [1, 3],
            [2, -2, 5]
          ]
        },
        task
      ).touch,
      [
        [1, 3],
        [2, -2, 5]
      ]
    );
    assert.equal(
      output(
        {
          moves,
          touch: [
            [1, 3],
            [1, -2, 5]
          ]
        },
        task
      ).touch,
      0
    );
    assert.equal(output({ moves, touch: [[1, 101]] }, task).touch, 0);
    const queued = (await read()).pending;
    assert.equal(queued?.paths?.length, 4, JSON.stringify(queued));
    await p.waitForFunction(id => TripudiumLive.inspect('A').history.some(
      h => h.id === id && h.status === 'applied'
    ), queued.id, { timeout: 41000 });
    const landed = await p.evaluate(
      id => TripudiumLive.inspect('A').history.findLast(x => x.id === id),
      queued.id
    );
    assert.equal(landed?.status, 'applied', JSON.stringify(landed));
    assert.equal(landed?.paths.length, 4);
    assert.equal(landed.source, 'ollama');
    assert.equal(landed.model, 'test');
    assert.deepEqual(
      landed.requested.slice(-2).map(t => t[3]),
      [48, 48]
    );
    assert.deepEqual(
      landed.paths.slice(-2).map(t => t[3]),
      [5, 8]
    );
    assert.ok(
      (await read()).activity.some(
        a => a.source === 'ollama' && a.model === 'test' && a.target[1] === 'feedback'
      )
    );
    assert.deepEqual(
      landed.paths.slice(-2).map(r => r.slice(0, 2)),
      [
        ['deck', 'mid'],
        ['master', 'feedback']
      ]
    );
    assert.ok((await read()).moving.length >= 2);
    console.log('Modèle simulé · quatre courbes appliquées ensemble en mesure', landed.bar);
    await p.waitForFunction(bar => TripudiumLive.inspect('A').pending?.bar === bar + 8, landed.bar);
    const follow = packets.at(-1);
    assert.deepEqual(follow.accent, moves[1]);
    assert.equal(follow.cues.length, 1);
    assert.equal(follow.writing, undefined);
    assert.ok(follow.duet.last.some(([v, k, peak]) => v === 'master' && k === 'feedback' && peak === 8));
    assert.deepEqual(await p.evaluate(() => [...showRun.flow.pilot.plan.values()].map(x => x.move)), ['keep', 'rest']);
    assert.equal((await read()).pending.paths.length, 1);
    await p.uncheck('#localPulse');
    assert.equal((await read()).pending, null);
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !$('lcDesk').open);
    const send = async text => {
      await p.fill('#aiHint', text);
      await p.click('#aiSend');
      await p.waitForFunction(() => !showRun.flow.pilot.job);
    };
    const n = packets.length;
    for (const invalid of ['@__proto__.x', '@deck.unknown', '@deck.mid @deck.mid-', '@acid.cut+']) {
      await send(invalid);
      assert.equal(await p.inputValue('#aiHint'), invalid);
      assert.equal(packets.length, n);
    }
    await p.fill('#aiHint', '');
    await p.focus('#aiTarget');
    assert.equal(await p.locator('#aiTarget option[value="@kick.pan"]').count(), 1);
    await p.selectOption('#aiTarget', '@deck.mid');
    assert.equal(await p.inputValue('#aiHint'), '@deck.mid');
    const cue = '@deck.mid- @master.feedback+';
    await send(cue + ' test inverse');
    assert.equal((await read()).pending, null);
    await send(cue);
    const narrow = packets.at(-1).duet;
    assert.deepEqual(narrow.signs, [-1, 1]);
    assert.deepEqual(narrow.knobs.map(r => r.slice(0, 2)), [['deck', 'mid'], ['master', 'feedback']]);
    assert.deepEqual(narrow.choices, []);
    assert.equal((await read()).pending.paths.length, 2);
    await p.click('#aiClear');
    assert.equal((await read()).pending, null);
    await p.click('#lcAgent');
    console.log('Cibles exactes, sens, commande réservée et retrait du prochain geste vérifiés');
    await grant('observe');
    assert.equal((await read()).pending, null);
    assert.deepEqual(errors, []);
    console.log('OK · accès indépendant, reprise manuelle, rejet atomique, modèle simulé et abonnement');
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e.stack.slice(0, 600));
  process.exitCode = 1;
});
