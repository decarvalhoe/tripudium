'use strict';
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');

function run(args, input = '', success = true) {
  const res = spawnSync(process.execPath, [path.join(__dirname, '../outils/tripu.cjs'), ...args], {
    encoding: 'utf8',
    input,
    timeout: 45000,
    maxBuffer: 1 << 22
  });
  if (res.error) throw res.error;
  const json = JSON.parse(res.stdout);
  assert.equal(res.status, success ? 0 : 1, res.stderr || JSON.stringify(json.error));
  assert.equal(json.ok, success);
  return json;
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tripu-score-'));
const a = path.join(dir, 'a.wav'),
  b = path.join(dir, 'b.wav');
const example = path.join(__dirname, '../docs/fil-de-cuivre.txt');
try {
  const schema = run(['schema']);
  assert.deepEqual(schema.ranges.cut, [40, 16000]);
  assert.ok(schema.numeric.includes('gain') && schema.globals.includes('scale'));
  assert.ok(schema.instruments.some((v) => v.kind === 'acid' && v.pitched));
  assert.equal(run(['check', '-', '--bars', '17'], 'kick "x"', false).error.reason, 'usage');
  assert.equal(run(['check', '-'], '// essai\r\nbpm 110\r\nvoixInconnue "x"', false).error.line, 3);
  const test = run(
    ['check', '-', '--bars', '2', '--events'],
    '// local\nbpm 120\nkick "x*4"\n_pad "0"\nbass "~ 0 ~ 0" gain 0\nacid "g3 ~ ~ ~" oct 1'
  );
  assert.equal(test.attacks, 10);
  assert.deepEqual(test.voices.at(-1).pitch, [67, 67]);
  assert.ok(test.voices[1].mute && test.voices[1].attacks === 0);
  assert.deepEqual(test.warnings, [{ reason: 'no_attacks', voice: 'bass', line: 5 }]);
  assert.equal(test.events[0].line, 3);
  assert.equal(test.events[0].column, 7);
  assert.equal(test.events[0].beat, 1);
  assert.equal(test.events.at(-1).seconds, 3.5);
  const first = run(['preview', example, '--wav', a, '--events']);
  const again = run(['preview', '-', '--wav', b], fs.readFileSync(example, 'utf8'));
  assert.equal(first.attacks, first.events.length);
  assert.deepEqual(first.voices, again.voices);
  assert.equal(first.revision, again.revision);
  // Offline Web Audio can round the same mix differently in a new Chrome process.
  // Compare all 16-bit samples, along with the exact score revision and timing.
  const left = fs.readFileSync(a), right = fs.readFileSync(b);
  assert.deepEqual(left.subarray(0, 44), right.subarray(0, 44));
  assert.equal(first.audio.frames, again.audio.frames);
  let max = 0, power = 0;
  for (let offset = 44; offset < left.length; offset += 2) {
    const difference = Math.abs(left.readInt16LE(offset) - right.readInt16LE(offset));
    max = Math.max(max, difference);
    power += difference * difference;
  }
  const rms = Math.sqrt(power / (first.audio.frames * 2));
  assert.ok(max <= 4 && rms < .7, JSON.stringify({max, rms}));
  assert.equal(first.audio.sampleRate, 48000);
  assert.ok(first.audio.peakDbfs > -25 && first.audio.peakDbfs < 0);
  assert.equal(run(['preview', example, '--wav', a], '', false).error.reason, 'exists');
  const bytes = fs.readFileSync(a);
  assert.equal(bytes.readUInt32LE(40), first.audio.frames * 4);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), first.audio.sha256);
  console.log('OK · schéma, ligne, voix et événements, deux rendus comparés en PCM, WAV protégé', {max, rms});
} finally {
  for (const file of [a, b]) if (fs.existsSync(file)) fs.unlinkSync(file);
  fs.rmdirSync(dir);
}
