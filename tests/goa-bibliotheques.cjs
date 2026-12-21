// node tests/goa-bibliotheques.cjs [index.html]
// Isolated Chrome, no network or real Ableton library. Two synthetic AIFF notes and a gzipped device.
'use strict';
// The original synthetic fixtures exercise six separate kit profiles.
// The active repertoire is checked independently in rythme-seeds and repertoire-goa.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { gzipSync } = require('node:zlib');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

function note(hz, littleEndian) {
  const header = littleEndian ? 22 : 18;
  const bytes = littleEndian ? 2 : 3;
  const frames = 12000;
  const buf = Buffer.alloc(36 + header + frames * bytes);
  buf.write('FORM');
  buf.writeUInt32BE(buf.length - 8, 4);
  buf.write(littleEndian ? 'AIFCCOMM' : 'AIFFCOMM', 8);
  buf.writeUInt32BE(header, 16);
  buf.writeUInt16BE(1, 20);
  buf.writeUInt32BE(frames, 22);
  buf.writeUInt16BE(bytes * 8, 26);
  Buffer.from('400ebb80000000000000', 'hex').copy(buf, 28); // 48 kHz
  if (littleEndian) buf.write('sowt', 38);
  buf.write('SSND', 20 + header);
  buf.writeUInt32BE(8 + frames * bytes, 24 + header);
  for (let i = 0; i < frames; i++) {
    const a = Math.round(0.4 * Math.sin((2 * Math.PI * hz * i) / 48000) * 2 ** (bytes * 8 - 1));
    if (littleEndian) buf.writeIntLE(a, 36 + header + i * bytes, bytes);
    else buf.writeIntBE(a, 36 + header + i * bytes, bytes);
  }
  return buf;
}

function fixture() {
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'tripudium-library-'));
  fs.mkdirSync(path.join(dir, 'Samples'));
  fs.mkdirSync(path.join(dir, 'Previews'));
  for (const [name, hz] of [['Kanun C3', 262], ['Soft', 330], ['Loud', 440], ['Kick 909 1', 49]])
    fs.writeFileSync(path.join(dir, 'Samples', name + '.aif'), note(hz, hz === 440));
  fs.writeFileSync(path.join(dir, 'Previews', 'demo.aif'), note(550));
  const xml = (name, min, max) =>
    '<MultiSamplePart><SampleRef><FileRef><RelativePath Value="../Samples/' + name + '.aif"/></FileRef></SampleRef>' +
    '<KeyRange><Min Value="12"/><Max Value="100"/></KeyRange><VelocityRange><Min Value="' + min +
    '"/><Max Value="' + max + '"/></VelocityRange><RootKey Value="69"/><SampleStart Value="40"/>' +
    '<SampleEnd Value="11500"/></MultiSamplePart>';
  const preset = '<Ableton><OriginalSimpler>' + xml('Soft', 1, 80) + xml('Loud', 81, 127) + '</OriginalSimpler></Ableton>';
  fs.writeFileSync(path.join(dir, 'Indian Flute.adv'), gzipSync(preset));
  fs.writeFileSync(path.join(dir, 'Missing.adg'), '<Ableton>' + xml('Missing', 1, 127) + '</Ableton>');
  fs.writeFileSync(path.join(dir, 'No sample.adg'), '<Ableton><Operator/></Ableton>');
  return dir;
}

async function music(plan) {
  await Promise.all([diskTones.ready, studioTones.ready]);
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const signatures = [], totals = [];
  const track = plan.tracks[0];
  const kinds = ['kick', 'hat', 'clap', 'bass', 'lead', 'reel'];
  for (let i = 0; i < 6; i++) {
    const r = setRecipe(plan, plan.tracks[i] ?? { ...plan.tracks[i - 3], seed: plan.tracks[i - 3].seed + 3 });
    const code = scoreCode(r, 2), P = compile(code);
    check(code === scoreCode(r, 2), 'Partition non rejouable');
    const voice = k => P.v.find(v => v.kind === k);
    const pattern = k => Array.from({ length: 8 }, (_, b) =>
      cyc(voice(k), P, b).map(e => Math.floor(e.b * 16 + 1e-5)));
    const theme = pattern('lead'), acid = pattern('acid');
    check(voice('acid').avoid === 'lead', 'Le relais acide doit écouter le thème');
    check(theme.every((list, b) => !list.some(t => acid[b].includes(t))), 'Double attaque · ' + titleOf(r));
    signatures.push([...kinds.map(k => voice(k).sound), ...['hat', 'bass', 'lead'].map(k => JSON.stringify(pattern(k)))]);
    totals.push(theme.flat().length);
    check(totals.at(-1) > 8 && totals.at(-1) < 112, 'Densité du thème');
    for (let part = 0; part < 8; part++) {
      const cast = compile(scoreCode({ ...r, fixedBand: true, lanes: [3, 4, 5, 6] }, part));
      check(cast.v.length === 8 && cast.bpm === 140, 'Structure');
      for (const k of kinds) check(cast.v.find(v => v.kind === k).sound === voice(k).sound, 'Timbre instable · ' + k);
    }
  }
  for (const [i, k] of [...kinds, 'hat mask', 'bass mask', 'lead mask'].entries())
    check(new Set(signatures.map(a => a[i])).size >= (k === 'clap' ? 4 : 6), 'Variété · ' + k);
  const auto = liveLab.create('goaTrance', 128, 393256, 'story');
  const slots = auto.entries.map(e => goaScore.index(e.recipe.seed));
  check(new Set(slots).size >= 3 && slots.every((x, i) => x !== slots[i - 1]), 'Répétition des instruments');
  const original = scoreCode(setRecipe(plan, track), 2);
  check(!original.includes('@al-'), 'Usage sans consentement');
  return { totals, slots };
}

async function instruments(plan) {
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const lib = diskTones, items = [...lib.active.values()];
  const preset = items.find(t => t.name === 'Indian Flute');
  check(preset.zones.length === 2, 'Zones de vélocité');
  check(lib.zoneOf(preset, 69, 80).v1 === 80 && lib.zoneOf(preset, 69, 81).v0 === 81, 'Seuil de vélocité');
  check(items.find(t => t.name === 'Kanun C3').zones[0].root === 60, 'Octave de la Core Library');
  check(lib.rootOf('Harp Concert C4') === 72, 'Octave C4');
  const r = setRecipe(plan, plan.tracks[0]);
  const goa = scoreCode(r, 2);
  check(compile(goa).v[5].sound === preset.id, 'Choix du titre');
  check(!goa.includes('Indian Flute') && !goa.includes('Samples/'), 'Chemin personnel dans la partition');
  const entry = { recipe: r, start: 0, instruments: { lead: 'pizz' } };
  check(compile(titleScore(entry, 16).code).v[5].sound === 'pizz', 'Choix du DJ perdu');
  const keep = 'lead "0 1" sound @manuel';
  check(lib.loadout(r, keep) === keep, 'Son manuel écrasé');
  check(!lib.loadout({ ...r, style: 'house' }, 'kick "x" gain 1').includes('@al-'), 'Mode Goa');
  lib.mode = 'all';
  check(lib.loadout({ ...r, style: 'house' }, 'kick "x" gain 1').includes('@al-'), 'Mode global');
  lib.mode = 'off';
  check(!scoreCode(r, 2).includes('@al-'), 'Mode manuel');
  lib.mode = 'goa';
  // Exercise hit(), not just the decoder. Two velocity zones produce different frequencies.
  const freqs = [];
  for (const vel of [0.6, 1]) {
    const x = new OfflineAudioContext(2, 12000, 48000);
    const P = compile('bpm 140\nlead "0" sound ' + preset.id + ' gain .5');
    const u = referenceMix(x, { recipe: { seed: 42, bpm: 140 }, programs: [P] }, 0.82), v = P.v[0];
    const sources = hit(u, P, v, { v: 0, d: 0.2, b: 0, velocity: vel, liveMidi: 69 }, 0.004, 1, 0, bus(v, u));
    check(sources[0].off === 40 / 48000, 'Début de zone');
    const data = (await x.startRendering()).getChannelData(0);
    let crossings = 0;
    for (let j = 2000; j < 6800; j++) if (data[j - 1] < 0 && data[j] >= 0) crossings++;
    freqs.push(crossings * 10);
  }
  check(Math.abs(freqs[0] - 330) <= 10 && Math.abs(freqs[1] - 440) <= 10, 'Fréquences · ' + freqs);
  return freqs;
}

(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  const dir = fixture();
  try {
    const p = await b.newPage(), errors = [], requests = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, route => { requests.push(new URL(route.request().url()).hostname); return route.abort(); });
    const plan = require('../docs/archives/goa/catalogue.json');
    const url = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')));
    await p.goto(url.href + '?live=goaTrance&instruments=1');
    await p.locator('#fileTones').waitFor();
    const result = await p.evaluate(music, plan);
    const prior = requests.length;
    await p.locator('#ftInput').setInputFiles(dir);
    await p.waitForFunction(() => document.getElementById('ftSummary').textContent.length > 5);
    assert.match(await p.locator('#ftSummary').innerText(), /4 fichiers audio · 1 presets? avec sons.*1 sans source/);
    await p.locator('#ftGoa').click();
    await p.waitForFunction(() => diskTones.active.size === 3 && !$('ftGoa').disabled);
    await p.getByRole('button', { name: 'Terminé', exact: true }).click();
    await p.waitForFunction(() => live.code.includes('@al-') && deckB.code.includes('@al-'));
    result.zones = await p.evaluate(instruments, plan);
    assert.equal(requests.length, prior, 'Accès à un serveur pendant la lecture de la banque');
    await p.reload();
    await p.waitForFunction(() => diskTones.active.size === 3 && live.code.includes('@al-'));
    assert.equal(await p.evaluate(() => diskTones.mode), 'goa');
    await p.locator('#ftFilter').fill('kanun');
    await p.getByRole('button', { name: 'Retirer Kanun C3' }).click();
    await p.waitForFunction(() => diskTones.active.size === 2);
    await p.reload();
    assert.equal(await p.evaluate(async () => { await diskTones.ready; return diskTones.active.size; }), 2);
    assert.ok(fs.existsSync(path.join(dir, 'Samples', 'Kanun C3.aif')));
    assert.deepEqual(errors, []);
    console.log('Goa, fichiers locaux, jeu, rappel et retrait OK', result);
  } finally {
    await b.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch(e => { console.error(e.stack.slice(0, 680)); process.exitCode = 1; });
