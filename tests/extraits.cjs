const fs = require('node:fs'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const browser = await require('playwright-core').chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage(),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(process.argv[2])).href);
    const ids = await p.evaluate(() => Object.keys(artDirection.portraits));
    const dest = process.argv[3];
    fs.mkdirSync(dest, { recursive: true });
    const index = {};
    for (const id of ids.filter(k => process.argv.length < 5 || process.argv.slice(4).includes(k))) {
      const details = [];
      for (const [file, no, q, which] of [
        ['A', 0, 4, 0],
        ['B', 0, 4, 1],
        ['C', 1, 4, 1]
      ]) {
        const request = p.waitForEvent('download', { timeout: 60000 });
        const result = await p.evaluate(
          async ({ id, no, q, which }) => {
            const s = studies[id],
              list = buildSet(id, 3, s.bpm, 128, s.demo ?? 541, 'wave');
            const row = artDirection.inspect(list, no, q, 'story');
            const buf = await daUI.render(row, which);
            const peaks = [];
            let energy = 0;
            for (let j = 0; j < 2; j++) {
              const channel = buf.getChannelData(j);
              let high = 0;
              for (const sample of channel) {
                if (!Number.isFinite(sample)) throw Error('PCM invalide');
                high = Math.max(high, Math.abs(sample));
                energy += sample * sample;
              }
              peaks.push(high);
            }
            if (Math.max(...peaks) >= 1 || Math.min(...peaks) < 0.03) throw Error(id + ' niveau ' + peaks);
            download(pcmWave(buf), id + '.wav');
            return {
              title: titleOf(row.item.recipe),
              bpm: s.bpm,
              seed: list.tracks[no].seed,
              root: row.item.recipe.root,
              peak: Math.max(...peaks),
              rms: +(10 * Math.log10(energy / (2 * buf.length))).toFixed(2),
              trace: which ? row.trace.title : 'Original'
            };
          },
          { id, no, q, which }
        );
        await (await request).saveAs(path.join(dest, id + '-' + file + '.wav'));
        details.push(result);
      }
      console.log(
        id,
        details.map(t => t.rms),
        details.map(t => t.peak.toFixed(3))
      );
      index[id] = details;
    }
    fs.writeFileSync(path.join(dest, 'ecoutes.json'), JSON.stringify(index, null, 2) + '\n');
    if (errors.length) throw Error(errors.join('; '));
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
