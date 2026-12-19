// node tests/six-axes.cjs · synthetic collection, isolated Chrome, muted outputs
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

(async () => {
  const chrome = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await chrome.newPage({ viewport: { width: 1440, height: 920 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message.slice(0, 180)));
    // Keep test-only entry points out of the published web page and live API.
    const html = fs
      .readFileSync(path.resolve(__dirname, '../index.html'), 'utf8')
      .replace(
        'const libraryIndex = searchIndex();',
        'window.testIndex = searchIndex; const libraryIndex = searchIndex();'
      )
      .replace(
        'function fitTransition(a, b, short) {',
        'window.testDJ = { fitTransition, choice, checkWindow, keepPath, sliceInfo, tempo }; function fitTransition(a, b, short) {'
      );
    const url = 'http://127.0.0.1:17849/?live=acidTek&set=128.peak.141425';
    await p.route('**/*', (r) =>
      r.request().url() === url
        ? r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' })
        : r.abort()
    );
    await p.goto(url);
    const stats = await p.evaluate(() => {
      const check = (ok, msg) => {
        if (!ok) throw Error(msg);
      };
      const index = testIndex();
      const rows = Array.from({ length: 20000 }, (_, j) => ({
        title: 'Piste ' + ((j * 733) % 20000),
        path: 'Dossier ' + (j % 41) + '/' + j,
        bpm: j % 17 ? 110 + (j % 47) + (j % 4 === 0 ? 0.5 : 0) : 0,
        star: j % 7 === 0,
        search: (j % 2 ? 'dub ' : 'ete ') + j
      }));
      const banks = [{ rows: rows.slice(0, 9111) }, { rows: rows.slice(9111) }];
      const time = (f) => {
        const t = performance.now();
        const value = f();
        return [value, performance.now() - t];
      };
      const cmp = new Intl.Collator('fr', { numeric: true, sensitivity: 'base' }).compare;
      const [cold, firstMs] = time(() => index.query(banks, 'title', '', false));
      const [warm, repeatMs] = time(() => {
        for (let j = 0; j < 100; j++) index.query(banks, 'title', '', false);
        return index.query(banks, 'title', '', false);
      });
      check(cold === warm && cold.length === 20000 && cold[1].title === 'Piste 1', 'cached title order');
      const [reference, referenceMs] = time(() =>
        rows.slice().sort((a, b) => cmp(a.title, b.title) || cmp(a.path, b.path))
      );
      check(
        warm.every((r, i) => reference[i] === r),
        'stable order'
      );
      const hits = index.query(banks, 'bpm', 'été bpm:122,5-126', true);
      const want = rows
        .filter((r) => r.star && r.search.includes('ete') && r.bpm >= 122.5 && r.bpm <= 126)
        .sort((a, b) => a.bpm - b.bpm || cmp(a.path, b.path));
      check(
        hits.length && hits.length === want.length && hits.every((r, i) => r === want[i]),
        'boundaries and accents'
      );
      check(!index.query(banks, 'bpm', 'bpm:126-122', false).length, 'inverted bounds');
      check(
        index.query(banks, 'bpm', 'bpm:122.5', false).length === rows.filter((r) => r.bpm === 122.5).length,
        'exact tempo'
      );
      check(index.query(banks, 'bpm', '122', false).includes(rows[122]), 'ordinary number in text');
      const one = [{ rows: [rows[0], rows[1]] }];
      check(index.query(one, 'bpm', '', false)[1] === rows[0], 'unknown last');
      rows[0].bpm = 110;
      index.clear();
      check(index.query(one, 'bpm', '', false)[0] === rows[0], 'metadata edit');
      rows[0].star = false;
      index.starsChanged();
      check(index.query(one, 'title', '', true).length === 0, 'favourite removed');
      check(index.query([], 'title', '', false).length === 0, 'forgotten bank');
      const { keepPath, choice, fitTransition, checkWindow, sliceInfo, tempo } = testDJ;
      const sorted = [],
        top = [];
      for (let j = 0; j < 31000; j++) {
        const cost = (j * 31) % 367;
        sorted.push({ cost, j });
        keepPath(top, { order: [77] }, j, cost);
        check(top.length <= 16, 'unbounded beam');
      }
      sorted.sort((a, b) => a.cost - b.cost);
      check(
        top.every((e, j) => e.order[0] === 77 && e.order[1] === sorted[j].j && e.cost === sorted[j].cost),
        'beam ties'
      );
      const collection = rows
        .slice(0, 750)
        .filter((r) => r.bpm)
        .map((r, j) => ({
          ...r,
          key: 'test' + j,
          profile: { first: 0, end: j % 9 === 0 ? 12 : 320, confidence: 0.86, grid: 0.8 }
        }));
      const ids = new Map(collection.map((r, j) => [r, j % 4 ? 'deep' : 'minimal']));
      $('hyTempo').value = '';
      for (const pinned of [[], [collection[12]], [collection[55]]]) {
        let best = 0,
          bpm = 0;
        for (let t = 70; t <= 190; t++) {
          if (pinned.some((r) => Math.abs(t / r.bpm - 1) > 0.040001)) continue;
          let score = 0;
          for (const r of collection) {
            const delta = Math.abs(t / r.bpm - 1);
            if (delta > 0.040001 || r.profile.end < (48 * 240) / r.bpm - 0.01) continue;
            score +=
              (1 - delta * 18) *
              (0.3 + r.profile.confidence) *
              (r.star ? 1.3 : 1) *
              (ids.get(r) === 'deep' ? 1.8 : 1) *
              (0.4 + r.profile.grid);
          }
          if (score > best) {
            best = score;
            bpm = t;
          }
        }
        check(tempo({ rows: collection, ids, pinned, family: 'deep' }, 48) === bpm, 'tempo and pins');
      }
      const disc = () => {
        const groove = Array.from({ length: 8 }, () => [82, 83, 36, 16, 86, 0]);
        const rec = { bpm: 120, profile: { bpm: 120, first: 0, groove } };
        return {
          id: 'deep',
          rec,
          offset: 0,
          head: sliceInfo(rec, 0, 1),
          tail: sliceInfo(rec, 7, 1),
          grid: 0.92,
          cents: 0,
          known: true,
          relative: 0,
          root: 0
        };
      };
      const a = { disc: disc(), playBars: 64, span: 32 },
        b = { disc: disc(), playBars: 64 };
      check(choice(a, b, false).span === 32 && fitTransition(a, b, false).span === 16, 'limited overlap');
      // Bar 49 belongs to the arriving bass in a 32-bar mix. In a 16-bar mix
      // it is still owned by the outgoing disc, which has a break there.
      a.disc.rec.profile.groove[6] = [12, 2, 28, 11, 15, 0];
      check(choice(a, b, false).span === 32 && checkWindow(a, b, 16), 'window must change with length');
      const fallback = fitTransition(a, b, false);
      check(
        fallback.span === 8 && fallback.mode === 'cut' && fallback.loopAt == null,
        'unsafe shortened mix'
      );
      b.disc.rec.profile.groove[2] = [46, 44, 36, 16, 60, 0];
      check(checkWindow(a, b, 32).includes('énergie'), 'energy dip at exchange');
      const test = a.disc.rec,
        g = test.profile.groove;
      for (let j = 0; j < 8; j++)
        for (let n = 1; n <= 9; n++) {
          const segment = g.slice(j, j + n);
          const ref = segment.reduce((s, e) => s + e[0], 0) / segment.length / 100;
          check(sliceInfo(test, j, n).power === ref, 'energy prefix');
        }
      const P = compile(
        'bpm 128\nscale a minor\nkick "x*4"\nacid "0 ~ 2 ~ 4 ~ 2 ~" cut 420..1800/4:sin reso 8\nhat "~ x"'
      );
      const seen = new Set(),
        options = { style: 'acidTek', age: 0, seed: 43 };
      const all = musicalReply.candidates(P, P.v[1], options);
      const kept = musicalReply.candidates(P, P.v[1], {
        ...options,
        allow(raw) {
          check(!seen.has(raw), 'duplicate trial');
          seen.add(raw);
          return raw !== all[0].pattern;
        }
      });
      check(all.length > 1 && JSON.stringify(kept) === JSON.stringify(all.slice(1)), 'refusal and ranking');
      return {
        tracks: rows.length,
        firstMs,
        repeatMs,
        referenceMs,
        hits: hits.length,
        tested: seen.size,
        accepted: kept.length,
        fallback
      };
    });
    console.log('Banque, fenêtres, réponses', stats);
    assert.deepEqual(errors, []);
    await p.click('#auto');
    await p.waitForFunction(() => playing && isDirecting() && !!live.origin && curBar >= 0);
    await p.click('#lcAgent');
    await p.click('#duetDesk > summary');
    await p.selectOption('#duetMode0', 'direct');
    await p.evaluate(() => {
      $('writeMode0').value = 'suggest';
      $('writeMode0').dispatchEvent(new Event('change', { bubbles: true }));
    });
    await p.click('#lcDesk [data-close]');
    await p.waitForFunction(() => TripudiumLive.performance().scheduled >= 5);
    const out = await p.evaluate(() => {
      const check = (ok, msg) => {
        if (!ok) throw Error(msg);
      };
      const a = modSurface.agreement,
        flow = showRun.flow,
        old = flow.pilot,
        bar = nextBar + 1,
        order = {};
      const pilot = (flow.pilot = { generation: 2, kind: 'local', plan: new Map([[bar, order]]) });
      try {
        const slot = { bar, serial: live.origin.serial };
        const bundle = a.options(showRun, pilot, slot);
        const row = (k) => bundle.board.knobs.findIndex(([v, key]) => v === 'acid' && key === k) + 1;
        check(row('cut') && row('reso'), 'knob addresses');
        const request = [
          [row('cut'), 4, 8, 2],
          [row('reso'), -2, 1, 3]
        ];
        const res = a.propose(bundle, request, order);
        check(res?.status === 'ready', 'no queued motion ' + res?.status);
        modSurface.open(0, 'acid');
        const node = $('mrDials').querySelector('[data-key="cut"] .knobFace');
        node.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
        a.land(bar, 0, live);
        const q = TripudiumLive.inspect('A').history.at(-1);
        check(
          q.status === 'applied' &&
            q.yielded?.[0]?.[1] === 'cut' &&
            q.paths.length === 1 &&
            q.paths[0][1] === 'reso',
          'the DJ keeps cutoff, model plays resonance ' + JSON.stringify(q)
        );
        const controls = TripudiumLive.inspect('A').score.voices.find((v) => v.name === 'acid').controls;
        check(controls.find((c) => c.param === 'cut').owner === 'dj', 'cutoff overwritten');
        check(controls.find((c) => c.param === 'reso').owner === 'agent', 'independent gesture lost');
      } finally {
        flow.pilot = old;
      }
      midiMessage({ data: [0xb0, 119, 11], timeStamp: performance.now() - 5, target: { id: 'test' } });
      const timing = TripudiumLive.request({ op: 'score.read', deck: 'A' }).timing;
      check(
        timing.schedulerMs.count &&
          timing.prepareBarMs.count &&
          timing.peakVoices &&
          timing.midiDispatchMs.count === 1 &&
          timing.midiDispatchMs.p99 >= 4.5,
        'live measurements'
      );
      const oldEvents = events,
        oldCross = cross,
        enabled = consoleMix[1].on,
        before = link;
      const now = R.x.currentTime;
      try {
        consoleMix[1].on = true;
        cross = 0.5;
        const v = deckB.P.v.find((x) => !x.mute && x.kind === 'kick');
        check(v, 'deck B kick');
        voiceGlow.delete('1' + v.name);
        const pulse = (t) => ({ V: v, e: { v: 'x', d: 0.1, b: 0 }, side: 1, t });
        events = [pulse(now - 0.4), pulse(now + 0.1)];
        advance(now);
        check(!voiceGlow.has('1' + v.name) && events.length === 1, 'stale B flash');
        events.unshift(pulse(now - 0.05));
        advance(now);
        check(voiceGlow.has('1' + v.name) && events.length === 1, 'live B flash');
        const sent = [];
        const ws = {
          readyState: WebSocket.OPEN,
          bufferedAmount: 50000,
          send: (s) => sent.push(s),
          close() {}
        };
        link = {
          ready: true,
          ws,
          due: 0,
          fps: 30,
          width: 960,
          height: 540,
          route: '',
          modes: 16,
          lanes: true
        };
        const t = performance.now();
        sendLinkState(t);
        sendLinkState(t + 2);
        check(!sent.length && TripudiumLive.performance().skippedFrames === 1, 'congestion');
        blackout = true;
        sendLinkState(t + 4, true);
        check(JSON.parse(sent.at(-1)).black, 'blackout');
        blackout = false;
        ws.bufferedAmount = 0;
        sendLinkState(t + 48);
        check(!JSON.parse(sent.at(-1)).black, 'fresh scene');
        ws.send = () => {
          throw Error('disconnected');
        };
        sendLinkState(t + 98);
        check(!link && playing && TripudiumLive.performance().videoErrors === 1, 'video failure');
      } finally {
        link = before;
        blackout = false;
        cross = oldCross;
        consoleMix[1].on = enabled;
        events = oldEvents;
      }
      return timing;
    });
    console.log('Charge du live', out);
    const delayed = await p.evaluate(async () => {
      const request = TripudiumLive.request;
      const { deck, session, title, revision } = request({ op: 'score.read', deck: 'A' });
      const id = 'test-preview';
      const q = request({
        op: 'score.patch',
        id,
        deck,
        session,
        title,
        revision,
        edits: [{ key: 'hat', pattern: '<[~ x] [x ~]>' }]
      });
      if (q.status !== 'waiting') throw Error(JSON.stringify(q).slice(0, 160));
      liveTiming.late(0.04);
      const pending = request({ op: 'render.preview', id });
      const cancelled = request({ op: 'proposal.cancel', id });
      const r = await pending;
      return [cancelled.status, r.error?.reason, TripudiumLive.performance().delayedPreviews, playing];
    });
    assert.deepEqual(delayed, ['cancelled', 'cancelled', 1, true]);
    await p.waitForFunction((n) => playing && TripudiumLive.performance().scheduled > n, out.scheduled);
    await p.evaluate(() => stop(true));
    assert.deepEqual(errors, []);
    console.log('OK · six axes, priorité du DJ, panne du pont sans arrêt audio');
    await p.reload();
    // No relay, login or provider. The first mock request never completes on its own.
    await p.evaluate(() => {
      const calls = (window.calls = []);
      window.fetch = async (url, init) => {
        const route = new URL(url, location.href).pathname;
        if (route === '/local-models')
          return Response.json({
            session: 'test',
            hints: true,
            pulseMix: true,
            mixProtocol: 'named-v1',
            targetMix: true,
            models: [{ id: 'qa:small' }]
          });
        if (route !== '/direct') throw Error('Unexpected route');
        const input = JSON.parse(init.body);
        calls.push(input.hint ?? 'initial');
        if (calls.length === 1)
          return new Promise((_, reject) => {
            init.signal.addEventListener(
              'abort',
              () => {
                calls.push('interrompu');
                reject(init.signal.reason);
              },
              { once: true }
            );
          });
        if (calls.length === 3) return new Response('', { status: 429 });
        return Response.json({ moves: Array.from({ length: 3 }, () => ({ move: 'rest', brief: 'deep' })) });
      };
    });
    await p.click('#auto');
    await p.waitForFunction(() => playing && isDirecting() && !!live.origin);
    await p.click('#lcAgent');
    await p.click('#pilotLocal');
    await p.click('#localList');
    await p.click('#localStart');
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => window.calls.length === 1);
    await p.evaluate(() => {
      for (const hint of ['Ancienne', 'Dernière']) {
        $('aiHint').value = hint;
        $('aiLive').requestSubmit();
      }
    });
    await p.waitForFunction(() => showRun.flow.pilot.plan.size === 3, null, { timeout: 4000 });
    assert.deepEqual(await p.evaluate(() => window.calls), ['initial', 'interrompu', 'Dernière', 'Dernière']);
    await p.evaluate(() => stop(true));
    assert.deepEqual(errors, []);
    console.log('OK · calcul local obsolète annulé, dernière consigne seule, reprise après occupation');
  } finally {
    await chrome.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 900));
  process.exitCode = 1;
});
