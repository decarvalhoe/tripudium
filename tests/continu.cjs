// node tests/continu.cjs [URL] · no real bridge, microphone, API or MIDI device.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path'),
  { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 878 } });
    const errors = [],
      requests = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(26000);
    let reply = 'valid';
    await p.route(/\/(models|score)$/, async r => {
      const req = r.request(),
        headers = {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'POST',
          'access-control-allow-headers': 'Content-Type,X-Tripudium',
          'access-control-allow-private-network': 'true'
        };
      if (req.method() === 'OPTIONS') return r.fulfill({ headers, status: 204 });
      requests.push(req.url().split('/').pop());
      if (req.url().endsWith('/models'))
        return r.fulfill({
          headers,
          json: { session: 'fixture', models: [{ label: 'Fixture', id: 'claude-fixture' }] }
        });
      const d = req.postDataJSON();
      assert.equal(req.headers()['x-tripudium'], 'fixture');
      assert.equal(d.kind, 'track');
      assert.equal(d.model, 'claude-fixture');
      assert.ok(d.prompt.startsWith('Compose une partition originale pour Tripudium.'));
      const recipe = JSON.parse(d.prompt.slice(d.prompt.lastIndexOf('{')));
      assert.equal(recipe.style, 'roDub');
      recipe.hook = [0, null, 1, 0, null, null, 2, null];
      recipe.chords = [0, 2, 0, 3];
      if (reply === 'wrong') recipe.style = 'house';
      if (reply === 'slow') await new Promise(ok => setTimeout(ok, 650));
      await r.fulfill({ headers, json: { text: JSON.stringify(recipe) } }).catch(() => {});
    });
    const url = new URL(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')));
    url.searchParams.set('live', 'roDub');
    await p.goto(url.href);
    await p.waitForSelector('#lcStyle');
    const metrics = await p.evaluate(() => {
      const ok = (v, reason) => {
        if (!v) throw Error(reason);
      };
      const ids = Object.keys(studies);
      ok(
        ids.length >= 45 && ids.every(k => Array.from($('lcStyle').options).some(o => o.value === k)),
        'niche menu'
      );
      ok(
        !playing &&
          enlarged === 'editor' &&
          $('lcStyle').value === 'roDub' &&
          live.P.bpm === studies.roDub.bpm &&
          live.P.liveInfo,
        'silent start'
      );
      let count = 0,
        changes = 0,
        transitions = 0,
        distinct = 0,
        planned = 0,
        minRatio = 1;
      const families = new Set(),
        intentions = ['story', 'deep', 'peak'];
      for (const [i, id] of ids.entries()) {
        const run = liveLab.create(id, 64, 18437 + i, intentions[i % 3]);
        const unique = new Set();
        let prev = -1,
          mem = 0;
        for (let c = 0; c < 512; c += 8) {
          const pair = planSetBar(run, c),
            state = locateSet(run, c),
            { item, out, blending } = state;
          const d = pair[item.side],
            P = d.P,
            meta = P.liveInfo;
          const msg = id + ' / ' + c;
          ok(
            meta && meta.bar === c && meta.serial === item.serial && d.agentEntry === item,
            msg + ' missing decision'
          );
          ok(
            item.recipe.style === id &&
              run.entries.every(e => e.recipe.style === id) &&
              run.list.tracks.every(t => t.style === id),
            msg + ' niche'
          );
          ok(
            run.entries.length === 4 &&
              run.list.tracks.length === 4 &&
              run.flow.history.length <= 24 &&
              run.flow.cache.size <= 6,
            msg + ' memory'
          );
          ok(item.serial >= prev && item.serial <= prev + 1 && item.side === item.serial % 2, msg + ' continuity');
          prev = item.serial;
          ok(P.v.length === 8 && P.bpm === studies[id].bpm && P.offset === item.start, msg + ' score');
          const rebuilt = compile(d.code),
            stats = artDirection.scan(rebuilt, c - item.start);
          const matches = (scan, info) => scan.sum === info.sum &&
            scan.totals.every((n,j) => n === info.totals[j]) &&
            info.voices.every(v => scan.stats[v.name]?.hash === v.hash);
          ok(matches(stats, meta), msg + ' notes');
          // A relay can deliberately mask the incoming kick and its only
          // melodic voice. Then the outgoing deck must carry all eight bars.
          if (!stats.sum) ok(blending && meta.relay?.names[item.side].length, msg + ' empty without handoff');
          if (meta.different.length) {
            changes++;
            for (const v of meta.voices) if (meta.different.includes(v.name)) families.add(v.family);
          }
          if (blending) {
            ok(out && pair[out.side] && pair[out.side].agentEntry === out, msg + ' two decks');
            const old = pair[out.side], other = artDirection.scan(compile(old.code), c - out.start);
            ok(matches(other, old.P.liveInfo), msg + ' outgoing notes');
            if (!stats.sum) ok(other.totals.every(n => n > 0), msg + ' empty relay');
            transitions++;
          }
          for (const t of [c, c + 3.75, c + 7.99]) {
            const f = mixFrame(run, t);
            ok(
              f.cross >= 0 && f.cross <= 1 && f.tail === 1 && f.low.concat(f.filter).every(Number.isFinite),
              msg + ' mix'
            );
          }
          if (item.role && item.subject.length) mem++;
          unique.add(meta.print);
          count++;
        }
        checkSetPlan(run.list);
        ok(prev >= 7 && mem > 0 && unique.size >= 32, id + ' variation ' + unique.size);
        distinct += unique.size;
        minRatio = Math.min(minRatio, unique.size / 64);
        planned += prev + 1;
      }
      const long = liveLab.create('roDub', 256, 885, 'deep');
      for (let n = 0; n < 2600; n++) {
        liveLab.extend(long, long.entries[2].start);
        ok(
          long.entries.length === 4 && long.entries[1].serial === n + 2 && long.flow.names.length <= 5,
          'window drift'
        );
      }
      ok(families.size === 4 && changes > count / 6, 'rewrites');
      return {
        niches: ids.length,
        count,
        planned,
        changes,
        transitions,
        distinct,
        minRatio,
        families: [...families]
      };
    });
    console.log(metrics);
    assert.deepEqual(requests, []);
    await p.selectOption('#lcLength', '128');
    const opening = await p.evaluate(() => live.P.liveInfo.print);
    await p.click('#auto');
    await p.waitForFunction(
      () => playing && isDirecting() && live.P.liveInfo && showRun.flow.cache.size && Math.max(...peaks) > 0.01
    );
    await p.waitForFunction(() => !$('lcPatch').hidden && $('lcChange').textContent);
    const sig = await p.evaluate(() => live.P.liveInfo.print);
    assert.equal(opening, sig);
    assert.equal(await p.locator('#lcKeys button').count(), 8);
    await p.click('#lcRipple');
    assert.equal(await p.evaluate(() => codeLook.style), 'non');
    await p.click('#lcRipple');
    assert.equal(await p.evaluate(() => codeState(performance.now()).code[0]), 10);
    await p.selectOption('#lcDirection', 'deep');
    await p.click('#lcCues [data-lc="drums"]');
    await p.waitForFunction(() => showRun.flow.directive?.kind === 'drums' && showRun.flow.cache.size);
    const queued = await p.evaluate(() => Array.from(showRun.flow.cache.values())[0].P.liveInfo.print);
    await p.waitForFunction(() => live.P.liveInfo?.bar === 8);
    assert.deepEqual(
      await p.evaluate(() => [
        live.P.liveInfo.print,
        live.P.liveInfo.used,
        ta.value === live.code,
        showRun.flow.directive
      ]),
      [queued, 'drums', true, null]
    );
    assert.notEqual(sig, queued);
    assert.deepEqual(requests, []);
    await p.click('#lcAgent');
    await p.click('#pilotCloud');
    await p.click('#lcConnect');
    await p.click('#lcEnable');
    await p.waitForFunction(
      () => showRun.entries[1].external && showRun.flow.requests === 0 && !showRun.flow.remote
    );
    // A singable proposal is played as it was sent.
    assert.deepEqual(await p.evaluate(() => showRun.entries[1].recipe.hook), [0, null, 1, 0, null, null, 2, null]);
    // A crowded one is thinned, here as in every other style. Only an arpeggio may keep its six notes.
    assert.ok(await p.evaluate(() => {
      const r = showRun.entries[1].recipe,
        notes = songCraft.polish({ ...r, hook: [0, 1, null, 4, 2, 2, 4, null] }).hook.filter(d => d !== null).length;
      return notes >= 2 && notes < (songCraft.bearing(r) === 'run' ? 7 : 6);
    }), 'a crowded proposal finds its silences');
    reply = 'wrong';
    await p.click('#lcEnable');
    await p.waitForFunction(() => showRun.flow.message.includes('hors cadre'));
    assert.equal(await p.evaluate(() => showRun.entries.filter(e => e.external).length), 1);
    reply = 'slow';
    await p.click('#lcEnable');
    await p.waitForFunction(() => !!showRun.flow.remote);
    await p.evaluate(() => {
      flxMessage(144, 88, 127);
      $('lcDesk').close();
    });
    await p.waitForTimeout(850);
    assert.deepEqual(
      await p.evaluate(() => [
        playing,
        isDirecting(),
        showRun.flow.cache.size,
        showRun.flow.requests,
        showRun.entries.filter(e => e.external).length
      ]),
      [true, false, 0, 0, 1]
    );
    assert.deepEqual(requests, ['models', 'score', 'score', 'score']);
    await p.evaluate(() => flxMessage(144, 96, 127));
    assert.ok(
      await p.evaluate(
        () => isDirecting() && showRun.join && showRun.flow.style === 'roDub' && showRun.flow.requests === 0
      )
    );
    await p.click('#code');
    assert.ok(await p.evaluate(() => playing && isDirecting()));
    await p.click('#codeB');
    assert.ok(await p.evaluate(() => playing && isDirecting() && editorSide === 1));
    await p.evaluate(() => tb.blur());
    await p.keyboard.press('m');
    await p.waitForFunction(() => playing && !isDirecting());
    await p.keyboard.press('Shift+m');
    await p.waitForFunction(() => isDirecting());
    await p.keyboard.press('m');
    await p.waitForFunction(() => !isDirecting());
    await p.click('#lcAgent');
    await p.click('#lcDeskStop');
    await p.waitForFunction(() => playing && !showRun && !$('lcStyle').disabled);
    await p.evaluate(() => {
      stop(true);
      ta.value += '\n// prise manuelle';
      ta.dispatchEvent(new Event('input'));
    });
    await p.click('#auto');
    assert.ok(await p.evaluate(() => !playing && !showRun && ta.value.endsWith('prise manuelle')));
    await p.setViewportSize({ width: 390, height: 844 });
    await p.click('#lcSwitch');
    assert.ok(await p.locator('#lcPanel').isVisible());
    await p.click('#lcSwitch');
    assert.equal(await p.locator('#lcPanel').isVisible(), false);
    await p.evaluate(() => localStorage.setItem(SESSION_KEY, JSON.stringify(snapshot())));
    await p.reload();
    await p.waitForFunction(() => !!live && !playing && enlarged === 'editor');
    assert.ok(await p.evaluate(() => ta.value.endsWith('prise manuelle') && !showRun));
    assert.deepEqual(errors, []);
    console.log('OK · stream, compiled notes, hands-on edits, bridge fixtures, FLX4 messages and mobile score');
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
