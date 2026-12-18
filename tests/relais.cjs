// node tests/relais.cjs — partitions, reprise, horloge et refus DJ, sans fournisseur.
'use strict';
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage(),
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route(/^https?:/, (r) => r.abort());
    await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=peakTek&set=128.peak.918');
    const summary = await p.evaluate(() => {
      const check = (v, id) => {
        if (!v) throw Error(id);
      };
      const make = (body, offset = 0) => {
        const code = 'bpm 128\nscale c minor\n' + body,
          P = compile(code);
        P.offset = offset;
        return { code, P, mix: Object.fromEntries(P.v.map((v) => [v.name, freshMix()])) };
      };
      const audit = (d, c) => {
        // Reopen the compact text just like the editor or a replay.
        const P = compile(pretty(d.code, { cols: 66, compact: true }));
        P.offset = d.P.offset;
        const events = (p) =>
          p.v.map((v) => [
            v.name,
            Array.from({ length: 8 }, (_, i) =>
              cyc(v, p, c + i - p.offset).map((e) => [e.v, +e.b.toFixed(5), +e.d.toFixed(5)])
            )
          ]);
        check(JSON.stringify(events(d.P)) === JSON.stringify(events(P)), 'relecture de ' + d.code.slice(0, 120));
      };
      const item = { start: 8, span: 8, side: 1, recipe: { style: 'peakTek' } };
      const count = (d, voice, c) =>
        cyc(
          d.P.v.find((x) => x.name === voice),
          d.P,
          c - d.P.offset
        ).length;
      const fixture = () => [
        make('kick "x*4"\nlead "c4" mask "<0 1>"'),
        make('kick "x*4"\nfm "c#4"\nhat "~ x"', 8)
      ];
      {
        const pair = fixture(),
          before = pair.map((d) => d.code);
        const r = phraseRelay.arrange(pair, item, 8);
        check(r.rub === 4 && r.kick === 32, 'demi-tons ' + JSON.stringify(r));
        for (let c = 8; c < 16; c++) {
          const a = count(pair[0], 'lead', c),
            b = count(pair[1], 'fm', c);
          check(a + b === 1 && (!a || c % 2), 'masque existant ' + c);
          check(
            count(pair[c < 12 ? 0 : 1], 'kick', c) === 4 && !count(pair[c < 12 ? 1 : 0], 'kick', c),
            'grave ' + c
          );
          check(count(pair[1], 'hat', c) === 1, 'charleston');
        }
        pair.forEach((d) => audit(d, 8));
        const held = fixture();
        const locked = [new Set(), new Set(['fm', 'kick'])];
        phraseRelay.arrange(held, item, 8, locked);
        check(held[1].code === before[1], 'prise en main');
        const both = fixture(),
          protectedRows = phraseRelay.arrange(both, item, 8, [new Set(['lead', 'kick']), locked[1]]);
        check(protectedRows.protected === 36 && both.every((d, i) => d.code === before[i]), 'deux choix du DJ');
        const solo = fixture();
        solo[0].mix.lead.solo = true;
        const muted = phraseRelay.arrange(solo, item, 8);
        check(muted.kick === 0 && count(solo[1], 'kick', 9) === 4, 'solo ne peut pas ouvrir un trou');
      }
      {
        const makeFm = () => [
          make('fm "0 ~ 2 ~ 0 ~ 2 ~ 0 ~ 2 ~ 0 ~ 2 ~"'),
          make('fm "~ 0 ~ 2 ~ 0 ~ 2 ~ 0 ~ 2 ~ 0 ~ 2"', 8)
        ];
        const pair = makeFm();
        const r = phraseRelay.arrange(pair, { ...item, recipe: { style: 'hypnotic' } }, 8);
        check(r.answer === 64, 'réponses sans collision frontale');
        for (let c = 8; c < 16; c++)
          check(count(pair[0], 'fm', c) + count(pair[1], 'fm', c) === 8, 'appel réponse FM');
      }
      {
        const e = { ...item };
        const pair = [make('lead "0 ~ 2 ~ 4 ~ 3 ~"'), make('lead "0 ~ 0 ~ 0 ~ 0 ~"', 8)];
        phraseRelay.arrange(pair, e, 8);
        const contour = phraseRelay.memoryFor(e, 16);
        check(
          contour?.length === 3 && contour[0] > 0 && contour[2] < 0,
          'mouvement mélodique du titre précédent'
        );
        check(!phraseRelay.memoryFor(e, 15) && !phraseRelay.memoryFor(e, 24), 'fenêtre de réponse');
        const track = make('lead "0 ~ 0 ~ 0 ~ 0 ~"');
        const proposals = musicalReply.candidates(track.P, track.P.v[0], {
          style: 'peakTek',
          age: 8,
          relay: { phase: 'arrival' },
          contour
        });
        check(
          proposals.some((m) => m.summary.includes('contour du titre précédent')),
          'réponse dans la gamme d’arrivée'
        );
      }
      {
        const kickPair = () => [
          make('kick "x*4"'),
          { ...make('kick "x*3" hpf 420', 8), generated: true, agentEntry: {} }
        ];
        const pair = kickPair();
        const r = phraseRelay.arrange(pair, item, 8);
        const high = pair[1].P.v[0].p.hpf;
        check(r.opened === 4 && high(0) === 420 && high(4) === 20, 'retour du grave au pivot');
        for (let c = 8; c < 16; c++)
          check(count(pair[0], 'kick', c) + count(pair[1], 'kick', c) === (c < 12 ? 4 : 3), 'kick ternaire');
        pair.forEach((d) => audit(d, 8));
        for (const choice of [{ generated: false }, { writingId: 'dj' }, { agentEntry: { instruments: { kick: '808' } } }]) {
          const held = kickPair();
          Object.assign(held[1], choice);
          check(!phraseRelay.arrange(held, item, 8).opened && held[1].P.v[0].p.hpf(4) === 420, 'filtre choisi');
        }
        const locked = kickPair(), initial = locked[1].code;
        phraseRelay.arrange(locked, item, 8, [new Set(), new Set(['kick'])]);
        check(locked[1].code === initial, 'filtre du DJ');
      }
      const rows = [];
      for (const [style, seed] of [
        ['peakTek', 918],
        ['hypnotic', 4242],
        ['roDub', 731],
        ['acidTek', 141425]
      ]) {
        const run = liveLab.create(style, 128, seed, 'story');
        const handoffs = run.entries.slice(1, 3);
        for (const e of handoffs) {
          const inBar = e.start;
          const pre = phraseRelay.before(run, inBar - 8);
          const post = phraseRelay.before(run, inBar + e.span);
          check(
            pre?.phase === 'exit' &&
              pre.bars === 8 &&
              post?.phase === 'arrival' &&
              !phraseRelay.before(run, inBar),
            'fenêtres'
          );
          for (let c = e.start; c < e.start + e.span; c += 8) {
            const pair = planSetBar(run, c),
              r = run.flow.relay;
            check(r?.bar === c && !r.fallback, style + ' · repli m. ' + c);
            pair.forEach((d) => audit(d, c));
            const heads = pair.map((d, i) => phraseRelay.inspect(d, i, c, new Set()));
            let doubled = 0;
            for (const a of heads[0])
              for (const b of heads[1]) if (a.bar === b.bar && phraseRelay.conflict(a, b) === 'kick') doubled++;
            check(doubled === 0, style + ' · double kick m. ' + c);
            check(
              heads.flat().some((g) => g.kick),
              'kick absent'
            );
            rows.push({
              style,
              side: e.side,
              kick: r.kick,
              bass: r.bass,
              answer: r.answer,
              rub: r.rub,
              double: r.double,
              ms: r.ms
            });
          }
        }
        $('voiceHandoff').checked = false;
        check(!phraseRelay.before(run, handoffs[1].start + handoffs[1].span), 'désactivation');
        const free = fixture(),
          initial = free.map((d) => d.code);
        phraseRelay.apply(run, item, handoffs[0], 8, free);
        check(
          free.every((d, i) => d.code === initial[i]),
          'préserver l’arrangement initial'
        );
        $('voiceHandoff').checked = true;
        liveLab.dispose(run);
      }
      const melody = make('kick "x*4"\nlead "<[0 ~ 2 ~ 4 ~ 2 ~]!8>"');
      const voice = melody.P.v[1],
        answers = musicalReply.candidates(melody.P, voice, {
          style: 'peakTek',
          age: 8,
          relay: { phase: 'exit', bars: 8, span: 16 }
        });
      check(answers.length && answers[0].summary.includes('sortie dans 8'), 'anticipation de la sortie');
      for (let b = 0; b < 6; b++) {
        const old = ask(voice.n, b, voice.seed),
          next = ask(parsePat(answers[0].pattern, 0), b, voice.seed);
        check(old.map((e) => [e.v, e.b]).join() === next.map((e) => [e.v, e.b]).join(), 'préparation prématurée');
      }
      return rows;
    });
    assert.deepEqual(errors, []);
    assert.deepEqual([...new Set(summary.map((x) => x.side))].sort(), [0, 1]);
    console.log(
      'OK ·',
      summary.length,
      'phrases des 8 relais A/B et B/A · maxima',
      Math.max(...summary.map((x) => x.ms)),
      'ms'
    );
    console.log(
      'Groupes d’attaques réservés',
      Object.fromEntries(
        ['kick', 'bass', 'answer', 'rub', 'double'].map((k) => [k, summary.reduce((n, x) => n + x[k], 0)])
      )
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
