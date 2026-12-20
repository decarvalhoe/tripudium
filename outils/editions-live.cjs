'use strict';
// Export all authored titles and all composer examples with the browser's
// actual score engine. No LAN service, user profile or active DAW is needed.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const { validScore } = require('../src/partition.cjs');

async function main() {
  if (!process.argv[2]) throw Error('Précise un nouveau dossier de sortie.');
  const dir = path.resolve(process.argv[2]),
    files = path.join(dir, 'MIDI'),
    scores = path.join(dir, 'Partitions');
  fs.mkdirSync(dir);
  fs.mkdirSync(files);
  fs.mkdirSync(scores);
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage();
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto(pathToFileURL(path.join(__dirname, '../index.html')).href);
    const items = await page.evaluate(() =>
      liveCompositions
        .catalogue()
        .map((e) => ({ id: e.id, title: e.title, recipe: e.recipe, style: styles[e.recipe.style].label }))
    );
    const list = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const { song, bytes } = await page.evaluate((i) => {
        const c = liveCompositions,
          song = c.full(c.catalogue()[i]);
        const midi = c.midiFile(song),
          input = c.readMidi(midi);
        if (input.bpm !== song.bpm || input.lanes.length !== song.lanes.length)
          throw Error('Nombre de pistes ou tempo modifié');
        for (const [j, l] of song.lanes.entries()) {
          const back = input.lanes[j];
          if (
            l.name !== back.name ||
            JSON.stringify(l.notes.map((n) => n.slice(0, 4))) !== JSON.stringify(back.notes)
          )
            throw Error(song.title + ' · notes MIDI différentes sur ' + l.name);
        }
        return { song, bytes: Array.from(midi) };
      }, i);
      validScore({ ...song, source: 'Arrangement', start: 0 }, true);
      const folder =
        item.style
          .normalize('NFC')
          .replace(/[^\p{Letter}\d.-]+/gu, ' ')
          .trim() +
        ' - ' +
        song.style;
      const base =
        (item.id.endsWith('-demo') ? '04 Exemple' : '0' + item.id.split('-').at(-1) + ' Titre') +
        ' - ' +
        song.style +
        ' ' +
        song.seed +
        ' - ' +
        song.bpm +
        ' BPM';
      const target = path.join(files, folder);
      fs.mkdirSync(target, { recursive: true });
      fs.writeFileSync(path.join(scores, base + '.json'), JSON.stringify({ ...song, folder }), { flag: 'wx' });
      fs.writeFileSync(path.join(target, base + '.mid'), Buffer.from(bytes), { flag: 'wx' });
      fs.writeFileSync(path.join(target, base + '.json'), JSON.stringify(item.recipe), { flag: 'wx' });
      list.push({
        ...item,
        folder,
        base,
        tracks: song.lanes.length,
        notes: song.lanes.reduce((sum, l) => sum + l.notes.length, 0)
      });
      if (i % 40 === 0) console.log(i + 1, '/', items.length, item.title);
    }
    fs.writeFileSync(path.join(dir, 'Catalogue.json'), JSON.stringify(list));
    console.log(
      items.length,
      'partitions ·',
      new Set(items.map((e) => e.recipe.style)).size,
      'niches ·',
      list.reduce((n, e) => n + e.notes, 0),
      'notes relues'
    );
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
