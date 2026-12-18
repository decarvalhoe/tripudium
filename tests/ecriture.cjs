'use strict';
// Real transport in an isolated Chrome profile. The provider is a fixture.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { music, output } = require('../src/abonnements.cjs');

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1370, height: 902 } });
    p.setDefaultTimeout(15000);
    const errors = [],
      requests = [];
    p.on('pageerror', e => errors.push(e.message));
    const moves = ['keep', 'bass', 'chords'].map(move => ({ move, brief: 'deep' }));
    const text = 'hat "~ x ~ x" gain .318';
    await p.route(/^https?:/, async r => {
      const req = r.request(),
        url = new URL(req.url());
      if (url.port !== '17854') return r.abort();
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST',
        'access-control-allow-headers': 'Content-Type,X-Tripudium',
        'access-control-allow-private-network': 'true'
      };
      if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      if (url.pathname === '/local-models')
        return r.fulfill({ headers, json: { session: 'qa', models: [{ id: 'demo' }] } });
      const data = req.postDataJSON();
      requests.push(data);
      return r.fulfill({ headers, json: { moves, write: text } });
    });
    const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=acidTek&set=128.peak.141425';
    const open = async (split = false) => {
      await p.goto(url);
      if (split)
        await p.evaluate(() => {
          routeMode = 'split';
          window.qaCue = [];
          const route = AudioBufferSourceNode.prototype.connect;
          AudioBufferSourceNode.prototype.connect = function (dest, ...args) {
            if (
              R &&
              this.context === R.x &&
              this.buffer?.sampleRate === 48000 &&
              this.buffer.duration > 3 &&
              this.buffer.numberOfChannels === 2
            )
              qaCue.push(dest === R.cueBus);
            return route.call(this, dest, ...args);
          };
        });
      await p.click('#auto');
      await p.waitForFunction(
        () => playing && isDirecting() && live.origin && deckB.origin && showRun.flow.history.length
      );
      await p.click('#lcAgent');
      await p.click('#writeDesk > summary');
    };
    const api = r => p.evaluate(r => TripudiumLive.request(r), r);
    const read = (deck = 'A') => api({ op: 'score.read', deck });
    const status = id => api({ op: 'proposal.status', id });
    const mode = (i, value) => p.selectOption('#writeMode' + i, value);
    const edits = (key, text) => [{ key, text }];
    const cmd = (s, id, ev = edits('hat', text)) => ({
      op: 'score.patch',
      id,
      deck: s.deck,
      revision: s.revision,
      session: s.session,
      title: s.title,
      edits: ev
    });
    const wait = async (id, goal = 'applied') => {
      await p.waitForFunction(
        ({ id, goal }) => TripudiumLive.request({ op: 'proposal.status', id }).status === goal,
        { id, goal },
        { timeout: 25000 }
      );
    };
    const why = async (r, v) => {
      const result = await api(r);
      assert.equal(result.error?.reason, v, JSON.stringify(result).slice(0, 330));
    };
    await open();
    const schema = await api({ op: 'language.schema' });
    assert.ok(schema.numeric.includes('cut') && schema.instruments.some(x => x.kind === 'acid'));
    assert.ok((await api({ op: 'capabilities.list' })).operations.includes('score.replace'));
    const cold = await read();
    assert.equal(cold.access, 'observe');
    await why(cmd(cold, 'no'), 'forbidden');
    const invalid = await api({ op: 'score.compile', code: 'bpm 124\nwrong "x"' });
    assert.equal(invalid.error.line, 2);
    const score =
      'bpm 142\nscale g minor\nchords "<0 3 4 0>"\nkick "x*4"\nacid "0 ~ 7 ~" gain .2\n | cut 208..980/4\nhat "x(5,8)" gain .3';
    assert.equal((await api({ op: 'score.compile', code: score, bars: 4 })).voices.length, 3);
    await mode(0, 'suggest');
    await p.selectOption('#writeTarget0', 'hat');
    const restricted = await read();
    assert.equal(restricted.patternOnly, 'hat');
    await why(cmd(restricted, 'too-wide'), 'scope');
    await why(cmd(restricted, 'other-row', [{ key: 'clap', pattern: '~ x' }]), 'scope');
    await why(cmd(restricted, 'hidden-row', [{ key: 'hat', pattern: 'x" gain .5' }]), 'pattern');
    const written = await api(cmd(restricted, 'rhythm', [{ key: 'hat', pattern: '<[~ x] [x ~]>' }]));
    assert.equal(written.status, 'waiting');
    assert.equal((await api({ op: 'proposal.cancel', id: 'rhythm' })).status, 'cancelled');
    await p.selectOption('#writeTarget0', '');
    const a = await read();
    await why(cmd(cold, 'stale'), 'stale');
    await why({ ...cmd(a, 'miss'), bar: a.bar }, 'late');
    await why({ ...cmd(a, 'wrong'), title: 1000000 }, 'title_changed');
    await why({ ...cmd(a, 'other'), session: 'old' }, 'session');
    await why(cmd(a, 'tempo', edits('bpm', 'bpm 210')), 'tempo');
    await why(cmd(a, 'bad1', [...edits('hat', text), ...edits('bass', 'bass "notValid"')]), 'compile');
    await why(cmd(a, 'bad2', [...edits('hat', text), ...edits('hat', null)]), 'duplicate');
    await why(cmd(a, 'bad3', edits('hat', 'hat "~ x"\nkick "x"')), 'patch');
    assert.equal((await read()).pending, null);
    const req = cmd(a, 'some-hat');
    const dry = await api({ ...req, op: 'score.diff' });
    assert.equal(dry.diff.length, 1);
    assert.equal((await read()).code, a.code);
    const first = await api(req);
    assert.equal(first.status, 'waiting', JSON.stringify(first));
    assert.deepEqual(await api(req), first);
    await why({ ...req, edits: edits('hat', null) }, 'id_used');
    await why(cmd(a, 'another'), 'busy');
    await why({ op: 'proposal.accept', id: req.id }, 'op');
    const analysis = await api({ op: 'render.preview', id: req.id });
    assert.equal(analysis.route, 'analysis', JSON.stringify(analysis));
    assert.ok(Number.isFinite(analysis.rmsDbfs));
    await p.click('#lcDesk [data-close]');
    await p.keyboard.press('F2');
    await p.keyboard.press('F6');
    await p.waitForFunction(
      () => document.body.classList.contains('stageBare') && $('writeAlert0').getBoundingClientRect().width > 0
    );
    // A responsive reflow may wrap a voice across lines without changing the music.
    const layoutOnly = await p.evaluate(() => {
      const old = repl.width,
        before = live.code;
      repl.width = '120';
      refold();
      const different = live.code !== before;
      repl.width = old;
      refold();
      return [different, TripudiumLive.request({ op: 'score.read', deck: 'A' }).revision];
    });
    assert.deepEqual(layoutOnly, [true, a.revision]);
    await p.click('#writeAlert0');
    await p.click('#writeDecline0');
    await p.click('#lcDesk [data-close]');
    await p.keyboard.press('F2');
    await p.click('#lcAgent');
    assert.equal((await status(req.id)).status, 'declined');
    assert.equal((await api(req)).status, 'declined');
    assert.equal((await read()).code, a.code);
    await mode(1, 'direct');
    const b = await read('B');
    const replacement = {
      op: 'score.replace',
      id: 'all-B',
      code: score,
      session: b.session,
      title: b.title,
      deck: 'B',
      revision: b.revision
    };
    const whole = await api(replacement);
    assert.equal(whole.status, 'ready', JSON.stringify(whole));
    const adjust = await api(cmd(a, 'accept'));
    assert.equal(adjust.status, 'waiting', JSON.stringify(adjust));
    await p.click('#writeAccept0');
    await wait('accept');
    await wait('all-B');
    assert.equal((await read('B')).code, score);
    assert.ok((await read()).code.includes(text));
    assert.equal((await api(replacement)).status, 'applied');
    await why(cmd(a, 'expired'), 'stale');
    await p.click('#writeUndo1');
    await p.waitForFunction(
      () => TripudiumLive.request({ op: 'score.read', deck: 'B' }).last?.status === 'applied'
    );
    assert.equal((await read('B')).code, b.code);
    const q = await api(cmd(await read(), 'cancel', edits('hat', null)));
    assert.equal((await api({ op: 'proposal.cancel', id: q.id })).status, 'cancelled');
    const rev = await api(cmd(await read(), 'rev', edits('hat', null)));
    await mode(0, 'observe');
    assert.equal((await status(rev.id)).status, 'revoked');
    await p.keyboard.press('Shift+Escape');
    console.log(
      'OK · langage complet, double envoi, erreurs, CUE isolé, validation A, remplacement B, restitution et révocation'
    );

    await open(true);
    await mode(0, 'suggest');
    await p.click('#writeSample0');
    await p.click('#writeCue0');
    await p.waitForFunction(() => $('writeStatus0').textContent.includes('Casque · crête'));
    assert.deepEqual(await p.evaluate(() => qaCue), [true]);
    await p.click('#writeDecline0');
    await mode(0, 'direct');
    await p.click('#lcDesk [data-close]');
    await p.keyboard.press('F8');
    assert.equal(await p.getAttribute('#stTake', 'aria-pressed'), 'true');
    const touch = await p.evaluate(() => {
      modSurface.open(0, 'acid');
      const dial = $('mrDials').querySelector('[data-key="cut"] .knobFace');
      dial.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
      return TripudiumLive.inspect('A')
        .score.voices.find(v => v.name === 'acid')
        .controls.find(c => c.param === 'cut');
    });
    assert.equal(touch.owner, 'dj');
    const s = await read();
    await why(cmd(s, 'delete', edits('acid', null)), 'held');
    const played = await api(cmd(s, 'acid', edits('acid', 'acid "~ 0 7 ~" gain .24 cut 220')));
    assert.equal(played.status, 'ready', JSON.stringify(played));
    await wait('acid');
    const retained = await p.evaluate(() =>
      TripudiumLive.inspect('A')
        .score.voices.find(v => v.name === 'acid')
        .controls.find(c => c.param === 'cut')
    );
    assert.equal(retained.owner, 'dj');
    assert.equal(retained.effective, touch.effective);
    await p.evaluate(() => {
      $('mrReturn').value = '4';
      $('mrRelease').click();
    });
    const handBack = await p.evaluate(() =>
      TripudiumLive.inspect('A')
        .score.voices.find(v => v.name === 'acid')
        .controls.find(c => c.param === 'cut')
    );
    assert.equal(handBack.owner, 'return');
    await p.waitForFunction(
      () =>
        TripudiumLive.inspect('A')
          .score.voices.find(v => v.name === 'acid')
          .controls.find(c => c.param === 'cut').owner === 'score'
    );
    await p.keyboard.press('F8');
    await p.waitForFunction(() => $('takeShelf').querySelector('button'));
    const pending = await api(cmd(await read(), 'dj'));
    assert.equal(pending.status, 'ready');
    await p.evaluate(() => {
      ta.value += '\n// DRAFT-PRIVATE';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    assert.equal((await status('dj')).status, 'draft');
    await why(cmd(await read(), 'not-yet'), 'draft');
    assert.ok(await p.evaluate(() => ta.value.includes('DRAFT-PRIVATE') && isDirecting()));
    assert.ok(!(await read()).code.includes('DRAFT-PRIVATE'));
    await p.keyboard.press('Shift+Escape');
    assert.equal((await read()).access, 'observe');
    await p.click('#takes');
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#takeExport')]);
    const take = JSON.parse(
      require('node:zlib').gunzipSync(require('node:fs').readFileSync(await download.path()))
    );
    assert.equal(take.version, 2);
    assert.ok(take.codes.some(text => text.includes('acid "~ 0 7 ~" gain .24 cut 220')));
    assert.ok(take.bars.some(r => r[8]?.some(([side, voice]) => !side && voice === 'acid')));
    await p.click('#takeListen');
    await p.waitForFunction(() => $('takeAlert').textContent.includes('brouillon'));
    assert.ok(await p.evaluate(() => ta.value.includes('DRAFT-PRIVATE') && !playing));
    await p.goto(url);
    await p.click('#takes');
    await p.setInputFiles('#takeFile', {
      name: 'live.tripu',
      mimeType: 'application/octet-stream',
      buffer: require('node:fs').readFileSync(await download.path())
    });
    await p.waitForFunction(() => $('takeShelf').querySelector('button') && !$('takeListen').disabled);
    await p.click('#takeListen');
    await p.waitForFunction(
      () => playing && codeTakes.playing && live.code.includes('acid "~ 0 7 ~" gain .24 cut 220')
    );
    assert.ok((await read()).access === 'observe');
    await p.keyboard.press('Shift+Escape');
    console.log('OK · le DJ conserve sa coupure et son brouillon sans interrompre le mix');

    await open();
    await mode(0, 'direct');
    await p.check('#writeShare0');
    await p.click('#pilotLocal');
    await p.click('#localList');
    await p.click('#localStart');
    await p.waitForFunction(() => showRun.flow.pilot?.plan.size === 3);
    const offer = requests[0];
    assert.equal(offer.writing.deck, 'A');
    assert.ok(!offer.writing.code.includes('//'));
    assert.equal(offer.writing.phrase.length, 2);
    const phrase = offer.writing.phrase;
    const direction = offer.writing.direction;
    assert.ok(direction?.accents.length && direction.degrees.length);
    const sendDirection = extra => music({...offer,writing:{...offer.writing,direction:{...direction,...extra}}},false);
    assert.deepEqual(sendDirection({}).data.writing.direction, direction);
    for (const extra of [{note:'private'}, {degrees:[7]}, {accents:[16]}, {slots:[8]}, {slots:[1,2,3]},
        {step:0}, {tail:17}, {reach:0}, {follow:'true'}, {handoff:'private'}, {density:2}]) assert.throws(() => sendDirection(extra));
    const gridData={slots:[0,3],follow:true};
    const packetScore = extra => music({...offer,writing:{...offer.writing,...extra}},false).data.writing;
    assert.deepEqual(packetScore({grid:gridData}).grid,gridData);
    assert.ok(packetScore({}).heard.attacks>0);
    for (const bad of [{grid:{...gridData,slots:[8]}},{grid:{...gridData,follow:'yes'}},
        {heard:{...offer.writing.heard,text:'private'}},{heard:{...offer.writing.heard,attacks:-2}}])
      assert.throws(()=>packetScore(bad));
    const relay = {phase:'exit',bars:8,span:32};
    const handoff = extra => music({...offer,writing:{...offer.writing,relay:{...relay,...extra}}},false);
    assert.deepEqual(handoff({}).data.writing.relay,relay);
    for (const field of [{comment:'private'},{span:48},{bars:-1},{phase:'arrival'},{phase:'both'}])
      assert.throws(()=>handoff(field));
    for (const extra of [{note:'PRIVATE'}, {tones:[12]}, {open:[16]}, {kick:['0']}, {motif:Array(17).fill(1)}]) {
      const invalid = [{...phrase[0], ...extra}, phrase[1]];
      assert.throws(() => music({...offer, writing:{...offer.writing, phrase:invalid}}, false));
    }
    const restrictedTask = music(
      { ...offer, writing: { ...offer.writing, patternOnly: 'hat', pitched: false } },
      false
    );
    const grid = [Array(16).fill('~'), Array(16).fill('x')];
    assert.deepEqual(output({ moves, write: grid }, restrictedTask).write, grid);
    assert.equal(output({ moves, write: [['skipped']] }, restrictedTask).write, undefined);
    assert.equal(output({ moves, write: text }, restrictedTask).write, undefined);
    const task = music(offer, false);
    assert.ok(task.schema.required.includes('write'));
    assert.equal(output({ moves, write: text }, task).write, text);
    assert.throws(() => music({ ...offer, writing: { ...offer.writing, code: '// DRAFT-PRIVATE' } }, false));
    const next = await read();
    assert.equal(next.pending?.status, 'ready', JSON.stringify(next.last));
    assert.equal(next.pending.author, 'model');
    // Keep a measure of the untouched arrangement, not just the proposed row.
    await p.waitForFunction(() => !!liveLab.writingBase(showRun, 0, 8));
    const expected = await p.evaluate(() => {
      const data = liveLab.writingBase(showRun, 0, 8);
      return data?.P.v.filter(v => v.name !== 'hat').map(v => v.raw);
    });
    await wait(next.pending.id);
    const liveState = await read();
    assert.ok(liveState.code.includes(text));
    const rest = await p.evaluate(() => live.P.v.filter(v => v.name !== 'hat').map(v => v.raw));
    assert.ok(expected?.length);
    assert.deepEqual(rest, expected);
    assert.equal(liveState.last.bar, 9);
    assert.equal(liveState.meters.master.length, 2);
    assert.ok(liveState.recent.some(v => v.voice === 'kick'));
    await p.keyboard.press('Shift+Escape');
    assert.equal((await read()).sharing, false);
    assert.deepEqual(errors, []);
    console.log(
      'OK · pilote simulé, partage explicite, contrôle du plan, réponse en mesure 9, autres voix et niveaux du master'
    );
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
