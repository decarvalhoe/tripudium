'use strict';
// Checks the export of a score to Ableton Live. Producer Pal is simulated by a
// local HTTP server: the test needs neither Live nor the device.
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { plan, pitchName, options } = require('../outils/vers-live.cjs');

const tool = path.join(__dirname, '../outils/vers-live.cjs');
function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [tool, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '',
      err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', reject);
    const timer = setTimeout(() => child.kill(), 90000);
    child.on('close', (status) => {
      clearTimeout(timer);
      try {
        resolve({ status, json: JSON.parse(out) });
      } catch {
        reject(Error(err || out));
      }
    });
  });
}

// A fake Producer Pal: records the calls, answers like the device.
function fake() {
  const calls = [];
  let tracks = 4;
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => {
      const tool = req.url.replace('/api/tools/', ''),
        args = JSON.parse(body || '{}');
      calls.push({ tool, args });
      const answer = {
        'ppal-connect': () => ({ connected: true, producerPalVersion: '2.6.1', abletonLiveVersion: '12.4.16' }),
        'ppal-update-live-set': () => ({ tempo: args.tempo }),
        'ppal-create-track': () => ({ id: String(100 + tracks), path: `t${tracks++}` }),
        'ppal-create-clip': () => ({ id: String(200 + calls.length), path: args.path, noteCount: args.notes.split('\n').length })
      }[tool]?.();
      res.writeHead(answer ? 200 : 404, { 'content-type': 'application/json' });
      res.end(JSON.stringify(answer ? { result: answer, isError: false } : { result: 'Error: unknown', isError: true }));
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, calls })));
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tripu-live-'));
(async () => {
  try {
    // Live calls MIDI 60 "C3"; Tripudium's documents call it C4.
    assert.equal(pitchName(60), 'C3');
    assert.equal(pitchName(61), 'C#3');
    assert.equal(pitchName(36), 'C1');
    assert.equal(pitchName(0), 'C-2');
    assert.equal(pitchName(127), 'G8');
    assert.equal(options(['a,b.txt']).name, 'a b');
    assert.throws(() => options(['a.txt', '--url', 'http://example.com:3350']), { reason: 'usage' });
    assert.throws(() => options(['a.txt', '--bars', '17']), { reason: 'usage' });

    const score = path.join(dir, 'essai.txt');
    fs.writeFileSync(
      score,
      '// essai\nbpm 120\nkick "x*4"\n_pad "0"\nbass "~ 0 ~ 0" gain 0\nacid "g3 ~ ~ ~" oct 1\nconga "0 3"\nriser "x"\n'
    );
    const dry = await run([score, '--bars', '2', '--plan']);
    assert.equal(dry.status, 0, JSON.stringify(dry.json.error));
    const p = dry.json;
    assert.equal(p.bpm, 120);
    assert.equal(p.name, 'essai');
    assert.deepEqual(
      p.tracks.map((t) => [t.voice, t.drum, t.notes]),
      [
        ['kick', true, 8],
        ['acid', false, 2],
        ['conga', true, 4]
      ]
    );
    // The kick lands on C1, as in a Drum Rack. The note lasts 90 % of its step.
    assert.equal(p.tracks[0].clip.split('\n')[1], 'v113 n0.9/4 C1 1|2');
    // acid "g3" played one octave up is MIDI 67, named G3 in Live.
    assert.match(p.tracks[1].clip, / G3 1\|1$/m);
    // General MIDI congas (64, and 62 for strokes 3 and up, as in the studio
    // export) sit above the first sixteen pads of a Drum Rack.
    assert.match(p.tracks[2].clip, / E3 1\|1$/m);
    assert.match(p.tracks[2].clip, / D3 1\|3$/m);
    assert.deepEqual(
      p.skipped.map((s) => [s.voice, s.reason]).sort(),
      [
        ['pad', 'mute'],
        ['bass', 'silence'],
        ['riser', 'no_midi']
      ].sort()
    );

    const { server, calls } = await fake();
    const url = `http://127.0.0.1:${server.address().port}`;
    try {
      const sent = await run([score, '--bars', '2', '--name', 'Essai, live', '--url', url]);
      assert.equal(sent.status, 0, JSON.stringify(sent.json.error));
      assert.deepEqual(
        calls.map((c) => c.tool),
        ['ppal-connect', 'ppal-update-live-set', ...Array(3).fill(['ppal-create-track', 'ppal-create-clip']).flat()]
      );
      assert.deepEqual(calls[1].args, { tempo: 120 });
      assert.deepEqual(calls[2].args, { path: 't+', name: 'kick', type: 'midi' });
      assert.deepEqual(
        { ...calls[3].args, notes: undefined },
        { path: 't4/s0', name: 'Essai  live', length: '2bar', looping: true, notes: undefined }
      );
      assert.equal(calls[3].args.notes, p.tracks[0].clip);
      assert.deepEqual(
        sent.json.tracks.map((t) => [t.voice, t.track, t.written]),
        [
          ['kick', 't4', 8],
          ['acid', 't5', 2],
          ['conga', 't6', 4]
        ]
      );
      assert.equal(sent.json.tempo, 120);
      assert.equal(sent.json.live.version, '12.4.16');
      assert.ok(!('clip' in sent.json.tracks[0]) && !sent.json.warnings);

      calls.length = 0;
      const kept = await run([score, '--bars', '1', '--keep-tempo', '--url', url]);
      assert.equal(kept.json.tempo, 'kept');
      assert.ok(!calls.some((c) => c.tool === 'ppal-update-live-set'));
    } finally {
      server.close();
    }

    // Without Producer Pal, the tool stops before writing anything.
    const closed = http.createServer();
    await new Promise((resolve) => closed.listen(0, '127.0.0.1', resolve));
    const port = closed.address().port;
    closed.close();
    const absent = await run([score, '--url', `http://127.0.0.1:${port}`]);
    assert.equal(absent.status, 1);
    assert.equal(absent.json.error.reason, 'live');

    const wrong = await run([score, '--bars', '2', '--plan', '--bars', '3']);
    assert.equal(wrong.json.error.reason, 'usage');

    console.log('OK · hauteurs au nom de Live, batterie en notes de Drum Rack, voix muettes écartées, appels à Producer Pal simulés');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
