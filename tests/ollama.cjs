// No dependency, no external service and no production port required.
'use strict';
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { createServer } = require('../src/ollama.cjs');
(async () => {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const realFetch = global.fetch,
    origin = 'https://decarvalhoe.github.io';
  const post = (
    route,
    body = {},
    session = 'models',
    source = origin,
    method = 'POST',
    host = '127.0.0.1:17854'
  ) =>
    new Promise((resolve, reject) => {
      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: server.address().port,
          path: '/' + route,
          method,
          headers: { Origin: source, Host: host, 'X-Tripudium': session, 'Content-Type': 'application/json' }
        },
        res => {
          let s = '';
          res.setEncoding('utf8');
          res.on('data', d => (s += d));
          res.on('end', () =>
            resolve({ status: res.statusCode, body: s ? JSON.parse(s) : {}, headers: res.headers })
          );
        }
      );
      req.on('error', reject);
      req.end(method === 'OPTIONS' ? undefined : JSON.stringify(body));
    });
  const model = 'fixture:7b',
    requests = [];
  let digest = 'initial',
    bad = false, offline = false;
  global.fetch = async (url, opts) => {
    const data = opts.body ? JSON.parse(opts.body) : {};
    requests.push({ url, data });
    assert.equal(opts.redirect, 'error');
    if (offline) throw Error('Ollama indisponible');
    if (url === 'http://127.0.0.1:11434/api/tags')
      return Response.json({
        models: [
          { name: model, digest, size: 100 },
          { name: 'embed', digest, size: 120 },
          { name: 'alias', digest, size: 100 },
          { name: 'large:cloud', size: 100, digest },
          { name: 'secret', remote_host: 'cloud', size: 200, digest }
        ]
      });
    if (url === 'http://127.0.0.1:11434/api/show') {
      if (data.model === 'embed') return Response.json({ capabilities: ['embedding'] });
      if (data.model === 'alias')
        return Response.json({ capabilities: ['completion'], remote_model: 'remote' });
      return Response.json({ capabilities: ['completion', 'thinking'] });
    }
    assert.equal(url, 'http://127.0.0.1:11434/api/chat');
    assert.equal(data.model, model);
    assert.equal(data.stream, false);
    assert.equal(data.think, false);
    assert.ok(!JSON.stringify(data).includes('PERSONNEL'));
    if (JSON.parse(data.messages[1].content).accent) {
      assert.deepEqual(Object.keys(data.format.properties), ['touch']);
      assert.deepEqual(data.format.required, ['touch']);
    } else assert.equal(data.format.properties.moves.minItems, 3);
    const moves = Array(3).fill({ move: bad ? 'invalid' : 'hook', brief: 'story', unused: true });
    const write =
      data.format.properties.write?.type === 'array'
        ? [Array(16).fill('~'), Array(16).fill('o')]
        : 'hat "~ x" gain .31';
    const touch =
      data.format.properties.touch?.type === 'object'
        ? { 'acid.reso': {wait: 1, points: [1, 3, 1], rest: 0}, 'hat.pan': {wait: 0, points: [-7, -2, -1], rest: 1} }
        : data.format.properties.touch?.type === 'array'
        ? [
            { target: 'hat.pan', points: [10, -5, 3] },
            { target: 'acid.reso', points: [-3, 7, 1] }
          ]
        : 1;
    return Response.json({ message: { content: JSON.stringify({ moves, touch, write }) } });
  };
  try {
    const list = 'local-models';
    assert.equal((await post(list, {}, 'models', 'https://example.com')).status, 403);
    assert.equal((await post(list, {}, 'models', origin, 'POST', 'bad.host')).status, 403);
    assert.equal((await post('api/chat')).status, 404);
    assert.equal((await post('direct')).status, 403);
    assert.equal(requests.length, 0);
    const pre = await post(list, {}, 'models', origin, 'OPTIONS');
    assert.equal(pre.status, 204);
    assert.equal(pre.headers['access-control-allow-origin'], origin);
    const { session, models, hints, mixProtocol, targetMix, pulseMix } = (await post(list)).body;
    assert.ok(targetMix && pulseMix);
    assert.equal(mixProtocol, 'named-v1');
    assert.equal(hints, true);
    assert.deepEqual(models, [{ id: model }]);
    assert.equal((await post('linked', {}, session)).body.linked, true);
    const studio='http://127.0.0.1:17857';
    const other=(await post(list, {}, 'models', studio)).body;
    assert.ok(other.session);
    assert.equal((await post('linked',{model},session,studio)).status,403);
    assert.equal((await post('linked',{model},other.session,studio)).status,200);
    offline=true;
    assert.equal((await post('linked',{model},other.session,studio)).status,503);
    offline=false;
    assert.equal((await post('linked',{model},other.session,studio)).status,200);
    assert.equal((await post('linked',{model:'absent'},other.session,studio)).status,403);
    assert.ok(!requests.some(r=>r.url.endsWith('/chat')));
    assert.equal((await post('linked', {}, 'missing')).status, 403);
    assert.equal((await post('linked', {}, session, 'http://127.0.0.1:17848')).status, 403);
    const ctx = {
      model,
      style: 'roDub',
      niche: 'București',
      bpm: 124,
      energy: 2,
      intent: 'deep',
      section: 1,
      density: 44,
      recent: ['hook'],
      refusals: [['bass', 'repeat']],
      pinned: ['hat'],
      cues: [
        [1, 2, ['hook']],
        [2, 3, []],
        [3, 4, []]
      ],
      prompt: 'PERSONNEL'
    };
    assert.equal((await post('direct', ctx, session, 'http://127.0.0.1:17848')).status, 403);
    assert.equal((await post('direct', { ...ctx, model: 'alias' }, session)).status, 409);
    assert.equal((await post('direct', { ...ctx, refusals: [['a', 'comment']] }, session)).status, 400);
    assert.equal((await post('direct', { ...ctx, prompt: 'x'.repeat(5300) }, session)).status, 413);
    const res = await post('direct', ctx, session);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { moves: Array(3).fill({ move: 'hook', brief: 'story' }) });
    assert.ok(!('hint' in JSON.parse(requests.at(-1).data.messages[1].content)));
    const guide = 'D minor · degrés 0 2 5 0. Résoudre le bois sur la quinte.';
    for (const badGuide of ['x'.repeat(221), 'abc\nxyz', 0, ['invalid'], 'sk-ant-exemple'])
      assert.equal((await post('direct', { ...ctx, guide: badGuide }, session)).status, 400);
    const hint = 'Garde la basse, espace les accords';
    assert.equal((await post('direct', { ...ctx, hint, guide }, session)).status, 200);
    assert.equal(JSON.parse(requests.at(-1).data.messages[1].content).guide, guide);
    assert.equal(JSON.parse(requests.at(-1).data.messages[1].content).hint, hint);
    for (const invalid of ['X'.repeat(241), ' ', 'test\n', ['test'], 3, 'sk-ant-exemple']) {
      assert.equal((await post('direct', { ...ctx, hint: invalid }, session)).status, 400);
    }
    const duet = {
      deck: 'A',
      hands: [['acid', 'cut']],
      choices: [['hat', 'decay', 0.1, 0.07]],
      unrelated: 'PERSONNEL'
    };
    assert.equal((await post('direct', { ...ctx, duet }, session)).body.touch, 1);
    assert.equal(requests.at(-1).data.format.properties.touch.maximum, 1);
    const panel = {
      ...duet,
      knobs: [
        ['acid', 'reso', 30],
        ['hat', 'pan', 50]
      ]
    };
    const gestures = await post('direct', { ...ctx, duet: panel }, session);
    assert.deepEqual(gestures.body.touch, [
      [2, 10, -5, 3],
      [1, -3, 7, 1]
    ]);
    const named = requests.at(-1).data;
    assert.deepEqual(
      new Set(named.format.properties.touch.items.properties.target.enum),
      new Set(['acid.reso', 'hat.pan'])
    );
    const view = JSON.parse(named.messages[1].content).duet;
    assert.equal(view.controls['hat.pan'], 50);
    assert.equal(view.knobs, undefined);
    assert.equal(view.choices, undefined);
    const targeted = { ...panel, choices: [], signs: [1, -1] };
    const chosen = await post('direct', { ...ctx, duet: targeted }, session);
    assert.deepEqual(chosen.body.touch, [[1, 0, 1, 3, 1], [2, -7, -2, -1, 0]]);
    const contract = requests.at(-1).data.format.properties.touch;
    assert.equal(contract.additionalProperties, false);
    assert.deepEqual(contract.required, ['acid.reso', 'hat.pan']);
    assert.ok(contract.properties['hat.pan'].properties.points.items.enum.every(x => x <= 0));
    assert.equal((await post('direct', { ...ctx, duet: { ...targeted, signs: [-1, -1] } }, session)).body.touch, 0);
    for (const signs of [[], [1], [1, 2], [1, 0, 1], 'all'])
      assert.equal((await post('direct', { ...ctx, duet: { ...targeted, signs } }, session)).status, 400);
    assert.equal((await post('direct', { ...ctx, duet: { ...panel, signs: [0, 1] } }, session)).status, 400);
    const pulse = {
      ...ctx, accent: { move: 'keep', brief: 'deep', private: 'PERSONNEL' }, cues: [[1, 2, ['bass']]],
      duet: { ...targeted, last: [['hat', 'pan', -6]] }
    };
    const again = await post('direct', pulse, session);
    assert.deepEqual(again.body, { touch: chosen.body.touch });
    const view2 = JSON.parse(requests.at(-1).data.messages[1].content);
    assert.deepEqual(view2.duet.last, [['hat', 'pan', -6]]);
    assert.deepEqual(view2.accent, { move: 'keep', brief: 'deep' });
    for (const change of [
      { accent: { move: 'bass', brief: 'deep' } }, { writing: {} }, { duet: undefined },
      { duet: { ...targeted, last: [['bass', 'cut', 3]] } }, { cues: ctx.cues }, { accent: null }
    ]) assert.equal((await post('direct', { ...pulse, ...change }, session)).status, 400);
    const duplicate = {
      ...duet,
      knobs: [
        ['hat', 'pan', 50],
        ['hat', 'pan', 40]
      ]
    };
    assert.equal((await post('direct', { ...ctx, duet: duplicate }, session)).status, 400);
    const absent = await post('direct', { ...ctx, duet: { ...duet, knobs: [['hat', 'pan', 50]] } }, session);
    assert.equal(absent.body.touch, 0);
    assert.equal(requests.at(-1).data.format.properties.touch.maxItems, 16);
    assert.equal(
      (await post('direct', { ...ctx, duet: { ...panel, knobs: [['hat', 'pan', 101]] } }, session)).status,
      400
    );
    assert.equal(
      (await post('direct', { ...ctx, duet: { ...duet, choices: [['kick', 'master', 1, 2]] } }, session))
        .status,
      400
    );
    const writing = {
      deck: 'A',
      code: 'bpm 128\nhat "~ x"',
      locked: ['bass'],
      held: ['acid.cut'],
      played: [['hat', 2]],
      master: [-18, null],
      globals: ['bpm'],
      voices: ['hat', 'bass'],
      parameters: ['gain'],
      unused: 'PERSONNEL'
    };
    const composed = await post('direct', { ...ctx, duet, writing }, session);
    assert.equal(composed.body.write, 'hat "~ x" gain .31');
    assert.equal(composed.body.touch, 1);
    const sent = requests.at(-1).data;
    assert.ok(sent.format.required.includes('write'));
    assert.equal(JSON.parse(sent.messages[1].content).writing.code, writing.code);
    const focus = { ...writing, patternOnly: 'hat', pitched: false };
    const grid = await post('direct', { ...ctx, writing: focus }, session);
    assert.equal(grid.body.write[1].length, 16);
    assert.deepEqual(requests.at(-1).data.format.properties.write.items.items.enum, ['~', 'x', 'o']);
    assert.equal(
      (await post('direct', { ...ctx, writing: { ...focus, patternOnly: 'bass' } }, session)).status,
      400
    );
    for (const code of ['// note privée', 'kick "x" sound @local', 'x'.repeat(6801)])
      assert.equal((await post('direct', { ...ctx, writing: { ...writing, code } }, session)).status, 400);
    bad = true;
    assert.equal((await post('direct', ctx, session)).status, 422);
    digest = 'changed';
    assert.equal((await post('direct', ctx, session)).status, 409);
    assert.equal(requests.filter(r => r.url.endsWith('/chat')).length, 11);
    console.log(
      'OK · origines, sessions, modèles locaux, schéma fermé, filtrage, refus, remplacement du modèle'
    );
  } finally {
    global.fetch = realFetch;
    server.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
