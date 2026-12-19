'use strict';
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { chromium } = require('playwright-core');
const { Atelier, validScore, changes } = require('../src/partition.cjs');
const { Desk } = require('../src/ableton.cjs');
const { studio } = require('../outils/direct-live.cjs');
async function bridge() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tripu-atelier-'));
  const score = {
    source: 'bass "0 1"',
    start: 0,
    bars: 2,
    bpm: 120,
    lanes: [{ name: 'bass', mute: false, notes: [[12, 43, 220, 81, 0, 1000, 0, 64]] }]
  };
  const names = [],
    versions = [];
  let tag = 'set',
    edits = 0;
  const pilot = {
    socket: true,
    async call(cmd, p) {
      if (cmd === 'ping') return { commands: ['tripudium_studio'] };
      assert.equal(cmd, 'tripudium_studio');
      if (p.op === 'hello') return { protocol: 1, session: tag, tempo: 120, names };
      if (p.session !== tag) return { problem: 'Set remplacé' };
      if (p.op === 'create') {
        names.push('Tripu ' + p.key + ' bass');
        const notes = structuredClone(p.lanes[0].notes);
        notes[0][2]--;
        versions.push(notes);
        return { slot: 0 };
      }
      if (p.op === 'read')
        return {
          tempo: 120,
          lanes: [{ notes: structuredClone(versions[p.version - 1]), ref: ['42', '' + p.version] }]
        };
      if (p.op === 'version') {
        const lane = p.lanes[0];
        if (JSON.stringify(lane.expected) !== JSON.stringify(versions[0])) return { problem: 'Conflit' };
        assert.deepEqual(lane.changes, []);
        versions.push(structuredClone(lane.expected));
        edits++;
        return { slot: 1 };
      }
      throw Error('Transport non autorisé');
    }
  };
  try {
    const a = new Atelier(pilot, root);
    assert.throws(() => validScore({ ...score, lanes: [score.lanes[0], score.lanes[0]] }));
    assert.throws(() => validScore({ ...score, bars: 0 }));
    assert.throws(() =>
      validScore({ ...score, lanes: [{ ...score.lanes[0], notes: [[0, 222, 12, 100, 0, 1000, 0, 64]] }] })
    );
    assert.deepEqual(changes([], [[3840, 61]], 2), [1]);
    const { client } = await a.handle('connect', {});
    const entry = await a.handle('create', { client, score });
    const { id, stamp } = entry;
    assert.deepEqual(entry.lanes[0].changes, []);
    versions[0][0][1] = 45;
    await assert.rejects(a.handle('version', { client, id, stamp, score }), /Conflit/);
    const r = await a.handle('read', { client, id });
    assert.deepEqual(r.lanes[0].changes, [0]);
    await assert.rejects(a.handle('version', { client, id, stamp, score }), /Relis/);
    await assert.rejects(a.handle('version', { client, id, stamp: r.stamp, score }), /Importe/);
    await assert.rejects(
      a.handle('turn', { client, id, voice: 'bass', target: { id: 'a' }, value: 0.4 }),
      /paramètres/
    );
    await assert.rejects(a.handle('load', { client, id, voice: 'bass', token: 'C:/file' }));
    await assert.rejects(a.handle('play', { client, id: '../faux' }));
    const next = structuredClone(score);
    next.lanes[0].notes = structuredClone(versions[0]);
    const b = await a.handle('version', { client, id, stamp: r.stamp, score: next });
    assert.equal(edits, 1);
    assert.equal(b.books.length, 2);
    tag = 'autre';
    await assert.rejects(a.handle('read', { client, id }), /Set remplacé/);
    const again = new Atelier(pilot, root);
    const retry = await again.handle('connect', {});
    assert.equal(retry.books.length, 2);
    await assert.rejects(again.handle('read', { client, id }), /Reconnecte/);
    const reread = await again.handle('read', { client: retry.client, id });
    assert.deepEqual(reread.lanes[0].changes, [0]);
    const desk = new Desk({ pilot });
    desk.run = {};
    await assert.rejects(desk.handle({ action: 'part-connect' }), /direction/);
  } finally {
    for (const f of fs.readdirSync(root)) fs.unlinkSync(path.join(root, f));
    fs.rmdirSync(root);
  }
}
async function main() {
  await bridge();
  const b = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await b.newPage({ viewport: { width: 1420, height: 930 } });
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    const origin = studio;
    await page.route(/^https?:/, async (r) => {
      const u = new URL(r.request().url());
      if (u.origin === origin && u.pathname === '/')
        return r.fulfill({ path: path.join(__dirname, '../index.html'), contentType: 'text/html' });
      return r.abort();
    });
    await page.goto(origin + '/?ableton=1');
    page.setDefaultTimeout(9000);
    await page.waitForSelector('#ptConnect', { state: 'visible' });
    const result = await page.evaluate(() => {
      const recipes = [],
        stylesList = Object.keys(styles);
      for (const style of stylesList) {
        const r = { ...recipeFromControls(), style, seed: 473, bpm: 140 };
        r.chords = progression(r);
        r.hook = writeHook(r);
        const source = scoreCode(r, 3);
        const score = sharedScore(source, 0, 8);
        if (!score.lanes.some((l) => l.notes.length)) throw Error('Silence · ' + style);
        recipes.push({ style, voices: score.lanes.map((l) => l.name) });
      }
      return recipes;
    });
    assert.ok(result.length >= 43);
    const example = 'bpm 144\nscale a minor\nbass "0 0" cut 350\nconga "x x"';
    const score = await page.evaluate((text) => sharedScore(text, 0, 2), example);
    assert.equal(score.lanes[1].notes[0][1], 40);
    const linked = {
      ...score,
      tempo: 120,
      id: 'demo',
      books: [{ id: 'demo', title: 'Test', version: 1, start: 0, bars: 2 }],
      lanes: score.lanes.map((l) => ({
        ...l,
        devices: [],
        slot: 0,
        changes: [],
        baseline: structuredClone(l.notes)
      }))
    };
    linked.lanes[0].notes[0][1] = 55;
    linked.lanes[0].changes = [0];
    await page.route(origin + '/live', async (route) => {
      const { action } = route.request().postDataJSON();
      const replies = {
        'part-connect': { client: 'test', books: linked.books, tempo: 120 },
        'part-read': linked,
        'part-rack': { devices: [{ path: 'mix', name: 'Mix', id: '1' }], knobs: [] },
        status: { phase: 'offline' }
      };
      if (!Object.hasOwn(replies, action)) throw Error(action);
      await route.fulfill({ json: replies[action] });
    });
    const beforeA = await page.evaluate(() => ta.value);
    await page.click('#ptConnect');
    await page.click('#ptCopy');
    await page.waitForSelector('#ptReview:not([hidden])');
    assert.match(await page.inputValue('#ptText'), /\/\/ @live bass 1 2 1 0:55:/);
    await page.click('#ptApply');
    assert.equal(await page.evaluate(() => ta.value), beforeA);
    assert.ok(await page.evaluate(() => tb.value.includes('@live bass')));
    await page.click('#ptStage');
    assert.equal(await page.isVisible('#abConnect'), true);
    await page.click('#ptEdit');
    const rt = await page.evaluate(() => {
      const source = [
        'bpm 138',
        'scale d minor',
        'swing .17',
        'kick "x*4" gain .8',
        'bass "0 2 4 6" cut 300..900/4 oct -1 tune 2',
        'hat "o x"'
      ].join('\n');
      const { lanes, start, bars } = sharedScore(source, 1, 4);
      const link = {
        source,
        start,
        bars,
        lanes: lanes.map((l) => ({ ...l, baseline: structuredClone(l.notes), changes: [] }))
      };
      const bass = link.lanes[1];
      bass.changes = [0, 2];
      bass.notes = bass.notes.filter((n) => ![0, 2].includes(Math.floor(n[0] / 3840)));
      bass.notes.unshift(
        [37, 65, 333, 95, 0, 1000, 0, 64],
        [37, 70, 440, 91, 0, 1000, 0, 64],
        [372, 39, 876, 42, 1, 650, -4, 44]
      );
      const curve = { voice: 'bass', param: 'cut', values: Array.from({ length: 64 }, (_, i) => i % 2) };
      const text = sharedMerge(link, source, curve),
        P = compile(text);
      const now = sharedScore(text, 1, 4);
      const report = scoreWindow(P, 4, true, 1).events.filter((e) => e.voice === 'bass' && e.bar === 1);
      let conflict = false;
      try {
        sharedMerge(link, source.replace('0 2 4 6', '4 4 4 4'));
      } catch {
        conflict = true;
      }
      return {
        prefix: text.startsWith(source),
        same: sharedMerge(link, text, curve) === text,
        saved:
          JSON.stringify(now.lanes) ===
          JSON.stringify(link.lanes.map(({ name, mute, notes }) => ({ name, mute, notes }))),
        before: cyc(P.v[1], P, 0).length,
        repeat: cyc(P.v[1], P, 5).length,
        rest: cyc(P.v[1], P, 3).length,
        chord: report.map((e) => e.midi),
        cut: [P.v[1].p.cut(1), P.v[1].p.cut(1.0625)],
        conflict
      };
    });
    assert.deepEqual(rt, {
      prefix: true,
      same: true,
      saved: true,
      before: 4,
      repeat: 2,
      rest: 0,
      chord: [65, 70],
      cut: [40, 16000],
      conflict: true
    });
    console.log('OK · ' + result.length + ' niches, accords, silences, retour de courbes, conflits et versions.');
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
