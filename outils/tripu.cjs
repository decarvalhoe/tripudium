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
  const result = { ...base, ...scoreWindow(P, bars, events, 0, true) };
  if (!result.ok) return result;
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
