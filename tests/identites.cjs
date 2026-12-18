'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'))).href);
    const result = await page.evaluate(async () => {
      function check(valid, description) {
        if (!valid) throw Error(description);
      }
      await studioTones.ready;
      const voices = ["feltkeys","rotor","silk","reedpipe","flugel","cedar","coil","fold","husk"];
      for (const name of voices) {
        check(studioTones.names[name] && studioTones.options('wood').includes(name), name + ' unavailable');
        check(TIMBRES[name]?.length === 4 && TIMBRES[name].every(Number.isFinite), name + ' unmeasured');
      }
      const styles = Object.keys(studies);
      check(styles.length === 45 && styles.length === Object.keys(titleArt.book).length, 'unscored niche');
      const used = new Set(), lines = new Set();
      let titles = 0, changes = 0, cells = 0, aligned = 0;
      for (const style of styles) {
        const book = titleArt.book[style], leads = new Set(), pairs = new Set();
        check(book && new Set(book.lines).size >= 3, style + ' phrasing');
        for (const seed of [10431, 32901]) {
          const run = liveLab.create(style, 128, seed, 'story');
          let last;
          for (const e of run.entries) {
            const r = e.recipe, saved = JSON.stringify(r), mark = style + ' ' + r.seed;
            const band = orchestration.design(style, r.seed).band;
            const phrase = writeSetPhrase(e, e.start + 32, true), P = phrase.P;
            const solo = style === 'peakTek' ? 5 : P.v.findIndex(v => v.kind === artDirection.portraits[style].voice);
            check(band.solo === solo && band.bed !== solo, mark + ' wrong soloist');
            const id = v => v.sound || '@' + v.kind;
            const upper = P.v.slice(4).map(id);
            check(new Set(upper).size === upper.length, mark + ' doubled ' + upper);
            for (const [i, seat] of Object.entries(band.seats)) {
              // Tribal writes its own sounds for two seats: the wind of the title replaces the planned
              // reed (docs/tribal.md, « Le vent »), and the toms are always the acoustic tomtom (rite.write).
              const want = style !== 'tribalPsy' ? seat : +i === band.solo ? rite.title(r).wind : P.v[i].kind === 'tom' ? 'tomtom' : seat;
              check((P.v[i].sound || '-') === want, mark + ' instrument ' + i);
              aligned++;
            }
            upper.forEach(x => used.add(x));
            const lead = P.v[solo], key = id(lead);
            leads.add(key);
            pairs.add(id(P.v[band.bed]) + '/' + key);
            if (last && key !== last) changes++;
            last = key;
            const note = harmonicDirector.guide(r);
            check(note.includes(titleArt.approaches[band.line]) && note.length <= 220, mark + ' brief');
            lines.add(band.line);
            const call = [0, -1, 2, -2];
            const recall = titleArt.motif(band, r, call, true);
            check(recall.head.join() === call.join(), mark + ' lost recall');
            check(recall.response.every(Number.isFinite), mark + ' invalid answer');
            for (const grid of [[], [0], [0,1,2,14,15], [0,5,7,12], [0,1,2,3,5,6,7,9,10,14,15]]) {
              const shifted = titleArt.rhythm(band, grid, r, 3, true, lead.sound);
              check(grid.length === shifted.length && shifted.every((x,i) =>
                Number.isInteger(x) && x >= 0 && x < 16 && (!i || x > shifted[i-1])), mark + ' attacks');
              if (style === 'peakTek') check(grid.join() === shifted.join(), mark + ' peak grid');
              cells++;
            }
            const change = key === 'harp' ? 'feltkeys' : 'harp';
            const edited = orchestration.override(phrase.code, { [lead.name]: change });
            check(compile(edited).v[solo].sound === change, mark + ' DJ override');
            check(writeSetPhrase(e, e.start + 32, true).code === phrase.code, mark + ' unstable');
            check(JSON.stringify(r) === saved, mark + ' recipe mutated');
            titles++;
          }
        }
        // Tribal leads with its two recorded winds, so two leads are its whole palette.
        check(leads.size >= (style === 'tribalPsy' ? 2 : 3) && pairs.size >= 3, style + ' palette too small ' + [...leads]);
      }
      check(voices.every(n => used.has(n)) && lines.size === 10, 'unused sounds or gestures');
      check(changes >= 235, 'repetitive soloist ' + changes);
      // The chapter's opening is an explicit request. A normal response belongs
      // to this title, and the third title quotes only the opening interval.
      const cycle = liveLab.create('ldnSoul', 128, 10431, 'story');
      const [a,b,c] = cycle.entries;
      const cell = e => titleArt.motif(orchestration.design('ldnSoul', e.recipe.seed).band, e.recipe, [], false).head;
      const quote = e => e.recipe.hook.filter(x => x != null).slice(0, 2).join();
      const motif = (e, age) => planSetBar(cycle, e.start + age)[e.side].trace.motif.join();
      check(cell(a).join() !== cell(b).join(), 'repeated opening');
      check(motif(b,32) === cell(b).join(), 'lost title');
      cycle.flow.directive = { kind: 'memory', at: b.start + 40 };
      check(motif(b,40) === cell(a).join(), 'lost DJ recall');
      check(motif(b,96) === cell(b).join(), 'recall overwrote the response');
      check(quote(a) === quote(c) && cell(a).join() !== cell(c).join() && motif(c,32) === cell(c).join(), 'quotation');
      const first = liveLab.create('deepTek', 128, 10431, 'story').entries[0].recipe;
      const liveEar = hearTitle(first), written = hearTitle(first, null);
      check(liveEar !== written && hearTitle(structuredClone(first)) === liveEar, 'audition cache');
      const heard = await Promise.all([liveEar, written]);
      check(heard.every(h => h.print && h.tilt?.length === 8), 'missing soundcheck');
      return { styles: styles.length, titles, aligned, cells, changes, lines: lines.size };
    });
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
