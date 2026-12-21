// Functional reference tests. They execute only three self-contained MIT Walzer
// modules, without a browser, network, npm install, DSP engine or application changes.
// Run from any directory: node --test /path/to/tripudium/tests/opensource-walzer.cjs
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { stripTypeScriptTypes } = require('node:module');
const { pathToFileURL } = require('node:url');

const pack = path.join(__dirname, '..', 'recherche', 'opensource', 'walzer');
const manifest = JSON.parse(fs.readFileSync(path.join(pack, 'manifest.json'), 'utf8'));
const upstreamCommit = '45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea';
const modules = new Map();

function load(relativePath) {
  if (!modules.has(relativePath)) {
    assert.equal(typeof stripTypeScriptTypes, 'function', 'Node.js 22.13+ with stripTypeScriptTypes is required');
    assert(manifest.scope.executableDemo.includes(relativePath), 'Only the three reviewed autonomous modules may execute');
    const filename = path.join(pack, relativePath);
    const javascript = stripTypeScriptTypes(fs.readFileSync(filename, 'utf8'), {
      mode: 'strip',
      sourceUrl: pathToFileURL(filename).href
    });
    assert(!/^\s*import\s/m.test(javascript), 'The demonstration must have no runtime imports');
    modules.set(relativePath, import('data:text/javascript;base64,' + Buffer.from(javascript).toString('base64')));
  }
  return modules.get(relativePath);
}

const seeded = () => load('upstream/src/core/seeded.ts');
const mixer = () => load('upstream/src/ui/mixer.ts');
const timing = () => load('upstream/src/backends/timing.ts');
const close = (actual, expected, epsilon = 1e-10) => assert(Math.abs(actual - expected) <= epsilon, `${actual} != ${expected}`);
const voice = (settings = {}) => ({ t: 0, d: 0.1, track: 0, bus: 0, src: { wave: 'sine' }, ...settings });
const score = (settings = {}) => ({
  version: 2, bpm: 120, bars: 1, seconds: 2, loop: true,
  tracks: [{ name: 'lead' }], buses: [{}], assets: {}, events: [], ...settings
});

test('the selected files retain their pinned commit, bytes and SHA-256 hashes', () => {
  assert.equal(manifest.upstream.commit, upstreamCommit);
  assert.equal(manifest.scope.runtimeIntegration, false);
  const code = manifest.files.filter(file => file.kind === 'code');
  assert.equal(code.length, manifest.scope.sourceFileCount);
  assert(code.length <= 20, 'Keep a selected pack, not a repository dump');
  const recorded = new Set();
  for (const file of manifest.files) {
    assert(!recorded.has(file.path), 'Duplicate manifest entry: ' + file.path);
    recorded.add(file.path);
    assert.equal(file.commit, upstreamCommit);
    assert(!path.isAbsolute(file.path) && !file.path.split('/').includes('..'));
    assert(file.upstreamUrl.includes('/blob/' + upstreamCommit + '/'));
    const data = fs.readFileSync(path.join(pack, file.path));
    assert.equal(data.length, file.bytes, file.path + ': byte count');
    assert.equal(crypto.createHash('sha256').update(data).digest('hex'), file.sha256, file.path + ': checksum');
    if (file.copyMode === 'verbatim') assert.equal(file.sha256, file.upstreamSha256);
    assert(!/\.(?:wasm|wav|flac|mp3|ogg|aiff|zip)$/i.test(file.path), 'No binary or audio assets in this pack');
  }
  function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else assert(recorded.has(path.relative(pack, full).split(path.sep).join('/')), 'Untracked upstream file: ' + full);
    }
  }
  walk(path.join(pack, 'upstream'));
  assert.match(fs.readFileSync(path.join(pack, 'upstream', 'LICENSE'), 'utf8'), /Copyright \(c\) 2026 Dominik Scholz/);
});

test('musical random values survive reordered, interleaved and repeated evaluation', async () => {
  const { randAt } = await seeded();
  const times = [-2.5, 0, 1 / 3, 2 / 3, 1, 1.25, 8, 8192.5];
  const baseline = new Map(times.map(time => [time, randAt(time, 731)]));
  for (const time of [...times].reverse()) {
    randAt(time + 13, 999);
    randAt(time - 7, 731);
    assert.equal(randAt(time, 731), baseline.get(time));
    assert.equal(randAt(time, 731), baseline.get(time));
  }
  assert.notDeepEqual(times.map(time => randAt(time, 731)), times.map(time => randAt(time, 732)));
});

test('random streams preserve prefixes, range and stream separation', async () => {
  const { randAt, randsAt, streamSeed } = await seeded();
  const seed = streamSeed(91, 1);
  assert.equal(seed, streamSeed(91, 1));
  assert.notEqual(seed, streamSeed(91, 1.5));
  for (const time of [-1.5, 0, 0.25, 1 / 7, 19.75]) {
    const values = randsAt(time, 8, seed);
    assert.equal(values[0], randAt(time, seed));
    assert.deepEqual(values.slice(0, 3), randsAt(time, 3, seed));
    assert(values.every(value => value >= 0 && value < 1 && Number.isFinite(value)));
  }
  assert.equal(randAt(NaN, seed), 0);
  assert.equal(randAt(Infinity, seed), 0);
  assert.deepEqual(randsAt(1, 0, seed), []);
  assert.deepEqual(randsAt(1, Infinity, seed), []);
});

test('smooth noise has no discontinuity at a bar boundary', async () => {
  const { smoothNoiseAt } = await seeded();
  for (const boundary of [-2, 0, 1, 19]) {
    const center = smoothNoiseAt(boundary, 731);
    assert(center >= 0 && center < 1);
    close(smoothNoiseAt(boundary - 1e-6, 731), center, 1e-8);
    close(smoothNoiseAt(boundary + 1e-6, 731), center, 1e-8);
  }
});

test('mute follows a track name through reordering and additions', async () => {
  const { TrackMixer } = await mixer();
  const mix = new TrackMixer();
  mix.toggleMute('bass');
  assert.deepEqual([...mix.silencedTracks(['kick', 'bass', 'lead'])], ['bass']);
  assert.deepEqual([...mix.silencedTracks(['lead', 'pad', 'bass', 'kick'])], ['bass']);
  assert(!mix.isSilenced('pad', ['pad', 'bass']));
});

test('solo can audition a muted track and then restore its prior mute', async () => {
  const { TrackMixer } = await mixer();
  const mix = new TrackMixer();
  const tracks = ['kick', 'bass', 'lead'];
  mix.toggleMute('bass');
  mix.toggleSolo('bass', false, tracks);
  assert(mix.isMuted('bass'), 'Solo must not erase the stored mute');
  assert(!mix.isSilenced('bass', tracks));
  assert.deepEqual([...mix.silencedTracks(tracks)], ['kick', 'lead']);
  mix.toggleSolo('bass', false, tracks);
  assert.deepEqual([...mix.silencedTracks(tracks)], ['bass']);
});

test('additive solo and muting an auditioned track preserve the rest of the mix', async () => {
  const { TrackMixer } = await mixer();
  const mix = new TrackMixer();
  const tracks = ['kick', 'bass', 'lead'];
  mix.toggleSolo('lead');
  mix.toggleSolo('bass', true);
  assert.deepEqual([...mix.silencedTracks(tracks)], ['kick']);
  mix.toggleMute('lead');
  assert(!mix.isSoloed('lead'));
  assert(mix.isSoloed('bass'));
  assert.deepEqual([...mix.silencedTracks(tracks)], ['kick', 'lead']);
  mix.toggleSolo('bass', true);
  assert.deepEqual([...mix.silencedTracks(tracks)], ['lead']);
});

test('a removed solo track cannot silence unrelated tracks and reset clears state', async () => {
  const { TrackMixer } = await mixer();
  const mix = new TrackMixer();
  mix.toggleSolo('old-lead');
  mix.toggleMute('bass');
  assert(!mix.hasSolo(['kick', 'bass']));
  assert.deepEqual([...mix.silencedTracks(['kick', 'bass'])], ['bass']);
  assert.deepEqual([...mix.silencedTracks(['old-lead', 'kick', 'bass'])], ['kick', 'bass']);
  mix.reset();
  assert.deepEqual([...mix.silencedTracks(['old-lead', 'kick', 'bass'])], []);
});

test('unused effect buses do not add a tail; used delays respect the cap', async () => {
  const { ringTime } = await timing();
  const dry = score({ buses: [{ delaytime: 4, delayfeedback: 0.98 }], events: [voice()] });
  assert.equal(ringTime(dry), 0);
  const withDelay = score({ buses: [{ delaytime: 0.5, delayfeedback: 0.5 }], events: [voice({ p: { delay: 0.4 } })] });
  close(ringTime(withDelay, 20), 0.5 * (1 + Math.log(0.01) / Math.log(0.5)));
  assert.equal(ringTime(withDelay), 3, 'The default live look-back is capped');
  assert.equal(ringTime(withDelay, 1), 1);
  const longer = structuredClone(withDelay);
  longer.buses[0].delayfeedback = 0.8;
  assert(ringTime(longer, 20) > ringTime(withDelay, 20));
});

test('reverb tail follows the active bus and its later parameter changes', async () => {
  const { ringTime } = await timing();
  const room = score({ buses: [{ roomsize: 2, roomtype: 'generated' }], events: [voice({ p: { room: 0.5 } })] });
  close(ringTime(room, 10), 2.5);
  room.buses[0].changes = [{ t: 1, roomsize: 4 }];
  close(ringTime(room, 10), 5);
  room.buses[0].roomtype = 'algorithmic';
  close(ringTime(room, 10), 4);
});

test('export includes ungated sample length and adjusts for playback speed', async () => {
  const { exportTail } = await timing();
  const sample = score({
    assets: { cymbal: { frames: 480000, sampleRate: 48000 } },
    events: [voice({ t: 1.5, src: { sample: 'cymbal' }, p: { release: 0.1, speed: 1 } })]
  });
  close(exportTail(sample), 9.75);
  sample.events[0].p.speed = 2;
  close(exportTail(sample), 4.75);
  sample.events[0].p.speed = -2;
  close(exportTail(sample), 4.75);
  sample.events[0].src.gated = true;
  close(exportTail(sample), 0.25); // Gated playback does not render the entire source sample.
});

test('export retains note release and applies one-shot and overall tail limits', async () => {
  const { exportTail } = await timing();
  const held = score({ events: [voice({ t: 1.5, d: 0.2, p: { release: 0.8 } })] });
  close(exportTail(held), 0.75);
  assert.equal(exportTail(score({ loop: false, tail: 4 })), 4);
  assert.equal(exportTail(score({ loop: false })), 0);
  const long = score({ assets: { sample: { frames: 48000 * 1000, sampleRate: 48000 } }, events: [voice({ src: { sample: 'sample' } })] });
  assert.equal(exportTail(long), 15);
});
