'use strict';
// Completely offline. Fake both adapters and the Ollama response, including a
// blocked inference. A real Live Set is never selected by this test.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const http = require('node:http');
const { Desk, choices, validate, cast, renderLane, decide } = require('../src/ableton.cjs');
const { server, studio } = require('../outils/direct-live.cjs');
const score = {
  deck: 'A',
  bpm: 120,
  start: 0,
  lanes: [
    {
      role: 'lead',
      notes: [
        [0, 60, 0.2, 85],
        [12, 67, 0.25, 86]
      ]
    },
    { role: 'bass', notes: [[0.5, 36, 0.4, 89]] }
  ]
};
async function protocol() {
  assert.throws(() => validate({ ...score, lanes: [...score.lanes, score.lanes[0]] }));
  assert.throws(() => validate({ ...score, lanes: [{ role: 'lead', notes: [[16, 63, 0.2, 90]] }] }));
  assert.throws(() => validate({ ...score, lanes: [{ role: 'lead', notes: [[0, 'C3', 0.2, 90]] }] }));
  assert.throws(() => validate({ ...score, lanes: [{ role: 'lead', notes: [[0, 62, 0.2, Infinity]] }] }));
  const g = { role: 'lead', move: 'repondre', trim: -1, pan: 18 };
  const r = renderLane(score.lanes[0], g);
  assert.match(r.notes, /C3 1\|1/);
  assert.equal(r.count, 3);
  assert.match(r.envelopes, /3\|1 0.18/);
  assert.equal(renderLane(score.lanes[0], g, false).envelopes, null);
  const locked = renderLane(score.lanes[1], { ...g, role: 'bass', move: 'suspendre' });
  assert.match(locked.envelopes, /pan: 1\|1 0 \/ 2\|1 0 \/ 3\|1 0 \/ 4\|1 0 \/ 5\|1 0/);
  const hot = decide({ lanes: [{ role: 'lead', level: 0.96 }], master: 0.8 }, 1, g);
  assert.equal(hot.source, 'niveau');
  assert.equal(hot.trim, -3);
  const bank = await choices(async (tool, args) => {
    if (tool === 'create-device') return { instruments: ['Operator', 'Browser'] };
    if (args.action === 'list-plugins')
      return {
        plugins: [
          { vendor: 'Vendor', name: 'Synth', format: 'VST3' },
          { vendor: 'Vendor', name: 'Synth,Other', format: 'VST3' }
        ]
      };
    return { items: [{ path: 'C:/Core Library/' + args.query + (args.kind === 'preset' ? '.adv' : '.adg') }] };
  });
  const vst = 'VST3 · Vendor · Synth';
  assert.deepEqual(bank.get(vst), { deviceName: 'Plug-Ins/VST3/Vendor/Synth' });
  assert(!bank.has('Browser'));
  assert(![...bank.keys()].some((n) => n.includes(',')));
  const reply = await cast(score, bank, 'model', '', async (_, schema, system, payload) => {
    assert.equal(payload.profile.lead.medianBeats, 0.25);
    assert(!schema.properties.lead.enum.includes('Analog Slow Sweep Pad'));
    assert(!schema.properties.lead.enum.includes('Sub Sine Bass'));
    return { lead: vst, bass: 'Sub Sine Bass' };
  });
  assert.equal(reply.lead, vst);
  await assert.rejects(cast(score, bank, 'model', '', async () => ({ lead: 'C:/OtherFile', bass: 'Operator' })));
}
function mock() {
  const t = {
    id: '87',
    name: 'TRP.test.lead',
    role: 'lead',
    instrument: 'Operator',
    device: '88',
    clips: ['89', '90']
  };
  const row = {
    id: t.id,
    name: t.name,
    path: 't3',
    type: 'midi',
    devices: [{ id: '88' }],
    arrangementClipCount: 0,
    sessionClips: t.clips.map((id, i) => ({ id, name: t.name + '.' + 'ab'[i], path: 't3/s' + i }))
  };
  const info = {
    session_instance_id: 'test',
    tempo: 142,
    is_playing: false,
    current_song_time: 8,
    tracks: [{ index: 3, name: t.name }],
    signature_numerator: 4,
    signature_denominator: 4
  };
  const log = [];
  const flags = { foreign: false };
  const pilot = {
    async call(cmd, p) {
      log.push([cmd, p]);
      switch (cmd) {
        case 'get_session_info':
          return structuredClone(info);
        case 'get_playing_clips':
          return { clips: flags.foreign ? [{ track_index: 2 }] : [] };
        case 'jump_to_time':
          info.current_song_time = p.beat_time;
          return {};
        case 'get_mix_snapshot':
          return {
            master: { level: 0.56, left: 0.51, right: 0.54 },
            tracks: [{ name: t.name, index: 3, meter_level: 0.47 }]
          };
        case 'fire_scene_clips':
          return { fired_tracks: p.track_indices };
        default:
          throw Error(cmd);
      }
    }
  };
  const send = async (cmd, p) => {
    log.push([cmd, p]);
    if (cmd === 'read-track') return structuredClone(row);
    if (cmd === 'read-live-set') return { sceneCount: 8, tracks: [row] };
    if (cmd === 'update-clip') {
      assert.notEqual(p.id, t.clips[row.playingSlotIndex]);
      assert.equal(p.preTransforms, 'delete');
      return { id: p.id, noteCount: p.notes?.split('\n').length ?? 0 };
    }
    if (cmd === 'playback') {
      if (p.action === 'play-session-clips') {
        assert(!info.is_playing, 'must not restart a running transport');
        row.playingSlotIndex = 0;
        info.is_playing = true;
      } else if (p.action === 'stop-session-clips') {
        delete row.playingSlotIndex;
      } else if (p.action === 'stop') info.is_playing = false;
      else assert.fail(p.action);
      return {};
    }
    throw Error(cmd);
  };
  const desk = new Desk({ pilot, send, query: () => new Promise(() => {}) });
  desk.schedule = () => {};
  desk.sessionId = 'test';
  desk.tracks = [t];
  desk.available = ['test'];
  return { desk, info, row, log, flags };
}
async function clock() {
  const { desk, info, row, log, flags } = mock();
  const first = { ...score, lanes: [score.lanes[0]] };
  info.record_mode = true;
  await assert.rejects(desk.start({ score: first }));
  assert(!log.some(([cmd]) => cmd === 'update-clip'));
  info.record_mode = false;
  await desk.start({ score: first, model: 'test' });
  const run = desk.run;
  assert.equal(desk.status.bpm, 142);
  assert.equal(info.current_song_time, 0);
  desk.stage({ score: { ...first, start: 4 } });
  info.current_song_time = 3;
  await desk.tick(run);
  assert(run.thinking);
  assert(!desk.status.queued);
  info.current_song_time = 8;
  await desk.tick(run);
  assert.equal(desk.status.queued.gesture.source, 'studio');
  assert.equal(desk.status.analysis.lanes[0].level, 0.47);
  assert.deepEqual(
    log.filter(([cmd]) => cmd === 'fire_scene_clips'),
    [['fire_scene_clips', { scene_index: 1, track_indices: [3] }]]
  );
  info.current_song_time = 10;
  await desk.tick(run);
  assert.equal(log.filter(([cmd]) => cmd === 'update-clip').length, 2);
  assert.throws(() => desk.stage({ score: { ...first, start: 4 } }));
  row.playingSlotIndex = 1;
  info.current_song_time = 16.5;
  await desk.tick(run);
  assert.equal(desk.status.turn, 2);
  assert.equal(desk.status.queued, null);
  desk.stage({ score: { ...first, start: 8 }, override: { role: 'lead', move: 'pan' } });
  info.current_song_time = 24;
  await desk.tick(run);
  assert.equal(desk.status.queued.gesture.source, 'DJ');
  assert.equal(desk.status.queued.gesture.pan, 24);
  assert.equal(desk.status.override, null);
  assert.match(log.filter(([cmd]) => cmd === 'update-clip').at(-1)[1].envelopes, /3\|1 0.24/);
  await desk.stop();
  assert(!info.is_playing);
  assert.equal(info.current_song_time, 8);
  await desk.start({ score: first });
  flags.foreign = true;
  await desk.stop();
  assert(info.is_playing, 'the DJ started another clip');
  flags.foreign = false;
  info.is_playing = false;
  row.devices[0].id = '111';
  await assert.rejects(desk.start({ score: first }), /modifiés/);
  info.session_instance_id = 'new set';
  await assert.rejects(desk.start({ score: first }), /remplacé/);
}
async function boundary() {
  let calls = 0;
  const app = server({
    handle: async () => {
      calls++;
      return { phase: 'ready' };
    }
  });
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  function post(origin, host = studio.slice(7)) {
    return new Promise((resolve, reject) => {
      const q = http.request(
        {
          host: '127.0.0.1',
          port: app.address().port,
          path: '/live',
          method: 'POST',
          headers: { host, origin, 'content-type': 'application/json', 'x-tripu': 'live' }
        },
        (r) => {
          r.resume();
          resolve(r.statusCode);
        }
      );
      q.on('error', reject);
      q.end('{"action":"start"}');
    });
  }
  try {
    assert.equal(await post('https://other.invalid'), 403);
    assert.equal(await post(studio, 'other.invalid'), 403);
    assert.equal(calls, 0);
    assert.equal(await post(studio), 200);
    assert.equal(calls, 1);
  } finally {
    app.close();
  }
}
(async () => {
  await protocol();
  await clock();
  await boundary();
  console.log(
    'OK · timbres, VST3 simulé, MIDI, enveloppes, relais quantifié, modèle lent, reprise DJ, isolation locale.'
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
