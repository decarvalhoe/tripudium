#!/usr/bin/env node
// Sends a Tripudium score to the Live Set open in Ableton Live, through the
// local REST API of the Producer Pal device. The score is compiled offline by
// outils/tripu.cjs; Live receives one MIDI track and one clip per voice.
'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const usage =
  'node outils/vers-live.cjs FICHIER [--bars 4] [--name NOM] [--keep-tempo] [--plan] [--url http://127.0.0.1:3350]';
const failure = (reason, message) => Object.assign(Error(message), { reason });

// Same drum keys as the studio's MIDI export, plus the General MIDI tom and
// cowbell. Live's Drum Rack kits start at C1 = 36, as in General MIDI.
const DRUMS = { kick: 36, snare: 38, clap: 39, hat: 42, open: 46, rim: 37, tom: 45, cow: 56, conga: 64 };
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const TICK = 1 / 120; // Shortest note of the studio export: 8 ticks at 480 per quarter.

// Live names MIDI 60 "C3". Tripudium's own documents call it C4.
const pitchName = (midi) => NAMES[midi % 12] + (Math.floor(midi / 12) - 2);
const decimal = (x) => String(+x.toFixed(4));

function options([file, ...args]) {
  if (!file || file.startsWith('--')) throw failure('usage', usage);
  const o = { file, bars: 4, url: 'http://127.0.0.1:3350', plan: false, keepTempo: false },
    seen = new Set();
  while (args.length) {
    const k = args.shift();
    if (seen.has(k)) throw failure('usage', usage);
    seen.add(k);
    if (k === '--bars' && /^(?:[1-9]|1[0-6])$/.test(args[0])) o.bars = Number(args.shift());
    else if (k === '--name' && args[0] && !args[0].startsWith('--')) o.name = args.shift();
    else if (k === '--url' && /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):\d+\/?$/.test(args[0]))
      o.url = args.shift().replace(/\/$/, '');
    else if (k === '--plan') o.plan = true;
    else if (k === '--keep-tempo') o.keepTempo = true;
    else throw failure('usage', usage);
  }
  // Producer Pal splits names on commas, one per path.
  o.name = (o.name ?? (file === '-' ? 'Tripudium' : path.basename(file).replace(/\.[^.]+$/, '')))
    .replace(/,/g, ' ')
    .trim()
    .slice(0, 64);
  if (!o.name) throw failure('usage', usage);
  return o;
}

// Turns the JSON of `tripu.cjs check --events` into one clip per voice, in the
// bar|beat notation of Producer Pal.
function plan(check, { name = 'Tripudium' } = {}) {
  if (!check?.ok) throw failure(check?.error?.reason || 'check', check?.error?.message || 'Compilation refusée.');
  if (!Array.isArray(check.events)) throw failure('check', 'La compilation doit inclure les événements.');
  const kinds = new Map(check.voices.map((v) => [v.name, v.kind]));
  const notes = new Map(),
    skipped = [];
  for (const e of check.events) {
    const kind = kinds.get(e.voice);
    let key = e.midi;
    if (key == null) key = kind === 'conga' && +e.articulation >= 3 ? 62 : DRUMS[kind];
    if (key == null) {
      if (!skipped.some((s) => s.voice === e.voice)) skipped.push({ voice: e.voice, reason: 'no_midi' });
      continue;
    }
    key = Math.round(key);
    if (key < 0 || key > 127) {
      skipped.push({ voice: e.voice, reason: 'range', midi: key });
      continue;
    }
    const start = Math.min(e.beat - 1, 4 - 1e-4);
    const length = Math.max(TICK, Math.min(4 - start, e.durationBars * 4 * 0.9));
    const velocity = Math.min(127, Math.max(1, Math.round(113 * Math.sqrt(e.gain))));
    if (!notes.has(e.voice)) notes.set(e.voice, new Map());
    const at = `${e.bar}|${decimal(start + 1)}`,
      slot = `${at} ${key}`,
      lane = notes.get(e.voice),
      previous = lane.get(slot);
    // As in the studio export, one key sounds once per instant: the longer
    // duration and the stronger attack win.
    if (previous) {
      previous.velocity = Math.max(previous.velocity, velocity);
      previous.length = Math.max(previous.length, length);
    } else lane.set(slot, { at, key, velocity, length, order: e.bar * 8 + start });
  }
  const tracks = [];
  for (const voice of check.voices) {
    const lane = notes.get(voice.name);
    if (!lane?.size) {
      if (!skipped.some((s) => s.voice === voice.name))
        skipped.push({ voice: voice.name, reason: voice.mute ? 'mute' : 'silence' });
      continue;
    }
    const list = [...lane.values()].sort((a, b) => a.order - b.order || a.key - b.key);
    tracks.push({
      voice: voice.name,
      kind: voice.kind,
      drum: voice.pitch == null,
      notes: list.length,
      clip: list.map((n) => `v${n.velocity} n${decimal(n.length)}/4 ${pitchName(n.key)} ${n.at}`).join('\n')
    });
  }
  return { name, bpm: check.bpm, bars: check.bars, root: check.root, scale: check.scale, tracks, skipped };
}

function compile(file, bars) {
  const args = [path.join(__dirname, 'tripu.cjs'), 'check', file, '--bars', String(bars), '--events'];
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: [file === '-' ? 'inherit' : 'ignore', 'pipe', 'pipe'] });
    let out = '',
      err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', reject);
    child.on('close', () => {
      try {
        resolve(JSON.parse(out));
      } catch {
        reject(failure('check', (err || out || 'Réponse illisible de tripu.cjs').split('\n')[0].slice(0, 320)));
      }
    });
  });
}

async function call(url, tool, body) {
  let response;
  try {
    response = await fetch(`${url}/api/tools/${tool}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000)
    });
  } catch (e) {
    throw failure('live', `Producer Pal ne répond pas sur ${url}. Ouvrir Live et placer le device Producer Pal dans le set.`);
  }
  const json = await response.json().catch(() => null);
  if (!response.ok || !json || json.isError)
    throw failure('live', `${tool} : ${String(json?.result ?? response.status).slice(0, 320)}`);
  return json.result;
}

async function main(args) {
  const o = options(args);
  if (o.file !== '-' && !fs.existsSync(o.file)) throw failure('input', 'Partition introuvable.');
  const check = await compile(o.file, o.bars);
  const p = plan(check, o);
  const base = { version: 1, command: 'vers-live', ok: true, revision: check.revision, ...p };
  if (o.plan) return base;
  if (!p.tracks.length) throw failure('empty', 'Aucune voix ne joue dans la fenêtre demandée.');
  const connected = await call(o.url, 'ppal-connect', {});
  base.live = { version: connected.abletonLiveVersion, producerPal: connected.producerPalVersion };
  if (!o.keepTempo) await call(o.url, 'ppal-update-live-set', { tempo: p.bpm });
  base.tempo = o.keepTempo ? 'kept' : p.bpm;
  for (const t of p.tracks) {
    const created = await call(o.url, 'ppal-create-track', { path: 't+', name: t.voice, type: 'midi' });
    const where = [created].flat()[0]?.path;
    if (!/^t\d+$/.test(where ?? '')) throw failure('live', `Piste créée sans chemin lisible pour ${t.voice}.`);
    const clip = await call(o.url, 'ppal-create-clip', {
      path: `${where}/s0`,
      name: o.name,
      length: `${p.bars}bar`,
      looping: true,
      notes: t.clip
    });
    t.track = where;
    t.clipId = [clip].flat()[0]?.id ?? null;
    t.written = [clip].flat()[0]?.noteCount ?? null;
    if (t.written !== t.notes) base.warnings = [...(base.warnings ?? []), { voice: t.voice, reason: 'count', expected: t.notes, written: t.written }];
  }
  for (const t of base.tracks) delete t.clip;
  return base;
}

if (require.main === module)
  main(process.argv.slice(2))
    .catch((e) => ({
      version: 1,
      command: 'vers-live',
      ok: false,
      error: { reason: e.reason || e.code || 'runtime', message: String(e.message).split('\n')[0].slice(0, 320) }
    }))
    .then((result) => {
      process.stdout.write(JSON.stringify(result) + '\n');
      process.exitCode = result.ok ? 0 : 1;
    });

module.exports = { plan, pitchName, options };
