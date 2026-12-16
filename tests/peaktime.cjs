// node tests/peaktime.cjs [URL] · isolated Chrome, muted output, no bridge, no network.
// Peak time writes each title from an intention drawn against measured records. Check the
// instruments added for it, the intention, the low note, the form it writes (breaks, build,
// kick drops), the low end between the kicks, the mix and the memory of the set.
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const url = new URL(process.argv[2] || pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const p = await browser.newPage({ viewport: { width: 1366, height: 800 } });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(120000);
    await p.goto(url.href);
    assert.equal(await p.evaluate(() => studioTones.ready), true);

    // Thirteen instruments, each on the strips that may use it, each audible and bounded.
    const sounds = await p.evaluate(async () => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      const lanes = { slam: 'kick', ram: 'kick', surge: 'bass', growl: 'bass', chick: 'hat', sizzle: 'open', ride: 'open', crash: 'open', crack: 'clap', whoosh: 'open', jab: 'stab', blade: 'stab', alarm: 'lead' };
      const ids = Object.keys(lanes),
        rate = 48000,
        slot = 1.2;
      for (const id of ids) {
        ok(studioTones.options(lanes[id]).includes(id) && studioTones.names[id] && TIMBRES[id]?.length === 4, 'registered ' + id);
        ok(studioTones.crafted(id), 'crafted ' + id);
      }
      for (const bad of ['kick "x" sound surge', 'bass "0" sound slam', 'hat "x" sound jab', 'stab "0" sound ride'])
        ok(
          (() => {
            try {
              compile(bad);
            } catch {
              return true;
            }
          })(),
          'accepted: ' + bad
        );
      const x = new OfflineAudioContext(2, Math.ceil(rate * slot * ids.length), rate),
        u = mk(x, 77);
      u.vol.gain.value = 0;
      u.lpf.connect(x.destination);
      for (const [n, id] of ids.entries()) {
        const drum = DR.includes(lanes[id]),
          P = compile('bpm 136\nscale g phrygian\nduck 0\n' + lanes[id] + (n % 2 ? '2' : '') + ' "' + (drum ? 'x' : '0') + '" sound ' + id + ' gain 1 pan 0 decay .3'),
          v = P.v[0];
        setGains(P, {}, n * slot, true, u);
        hit(u, P, v, { ...cyc(v, P, 0)[0], b: 0 }, n * slot + 0.02, 240 / 136, n, bus(v, u));
      }
      const b = await x.startRendering(),
        l = b.getChannelData(0),
        r = b.getChannelData(1),
        out = {};
      for (const [n, id] of ids.entries()) {
        let e = 0,
          peak = 0;
        for (let i = Math.round(n * slot * rate), z = Math.round((n + 1) * slot * rate); i < z; i++) {
          const v = Math.max(Math.abs(l[i]), Math.abs(r[i]));
          ok(Number.isFinite(v), 'finite ' + id);
          e += l[i] * l[i] + r[i] * r[i];
          if (v > peak) peak = v;
        }
        ok(e > 1e-4 && peak > 0.02 && peak < 0.98, id + ' level ' + peak.toFixed(3));
        out[id] = +peak.toFixed(2);
      }
      return out;
    });
    assert.equal(Object.keys(sounds).length, 13);

    const craft = await p.evaluate(() => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      const count = {},
        bump = (k, v) => ((count[k] ??= {})[v] = (count[k][v] ?? 0) + 1),
        N = 900;
      for (let seed = 1; seed <= N; seed++) {
        const id = peakCraft.identity(seed * 7919 + 13),
          again = peakCraft.identity(seed * 7919 + 13);
        ok(id === again && JSON.stringify(id) === JSON.stringify(peakCraft.design(id.seed).pk), 'stable');
        for (const k of ['persona', 'low', 'hat', 'top', 'back', 'motif', 'sign', 'skin', 'kick', 'mode']) bump(k, id[k]);
        bump('build', id.form.build);
        bump('intro', id.form.intro);
        // Every declared instrument belongs to the strip that will play it.
        for (const [i, kind] of ['kick', 'clap', 'hat', 'bass', 'stab', 'lead', 'open', 'rim'].entries())
          ok(id.cast[i] === '-' || studioTones.options(kind).includes(id.cast[i]), 'cast ' + kind + ' ' + id.cast[i]);
        ok(SC[id.mode] && SPACES[id.space], 'mode and room');
        ok(id.low !== 'seul' || id.kick === 'ram', 'a long kick stands in for the bass');
        ok(id.signSound !== 'alarm' && id.skinSound !== 'clink', 'unpitched effects kept for manual use');
        ok(id.motifSound === '-' || id.motifSound !== id.signSound, 'two different attacks');
        ok(id.motif !== 'none' || id.sign !== 'none', 'one voice between the drums');
        // Something sits between 1.2 and 4.5 kHz: a clap, a snare or an upper percussion.
        const upper = v => TIMBRES[v]?.[1] >= 1200 && TIMBRES[v]?.[1] <= 4500;
        ok((id.back !== 'none' && upper(id.backSound)) || (id.skin !== 'none' && upper(id.skinSound)), 'upper mid ' + id.seed);
        const d = peakCraft.design(id.seed);
        ok(d.portrait.space === id.space && [2, 4, 5, 7].includes(d.portrait.focus) && d.portrait.figure < 4, 'portrait');
        ok(typeof peakCraft.describe(id.seed) === 'string' && peakCraft.describe(id.seed).split(' · ').length === 6, 'description');
      }
      const share = (k, v) => (count[k][v] ?? 0) / N;
      ok(Object.keys(count.persona).length === 8 && Object.values(count.persona).every(n => n > N / 25), 'eight sensibilities');
      // The three low ends of the records, in their order of magnitude, and the two rare ones.
      ok(share('low', 'levee') > 0.24 && share('low', 'levee') < 0.46, 'swell ' + share('low', 'levee'));
      ok(share('low', 'contre') > 0.2 && share('low', 'contre') < 0.42, 'offbeat ' + share('low', 'contre'));
      ok(share('low', 'roule') > 0.16 && share('low', 'roule') < 0.38, 'rolling ' + share('low', 'roule'));
      ok(share('low', 'seul') < 0.08 && share('low', 'court') < 0.1, 'rare low ends');
      ok(share('hat', 'doubles') > 0.3 && share('hat', 'doubles') < 0.6 && share('hat', 'temps') > 0.1, 'hat figures');
      ok(share('intro', 'kick') > 0.4 && share('intro', 'kick') < 0.6, 'intro');
      ok(Object.keys(count.sign).length === 9 && Object.keys(count.build).length === 4, 'signatures and builds');
      return count;
    });
    assert.equal(Object.keys(craft.low).length, 5);

    const writing = await p.evaluate(() => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      const stat = { titles: 0, phrases: 0, breaks: 0, cuts: 0, rolls: 0, risers: 0, first: 0, bare: 0 },
        window = new Set(),
        steps = (v, P, b) => cyc(v, P, b).map(e => Math.floor(e.b * 16 + 1e-6));
      for (const length of [64, 128, 256])
        for (let k = 0; k < 9; k++) {
          const run = liveLab.create('peakTek', length, 500 + k * 7919 + length, ['story', 'deep', 'peak'][k % 3]);
          let last = null;
          for (const e of run.entries) {
            const r = e.recipe,
              id = peakCraft.identity(r.seed),
              per = length / 64,
              root = pc(r.root);
            stat.titles++;
            window.add(r.root);
            // The low note stays between F and A sharp, a tone at most from the title before.
            ok(root >= 5 && root <= 10, 'low note ' + r.root);
            ok(last === null || Math.abs(root - last) <= 2, 'step ' + last + ' → ' + root);
            last = root;
            ok(r.mode === id.mode, 'mode of the intention');
            const names = [];
            for (let p = 0; p < length / 8; p++) {
              const data = writeSetPhrase(e, e.start + p * 8),
                P = data.P,
                part = Math.floor(p / per),
                pass = p % per,
                L = peakCraft.lay(id, part, pass, per);
              stat.phrases++;
              ok(P.v.length === 8 && Object.keys(data.mix).length === 8, 'eight strips');
              ok(data.code === writeSetPhrase(e, e.start + p * 8).code, 'same seed, same score');
              ok(data.code.includes('\nspace ' + id.space) && data.code.includes('\nheat ') && data.code.includes('\ndrift '), 'room');
              names.push(P.v.map(v => v.name).join(' '));
              ok(names[0] === names.at(-1), 'strips keep their names through the title');
              const [kick, back, hat, bass, , , top] = P.v;
              for (let b = 0; b < 8; b++) {
                const row = L.rows[b],
                  kicks = steps(kick, P, b),
                  low = steps(bass, P, b);
                const [call, answer] = P.v.slice(4, 6).map(v => cyc(v, P, b));
                ok(!call.length || !answer.length, 'competing lead and chord ' + r.seed);
                const root = r.chords[b >> 1], chord = [root, root + 2, root + 4].map(d => scalePitch(P.scale, d) % 12);
                for (const [i, line] of [call, answer].entries()) for (const note of line) {
                  const key = midi(note.v, P, P.v[4 + i], 0), interval = (key - P.root) % 12;
                  ok(key >= 43 && key <= 76 && chord.includes(interval), 'register or chord ' + r.seed + '/' + b + ' ' + key);
                  if (!id.follow) ok(![1, 6, 11].includes(interval), 'unresolved clash over pedal ' + r.seed);
                }
                // No bass without its kick, no kick in a break unless the build brings it back.
                if (!row.kick && !(id.form.build === 'kicks' && L.build >= 0 && part === 4)) ok(kicks.filter(t => t < 12).length === 0, 'kick in a silence ' + r.seed + ' p' + p + ' b' + b);
                if (row.kick) ok([0, 4, 8, 12].every(t => kicks.includes(t)), 'four on the floor');
                if (!row.bass) ok(!low.length, 'bass in a break');
                if (row.bass && id.low !== 'seul') {
                  ok(low.length >= 3 && !low.includes(0) && !low.includes(4) && !low.includes(8) && !low.includes(12), 'bass leaves the beat to the kick');
                  // The second bar of four carries the mark of the title: one step dropped, doubled or added.
                  const plain = b % 4 !== 1;
                  if (id.low === 'levee' && plain) ok(low.includes(3) && low.includes(7), 'swell into the kick');
                  if ((id.low === 'contre' || id.low === 'court') && plain) ok(low.includes(2) && low.includes(6), 'offbeat');
                  if (id.low === 'roule') ok(low.filter(t => t % 4).length >= 9, 'rolling');
                }
              }
              if (part === 4) {
                stat.breaks++;
                ok(['halo', 'smoke'].includes(P.v[4].sound) && P.v[4].sound !== P.v[5].sound, 'break response timbre');
                for (let b = 0; b < 8; b++) {
                  const sounding = v => Array.from({ length: b + 1 }, (_, k) => cyc(v, P, k).some(e => k + e.b + e.d > b + 0.01)).some(Boolean);
                  ok(sounding(P.v[4]) || sounding(P.v[5]), 'empty bar in main break ' + r.seed);
                  ok(!sounding(P.v[4]) || !sounding(P.v[5]), 'chord held under the signal ' + r.seed);
                }
                ok(L.rows.every(row => !row.bass && !row.kick), 'main break');
                if (L.build >= 0) {
                  // The last bar before the return is never empty.
                  const busy = P.v.reduce((n, v) => n + cyc(v, P, 7).length, 0);
                  ok(busy >= 8, 'last bar of the build ' + busy);
                  if (id.form.build === 'roule') {
                    ok(back.sound === 'crack' && cyc(back, P, 7).length >= 30 && cyc(back, P, L.build).length <= 8, 'roll doubles');
                    stat.rolls++;
                  }
                  if (id.form.build !== 'mince') {
                    ok(top.sound === 'whoosh' && cyc(top, P, 7).length === 1, 'rise of noise');
                    stat.risers++;
                  }
                }
              }
              if (L.cut) {
                stat.cuts++;
                ok(!steps(kick, P, 7).some(t => t < 12) && !steps(bass, P, 7).length && cyc(hat, P, 7).length > 0, 'kick drop');
              }
              if (part === 1 && L.pause.length) stat.first++;
              if (part === 5 && pass === 0 && id.form.bare && per > 1) {
                stat.bare++;
                ok(!cyc(top, P, 0).length, 'bare return');
              }
              if (part === 0 || part === 7) ok(!cyc(P.v[5], P, 0).length && !cyc(P.v[5], P, 5).length, 'signature stays out of the mix zones');
            }
          }
        }
      ok(window.size >= 4, 'several low notes');
      ok(stat.breaks && stat.cuts > 8 && stat.rolls > 3 && stat.risers > 10 && stat.first > 8 && stat.bare > 1, JSON.stringify(stat));
      // A written set keeps the same window.
      for (const seed of [3, 41, 977]) for (const t of studies.peakTek.plan(8, seed, 'wave')) ok(pc(t.root) >= 5 && pc(t.root) <= 10 && t.mode === peakCraft.identity(t.seed).mode, 'plan');
      return stat;
    });
    assert.ok(writing.titles >= 100 && writing.phrases > 1500);

    const set = await p.evaluate(async () => {
      const ok = (v, msg) => {
        if (!v) throw Error(msg);
      };
      let pairs = 0,
        same = 0,
        twins = 0,
        heard = 0;
      for (let k = 0; k < 10; k++) {
        const run = liveLab.create('peakTek', 128, 90000 + k * 104729, ['story', 'deep', 'peak'][k % 3]),
          ids = run.entries.map(e => peakCraft.identity(e.recipe.seed));
        for (let i = 1; i < ids.length; i++) {
          pairs++;
          // The memory of the set keeps two neighbours from sharing sensibility, low end and signature.
          if (ids[i].persona === ids[i - 1].persona) twins++;
          if (ids[i].low === ids[i - 1].low && ids[i].sign === ids[i - 1].sign) same++;
        }
        if (k < 2) {
          await Promise.all(run.entries.map(e => e.check));
          for (const e of run.entries) {
            const h = await hearTitle(e.recipe),
              data = writeSetPhrase(e, e.start + 48);
            ok(h.print && h.stems[0] > 0 && Number.isFinite(e.level) && Math.abs(e.level) <= 3.5 && e.tilt.length === 8, 'heard');
            // The soundcheck reaches the mix: level and strip corrections are in the faders.
            const stage = orchestration.design(e.recipe.style, e.recipe.seed).portrait;
            for (const [i, v] of data.P.v.entries()) {
              const m = { db: 0, echo: 0, space: 0 };
              stageCraft.mix(stage, m, i, 3, 0);
              ok(Math.abs(data.mix[v.name].db - (e.level + e.tilt[i] + m.db)) < 1e-6, 'soundcheck in the mix, strip ' + i);
            }
            heard++;
          }
        }
      }
      ok(same <= pairs / 6 && twins <= 1, 'neighbours too close: ' + same + ' and ' + twins + ' of ' + pairs);
      return { pairs, same, twins, heard };
    });
    assert.ok(set.heard >= 8);
    assert.deepEqual(errors, []);
    console.log('peaktime OK', JSON.stringify({ sounds, writing, set, low: craft.low, hat: craft.hat }));
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
