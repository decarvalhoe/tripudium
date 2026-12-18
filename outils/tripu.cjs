#!/usr/bin/env node
// Read-only score tools. All musical work runs inside a disposable, offline copy
// of the studio. No user profile, bridge, providers or live decks are connected.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const usage =
  'node outils/tripu.cjs schema | check FICHIER [--bars 4] [--events] | preview FICHIER --wav NOUVEAU.wav [--bars 4] [--events]';
const failure = (reason, message) => Object.assign(Error(message), { reason });

function options([command, file, ...args]) {
  if (command === 'schema' && file == null) return { command };
  if (!['check', 'preview'].includes(command) || !file || file.startsWith('--')) throw failure('usage', usage);
  const o = { command, bars: 4, events: false },
    seen = new Set();
  while (args.length) {
    const k = args.shift();
    if (seen.has(k)) throw failure('usage', usage);
    seen.add(k);
    if (k === '--events') o.events = true;
    else if (k === '--bars' && /^(?:[1-9]|1[0-6])$/.test(args[0])) o.bars = Number(args.shift());
    else if (k === '--wav' && command === 'preview' && /\.wav$/i.test(args[0])) o.wav = args.shift();
    else throw failure('usage', usage);
  }
  if (command === 'preview' && !o.wav) throw failure('usage', usage);
  if (o.wav && fs.existsSync(o.wav)) throw failure('exists', 'Choisir un nouveau fichier WAV.');
  if (file !== '-' && (!fs.statSync(file).isFile() || fs.statSync(file).size > 128000))
    throw failure('input', 'Partition attendue en texte UTF-8, 32 000 caractères maximum.');
  const fd = file === '-' ? 0 : fs.openSync(file, 'r');
  try {
    const bytes = Buffer.alloc(128001);
    let n = 0,
      read;
    while (n < bytes.length && (read = fs.readSync(fd, bytes, n, bytes.length - n, null))) n += read;
    if (n === bytes.length) throw failure('input', 'Partition trop longue.');
    o.code = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, n)).replace(/\r\n?/g, '\n');
  } finally {
    if (fd !== 0) fs.closeSync(fd);
  }
  if (!o.code.trim() || o.code.length > 32000) throw failure('input', 'Partition vide ou trop longue.');
  return o;
}

// This function is evaluated by Playwright. The score is always data passed
// to Tripudium's parser. No string interpolation into JS or the document.
async function inspect({ command, code, bars, events }) {
  await studioTones.ready;
  const base = { version: 1, command, scope: 'offline' };
  const err = (reason, message, line) => ({ ...base, ok: false, error: { reason, message, line } });
  const round = (x) => +x.toFixed(6);
  if (command === 'schema') {
    const instruments = [...DR, ...SY].map((kind) => ({
      kind,
      pitched: SY.includes(kind),
      sounds: studioTones.options(kind).filter((k) => !studioTones.has(k) || studioTones.available),
      layers: layers.options(kind).filter((k) => !studioTones.has(k) || studioTones.available)
    }));
    return {
      ...base,
      ok: true,
      globals: GLOBALS,
      numeric: NUM,
      ranges: LIM,
      instruments,
      scales: SC,
      spaces: Object.keys(SPACES),
      niches: Object.keys(studies),
      limits: { bars: [1, 16], voices: 24, characters: 32000 },
      positions: { bar: 1, beat: 1, line: 1, column: 1 },
      commands: ['schema', 'check', 'preview']
    };
  }
  let P;
  try {
    P = compile(code);
  } catch (e) {
    return err('compile', e.message, Number.isInteger(e.line) ? e.line + 1 : undefined);
  }
  if (!P.v.length) return err('empty', 'La partition doit contenir au moins une voix.');
  const seed = P.seed || 1,
    random = seeded(seed);
  Math.random = () => random(16777216) / 16777216;
  const song = {
    length: bars,
    seconds: 240 / P.bpm,
    programs: Array(Math.ceil(bars / 8)).fill(P),
    recipe: { bpm: P.bpm, seed }
  };
  const result = {
    ...base,
    ok: true,
    bars,
    bpm: P.bpm,
    root: keysList[P.root],
    scale: Object.keys(SC).find((k) => SC[k] === P.scale),
    seed: P.seed,
    renderSeed: seed,
    seconds: round(song.seconds * bars),
    attacks: 0,
    voices: [],
    warnings: []
  };
  if (events) result.events = [];
  const missing = (id) => id && (id.startsWith('@') || (studioTones.has(id) && !studioTones.available));
  for (const voice of P.v) {
    const { name, kind, mute, line, sound, layer } = voice;
    if (missing(sound) || missing(layer?.sound))
      return err('asset', 'Son indisponible dans le profil isolé.', line + 1);
    result.voices.push({
      name,
      kind,
      line: line + 1,
      mute,
      sound: sound ?? null,
      layer: layer ?? null,
      parameters: Object.keys(voice.p),
      attacks: 0,
      perBar: Array(bars).fill(0),
      pitch: null
    });
  }
  for (let c = 0; c < bars; c++) {
    visitMeasure(song, c, (program, voice, e, index) => {
      const V = e.lock?.sound ? withSound(voice, e.lock.sound) : voice;
      const pos = c + e.b,
        o = {};
      for (const k in V.p) o[k] = V.p[k](pos);
      if (e.lock?.room != null) o.room = e.lock.room;
      if (o.glitch) shake(o, V, pos);
      const gain = (e.velocity ?? 1) * (o.gain ?? 1) * (e.v === 'o' ? 0.35 : 1);
      if (gain <= 0) return;
      const row = result.voices[index];
      row.attacks++;
      row.perBar[c]++;
      result.attacks++;
      let note = null;
      if (SY.includes(V.kind)) {
        note = round(midi(e.v, program, V, Math.round(o.oct ?? 0)) + (o.tune ?? 0));
        const [lo, hi] = row.pitch ?? [note, note];
        row.pitch = [Math.min(lo, note), Math.max(hi, note)];
      }
      if (events) {
        const [line, column] = Number.isInteger(e.col) && e.col >= 0 ? placeOf(V.raw, V.line, e.col) : [V.line, null];
        result.events.push({
          bar: c + 1,
          beat: round(1 + e.b * 4),
          seconds: round(pos * song.seconds),
          durationBars: round(e.d),
          voice: V.name,
          line: line + 1,
          column: column === null ? null : column + 1,
          midi: note,
          gain: round(gain),
          sound: V.sound ?? null
        });
      }
    });
  }
  result.events?.sort((a, b) => a.seconds - b.seconds || a.line - b.line);
  for (const v of result.voices)
    if (!v.mute && !v.attacks) result.warnings.push({ reason: 'no_attacks', voice: v.name, line: v.line });
  if (command === 'check') return result;
  if (result.attacks > 4096) return err('density', 'Réduire --bars pour rester sous 4 096 attaques par écoute.');
  const job = {};
  const audio = await renderSong(song, job);
  if (!job.master) return err('master', 'Master indisponible.');
  const { frames, seconds, limited } = job.tail;
  let peak = 0,
    power = 0;
  for (const data of [audio.getChannelData(0), audio.getChannelData(1)]) {
    for (let i = 0; i < frames; i++) {
      peak = Math.max(peak, Math.abs(data[i]));
      power += data[i] * data[i];
    }
  }
  if (!Number.isFinite(power)) return err('audio', 'Valeur non finie dans le rendu.');
  const db = (v) => (v > 0 ? round(20 * Math.log10(v)) : null);
  result.audio = {
    sampleRate: audio.sampleRate,
    channels: 2,
    frames,
    tailSeconds: round(seconds),
    limited,
    peakDbfs: db(peak),
    rmsDbfs: db(Math.sqrt(power / (2 * frames)))
  };
  if (peak < 0.5 / 32767) result.warnings.push({ reason: 'silence' });
  const wav = pcmWave(audio, job.tail);
  const reader = new FileReader();
  result.pcm = await new Promise((resolve, reject) => {
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(wav);
  });
  return result;
}

async function main(args) {
  const { wav, ...o } = options(args);
  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ offline: true, serviceWorkers: 'block' });
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    const result = await page.evaluate(inspect, o);
    if (o.code) result.revision = digest(o.code);
    if (result.pcm) {
      const bytes = Buffer.from(result.pcm, 'base64');
      delete result.pcm;
      fs.writeFileSync(wav, bytes, { flag: 'wx' });
      result.audio.sha256 = digest(bytes);
    }
    return result;
  } finally {
    await browser.close();
  }
}

main(process.argv.slice(2))
  .catch((e) => ({
    version: 1,
    ok: false,
    error: { reason: e.reason || e.code || 'runtime', message: e.message.split('\n')[0].slice(0, 320) }
  }))
  .then((r) => {
    if (!r.ok) process.exitCode = 1;
    process.stdout.write(JSON.stringify(r) + '\n');
  });
