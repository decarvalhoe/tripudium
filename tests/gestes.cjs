// node tests/gestes.cjs [page.html] — son, écriture et saisie, sans réseau.
'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function studio() {
  await studioTones.ready;
  function check(ok, message) {
    if (!ok) throw Error(message);
  }
  const near = (x, y, tol = 1e-6) => Math.abs(x - y) < tol;
  const source = 'bpm 133\nswing .31\nhat "x*16" pocket .53 feel .72 sway 13';
  const dry = compile(source),
    zero = compile(source + ' shuttle 0'),
    hat = compile(source + ' shuttle 1');
  const events = (p, c) => cyc(p.v[0], p, c);
  const offset = (15 / 133) * 0.2;
  for (const c of [0, 1]) {
    const list = events(hat, c);
    check(list.length === 16, 'La navette a changé le nombre de coups');
    for (const [n, e] of list.entries()) {
      check(near(((e.b - n / 16) * 240) / 133, n % 2 ? offset : 0), 'Double swing sur le pas ' + n);
      check(near(e.velocity, n % 2 ? (c && n === 15 ? 78 : 58) / 88 : 1), 'Accent ' + c + '/' + n);
      check(near(events(dry, c)[n].b, events(zero, c)[n].b), 'Le zéro doit être neutre');
    }
  }
  const bass = compile('bpm 132\nscale a minor\nbass "[~ ~ 0@2 ~ ~ 0@2 ~ 0 0@2 ~ ~ 0@2]" pickup 1');
  const bar = 240 / 132;
  const notes = events(bass, 1);
  check(notes.length === 5 && !events(bass, 0).some(n => n.pickup.reply) && notes.at(-1).pickup.reply, 'Réponse de basse');
  for (const [i, e] of notes.entries()) {
    const o = {};
    liveGestures.articulate(o, e, bar);
    check(near(o.decay, ([0.75, 0.75, 0.405, 0.75, 1.65][i] * bar) / 16), 'Durée de basse ' + i);
    check(near(e.velocity, [1, 0.57, 0.26, 0.76, 0.91][i]), 'Poids de basse ' + i);
  }
  const rate = 48000;
  const offline = seconds => new OfflineAudioContext(2, Math.ceil(rate * seconds), rate);
  const energy = (a, t, d = 0.025) => {
    const start = Math.round(rate * t),
      end = start + Math.round(rate * d);
    let sum = 0;
    for (let i = start; i < end; i++) sum += a[i] ** 2;
    return Math.sqrt(sum / (end - start));
  };
  const outs = b => [b.getChannelData(0), b.getChannelData(1)];
  {
    const x = offline(0.5),
      v = bass.v[0],
      src = [x.createOscillator()];
    liveGestures.finishBass(x, bass, v, notes.at(-1), 0, 0.16, src);
    check(src.length === 2, 'Portamento manquant');
    src[1].connect(x.destination);
    src[1].start();
    const pitch = (await x.startRendering()).getChannelData(0);
    check(near(pitch[rate * 0.01], 0) && near(pitch[rate * 0.15], 300), 'Portamento hors gamme');
  }
  {
    const x = offline(2.7),
      u = mk(x, 507);
    setGains(compile('rim "x"'), {}, 0, true, u);
    check(!u.returns, 'Construction inutile des retours');
    const p = compile('bpm 132\nrim "x" dubsend 1');
    setGains(p, {}, 0, true, u);
    const r = u.returns.dubsend;
    setGains(p, {}, 0, true, u);
    setGains(p, {}, 0, true, u.other);
    check(r === u.returns.dubsend && r !== u.other.returns.dubsend, 'Retours attribués à la mauvaise platine');
    r.wet.connect(x.destination);
    const pulse = x.createBufferSource();
    pulse.buffer = x.createBuffer(1, 32, rate);
    pulse.buffer.getChannelData(0)[0] = 1;
    pulse.connect(bus(p.v[0], u).fx.dubsend);
    pulse.start(0.05);
    syncEcho(u, 120, 2.53);
    check(
      [r, u.other.returns.dubsend].every(t => t.bpm === 120),
      'Resynchronisation des délais'
    );
    const [l, d] = outs(await x.startRendering());
    const gap = 45 / 132;
    let prev = Infinity;
    for (let n = 1; n <= 7; n++) {
      const t = 0.05 + n * gap;
      const a = energy(l, t - 0.001),
        b = energy(d, t - 0.001);
      if (n === 7) check(a + b < 1e-9, 'Un septième écho est présent');
      else {
        check(a + b > 1e-7 && a + b < prev && (n % 2 ? a < b : b < a), 'Écho ' + n + ' trop fort ou mal placé');
        check(energy(l, t - 0.05) + energy(d, t - 0.05) < 1e-9, 'Pré-écho');
        prev = a + b;
      }
    }
  }
  {
    const x = offline(0.42),
      u = mk(x, 203);
    const p = compile('kick "x"\nrim "x" dubsend .8');
    setGains(p, {}, 0, true, u);
    const r = u.returns.dubsend,
      dc = x.createConstantSource();
    dc.connect(r.wet).connect(x.destination);
    dc.start(0);
    const track = bus(p.v[0], u);
    track.audible = false;
    duckSynth(u, p, 0.04, track, 1);
    track.audible = true;
    duckSynth(u, p, 0.16, track, 1);
    const [l] = outs(await x.startRendering());
    check(
      near(l[rate * 0.05], 1) &&
        near(l[Math.round(rate * 0.17)], 10 ** (-12 / 20), 0.005) &&
        l[Math.round(rate * 0.32)] > 0.95,
      'Atténuation au kick · ' + [l[2400], l[8160], l[15360]]
    );
  }
  for (const mute of [false, true]) {
    const x = offline(1.2),
      u = mk(x, 222),
      p = compile('bpm 132\nkick "x" sound thud decay .23 undertow .6'),
      v = p.v[0];
    const event = events(p, 0)[0];
    v.mute = mute;
    setGains(p, {}, 0, true, u);
    const room = u.returns.undertow;
    room.wet.connect(x.destination);
    hit(u, p, v, event, 0.05, bar, 0, bus(v, u));
    const [l, r] = outs(await x.startRendering());
    check(
      l.every((v, i) => v === r[i] && Number.isFinite(v)),
      'Le grave doit être mono'
    );
    check(energy(l, 0.05, 0.109) < 1e-8, 'Pré-délai de la pièce');
    const amount = energy(l, 0.19, 0.28);
    check(mute ? amount < 1e-8 : amount > 1e-4, 'Retour de pièce, mute=' + mute + ' · ' + amount);
  }
  {
    const x = offline(8 * bar + 0.01),
      osc = x.createOscillator();
    osc.frequency.value = 1080;
    liveGestures.sweep(x, osc, 0, 8 * bar, bar, 0, 1).connect(x.destination);
    osc.start(0);
    const [l, r] = outs(await x.startRendering());
    check(
      energy(l, bar * 2) > energy(l, bar * 6) * 1.45 && energy(r, 0.01) > energy(l, 0.01) * 1.1,
      'Ouverture et décalage stéréo'
    );
    check(near(liveGestures.cutoff(0, 0, 1), liveGestures.cutoff(8, 0, 1)), 'Retour à la phase initiale');
  }
  const keys = Object.keys(liveGestures.names);
  const counts = Object.fromEntries(keys.map(k => [k, 0]));
  let rests = 0,
    slow = 0;
  for (let seed = 1; seed <= 512; seed++) {
    const id = roCraft.identity(seed);
    const r = setRecipe(
      { length: 128, bpm: 124 },
      { style: 'roDub', seed, root: 'a', energy: 3, mode: id.mode, swing: id.swing }
    );
    for (const phase of [6, 8]) {
      const code = phraseCode(r, phase);
      if (code.includes('1220..4080/17')) slow++;
      const p = compile(code);
      const lanes = p.v.filter(v => keys.some(key => v.p[key]));
      check(lanes.length <= 1, 'Superposition · ' + seed);
      if (!lanes.length) {
        if (phase === 6) rests++;
        continue;
      }
      const v = lanes[0],
        k = keys.find(key => v.p[key]);
      check(liveGestures.applyTo(v.kind, k), 'Voix incompatible · ' + seed);
      const hits = a => Array.from({ length: 8 }, (_, c) => cyc(a, p, phase * 8 + c)).flat();
      check(hits(v).length > 0, 'Geste sur une piste vide · ' + k + ' ' + seed);
      if (k === 'undertow') {
        check(!hits(p.v[3]).length && phase === 8, 'Sous-grave doublé · ' + seed);
        check(v.p.undertow(71.25) > 0 && !v.p.undertow(71.5), 'Sortie de pièce · ' + seed);
      }
      if (k === 'dubsend') check(!v.p.delay && hits(v).length <= 8, 'Délais superposés · ' + seed);
      if (k === 'sweep' && v.kind === 'dub')
        check(
          hits(v).every(e => e.d === 2),
          'Tenue · ' + seed
        );
      counts[k]++;
    }
    for (const [part, pass, bar] of [
      [0, 0, 0],
      [1, 0, 16],
      [2, 0, 32],
      [6, 1, 104],
      [7, 0, 112]
    ]) {
      const out = roCraft.gesturesFor(id, { ...r, roIn: 40, roOut: 24 }, part, pass, bar);
      check(!Object.keys(out).length, 'Geste dans le recouvrement');
    }
    check(!Object.keys(roCraft.gesturesFor(id, { ...r, roBlending: true }, 3, 0, 48)).length, 'Recouvrement hybride');
  }
  check(
    Object.values(counts).every(n => n > 20) && slow && rests > 10,
    'Manque de contraste · ' + JSON.stringify({ counts, slow, rests })
  );
  return { offsetMs: offset * 1000, counts, rests, slow };
}
async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage(),
      errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    await p.goto(
      pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href + '?live=roDub'
    );
    const result = await p.evaluate(studio);
    await p.evaluate(() => {
      ta.value = 'bpm 124\nkick "x*4"\nbass "~ 0"\nrim "x ~"\nhat "x*16"\npad "[0,2,4]" slow 8';
      $('craft').click();
    });
    for (const [n, voice, key] of [
      ['07', 'bass', 'pickup'],
      ['08', 'rim', 'dubsend'],
      ['09', 'hat', 'shuttle'],
      ['10', 'pad', 'sweep'],
      ['11', 'kick', 'undertow']
    ]) {
      await p.selectOption('#craftLine', voice);
      const btn = p.locator('#craftList button').filter({ hasText: n + ' ·' });
      assert.equal(await btn.count(), 1);
      assert.ok(await btn.isEnabled());
      const before = await p.evaluate(() => ta.value);
      await btn.click();
      assert.ok(
        await p.evaluate(({ voice, key }) => !!compile(ta.value).v.find(v => v.kind === voice)?.p[key], { voice, key }),
        key
      );
      await p.click('#craftUndo');
      assert.equal(await p.evaluate(() => ta.value), before);
    }
    const links = await p.locator('#craftList .studies:not([data-lot]) a').evaluateAll(list => list.map(a => a.href));
    assert.equal(links.length, 5);
    await p.goto(links[0]);
    await p.evaluate(() => localStorage.setItem(SESSION_KEY, 'original'));
    for (const [i, url] of links.entries()) {
      await p.goto(url);
      await p.waitForSelector('#studyCompare');
      assert.equal(
        await p.evaluate(() => {
          const { key, lane } = liveStudy;
          return (
            !canSave &&
            localStorage.getItem(SESSION_KEY) === 'original' &&
            live.code === ta.value &&
            deckB.code === tb.value &&
            !live.P.v[lane].p[key] &&
            !!deckB.P.v[lane].p[key] &&
            cross === 1 &&
            consoleMix[1].on
          );
        }),
        true,
        'Étude ' + i
      );
      if (i === 0 || i === 4) {
        await p.click('#play');
        await p.waitForFunction(() => playing && atBeat > 0, null, { timeout: 10000 });
      }
      await p.click('#studyA');
      assert.equal(await p.evaluate(() => masterSide()), 0);
      await p.click('#studyB');
      assert.equal(await p.evaluate(() => masterSide()), 1);
      await p.click('#studyLabel');
      assert.ok(await p.evaluate(() => tb.selectionEnd > tb.selectionStart));
      if (i === 0 || i === 4) {
        assert.ok(await p.evaluate(() => playing));
        await p.click('#play');
      }
    }
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
