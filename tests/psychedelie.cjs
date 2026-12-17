// node tests/psychedelie.cjs [page.html] — ce que huit reels psytrance ont apporté : l'arc compté en octaves, la ligne
// qui se tord sans changer de notes, la mesure en ternaire, les deux places de la basse au galop, la 303 qui
// respire, le shaker en douze, le solo de djembé au retour, et l'image Fractale. Sans réseau, sortie muette.
'use strict';
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function engine() {
  await studioTones.ready;
  const check = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const count = {};
  const tally = k => (count[k] = (count[k] ?? 0) + 1);
  const at = (v, P, b) => cyc(v, P, b).map(e => +(e.b * 16).toFixed(2));

  // --- un arc en octaves : le milieu du trajet est la moyenne géométrique
  const arc = compile('lead "0" cut 400..6400/4:arc').v[0].p.cut;
  check([0, 1, 2, 3, 4].map(p => Math.round(arc(p))).join() === '400,1600,6400,1600,400', 'arc');
  for (const bad of ['lead "0" pan -1..1/4:arc', 'lead "0" cut 0..900/4:arc']) {
    let no = false;
    try {
      compile(bad);
    } catch {
      no = true;
    }
    check(no, 'arc accepté à tort · ' + bad);
  }

  const styleSeeds = [10431, 33619, 187605];
  const titles = style => styleSeeds.flatMap(seed => liveLab.create(style, 128, seed, 'story').entries.map(e => e.recipe));

  // --- la torsion garde les notes et les attaques, seul le filtre voyage
  for (const style of ['goaTrance', 'fullOn', 'progPsy', 'offbeatPsy', 'twilightPsy', 'psyTek', 'acidTek', 'neoRave'])
    for (const r of titles(style).slice(0, 8)) {
      const c = labCraft.read(scoreCode({ ...r, lab: false }, 3, 0, 0), r, 3, 0),
        write = labCraft.play.twist(c, { n: 1, strip: null });
      if (!write) continue;
      const before = c.text();
      write(1);
      const text = c.text(),
        k = text.split('\n').findIndex((l, i) => l !== before.split('\n')[i]),
        P = compile(text),
        v = P.v.find(v => v.line === k),
        old = c.strips.find(x => x.v.line === k);
      for (let b = 48; b < 56; b++) check(JSON.stringify(cyc(v, P, b).map(e => [e.b, e.v])) === JSON.stringify(cyc(old.v, c.P, b).map(e => [e.b, e.v])), 'La torsion change une note · ' + style);
      const key = old.has('squelch') ? 'color' : 'cut',
        path = Array.from({ length: 17 }, (_, i) => v.p[key](48 + i / 4));
      check(Math.abs(path[0] - path[16]) < 1e-6 && Math.max(...path) > (key === 'cut' ? 2.5 : 1.4) * Math.min(...path), 'Arc absent · ' + style + ' ' + key);
      const energy = (V, Q) => Array.from({ length: 8 }, (_, b) => cyc(V, Q, 48 + b).map(e => V.p.gain(48 + b + e.b) ** 2)).flat();
      const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
      check(Math.abs(10 * Math.log10(mean(energy(v, P)) / mean(energy(old.v, c.P)))) < 1, 'Les accents changent le niveau · ' + style);
      tally('torsion');
    }
  check(count.torsion > 45, 'Torsion rare · ' + count.torsion);
  // Aucune ligne vedette de psytrance ne garde un timbre fixe d'un bout à l'autre.
  for (const [style, s] of Object.entries(studies)) if (s.family === 'psy' && s.line?.name === 'fm') check(/ color [\d.]+\.\.[\d.]+\//.test(' ' + s.line.fx), 'Timbre fixe · ' + style);

  // --- la basse : deux places après le kick, jamais dessus ; un kick plus court quand elle le suit de près
  for (const style of ['goaTrance', 'rawTrance']) {
    const seats = new Set(),
      drawn = [];
    for (const r of titles(style)) {
      const P = compile(scoreCode({ ...r, lab: false }, 6, 0, 0)),
        bass = P.v.find(v => v.kind === 'bass'),
        s = at(bass, P, 96).map(t => t % 4);
      check(!s.includes(0), 'Basse sur le kick · ' + style);
      seats.add(s.filter(t => t === 1).length > 1 ? 'devant' : 'derrière');
      const line = P.v.find(v => v.kind === 'acid');
      drawn.push(at(line, P, 98).join());
    }
    check(seats.size === 2, 'Une seule place de basse · ' + style);
    if (style === 'goaTrance') {
      const holes = drawn.filter(d => d.split(',').length < 13).length;
      check(holes > drawn.length * 0.45 && new Set(drawn).size > drawn.length * 0.45, 'La 303 ne respire pas · ' + holes + '/' + drawn.length + ', ' + new Set(drawn).size + ' dessins');
    }
  }

  // --- une mesure en ternaire : tout le groupe y va, puis tout revient sur la grille
  for (const style of Object.keys(studies))
    for (const r of titles(style))
      for (let i = 0; i < 16; i++) {
        const code = phraseCode(r, i);
        if (!/\[\[~ (-?\d+) \1\]\*4\]/.test(code)) continue;
        const P = compile(code),
          b = i * 8 + labCraft.tiltBar,
          bass = P.v.find(v => v.kind === 'bass');
        check(at(bass, P, b).join() === '1.33,2.67,5.33,6.67,9.33,10.67,13.33,14.67', 'Cellule ternaire · ' + style);
        check(bass.p.gain(b + 1.34 / 16) < 0.6 * bass.p.gain(b + 2.68 / 16), 'Le premier tiers doit rester un fantôme · ' + style);
        check(at(P.v.find(v => v.kind === 'kick'), P, b).join() === '0,4,8,12', 'Le kick ne bouge pas · ' + style);
        for (const v of P.v) for (const t of at(v, P, b)) if (!v.mute && !v.steps.length && !['clap', 'snare', 'rim'].includes(v.kind)) check(Math.abs(t * 3 / 4 - Math.round(t * 3 / 4)) < 0.1 || t % 2 === 0, 'Double croche contre triolet · ' + style + ' ' + v.name + ' ' + t);
        check(at(bass, P, b + 1).every(t => Math.abs(t - Math.round(t)) < 0.25), 'La grille ne revient pas · ' + style);
        tally('bascule');
        // Le charleston penche avec la basse, il ne se tait pas.
        const hat = P.v.find(v => v.kind === 'hat');
        if (hat && at(hat, P, b - 1).length) tally(at(hat, P, b).length === 12 ? 'charley' : 'charley muet');
      }
  check(count.bascule > 30, 'Bascule rare · ' + count.bascule);
  check(count.charley > 6 * (count['charley muet'] ?? 0), 'Le charleston se tait · ' + JSON.stringify(count));

  // --- les peaux du forest : douze contre quatre, et un solo au retour
  for (const style of ['forestPsy', 'darkPsy'])
    for (const r of titles(style)) {
      const M = compile(phraseCode(r, 6)),
        hat = M.v.find(v => v.kind === 'hat');
      // A laid-back shaker keeps its few milliseconds: the place is read to the nearest third of a beat.
      if (at(hat, M, 48).map(t => Math.round(t * 0.75)).join() === '0,1,2,3,4,5,6,7,8,9,10,11' && at(hat, M, 48).every(t => Math.abs(t * 0.75 - Math.round(t * 0.75)) < 0.15)) tally('douze');
      const P = compile(phraseCode(r, 10)),
        skin = P.v.find(v => v.sound === 'djembe' && ['conga', 'tom'].includes(v.kind));
      if (!skin) continue;
      const pitches = new Set(Array.from({ length: 16 }, (_, t) => skin.p.tune(81 + t / 16)));
      check(pitches.size > 2, 'Le solo n’a qu’une hauteur · ' + style);
      check(at(skin, P, 81).length > 10 && at(skin, P, 80).length < at(skin, P, 81).length, 'Appel puis réponse · ' + style);
      tally('djembe');
    }
  check(count.douze > 6 && count.djembe > 16, 'Peaux rares · ' + JSON.stringify(count));

  // --- l'image : un kick plus loin, la même figure ; le groupe au complet ouvre un miroir
  check(VIS.indexOf('fractale') === 14 && TITLES[14] === 'Fractale' && READS_SCORE.has('fractale'), 'Image Fractale absente');
  const w = 320, h = 180, cv = document.createElement('canvas'), draw = createRenderer(cv, ''), gl = cv.getContext('webgl2');
  const source = outputState, shot = (beats, full) => {
    const lanes = Array(64).fill(0);
    for (let i = 0; i < (full ? 8 : 4); i++) lanes[i * 8 + 3] = 1;
    for (let i = 0; i < 8; i++) lanes[i * 8 + 1] = (beats * 4) % 16;
    const was = scoreLanes.read;
    scoreLanes.read = () => lanes;
    const T = phase;
    phase = beats * Math.PI / 8;
    draw(performance.now(), w, h, plain, false, null, { mode: 'fractale', pal: 'ambre' });
    phase = T;
    scoreLanes.read = was;
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px;
  };
  const apart = (a, b) => a.reduce((s, v, i) => s + (i % 4 < 3 ? Math.abs(v - b[i]) : 0), 0) / (w * h * 3);
  for (const full of [false, true]) {
    const before = shot(20.9995, full), after = shot(21.0005, full), mid = shot(21.5, full), far = shot(25, full);
    check(apart(before, before.map(() => 0)) > 12, 'Image noire');
    // The fall is a loop without a seam: the step itself is bigger than the joint.
    check(apart(before, after) < 0.45 * apart(after, mid), 'Raccord visible · ' + apart(before, after).toFixed(2) + ' / ' + apart(after, mid).toFixed(2));
    check(apart(after, far) > 3, 'Image figée');
  }
  // Un pont vidéo d'hier ne connaît pas ce numéro : il reçoit le Prisme, pas une erreur.
  {
    const sent = modes => {
      const messages = [];
      link = { ready: true, lanes: true, ...(modes && { modes }), due: 0, fps: 30, route: '', width: 1280, height: 720, ws: { readyState: WebSocket.OPEN, bufferedAmount: 0, send: m => messages.push(m) } };
      setVisual('fractale', 'lime', false);
      sendLinkState(performance.now(), true);
      link = null;
      return JSON.parse(messages.at(-1)).mode;
    };
    check(sent() === 3 && sent(14) === 14, 'Pont vidéo · ' + sent() + ' ' + sent(14));
  }
  const flip = px => { const o = new Uint8Array(px.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.set(px.subarray(4 * (y * w + x), 4 * (y * w + x) + 4), 4 * ((h - 1 - y) * w + (w - 1 - x))); return o; };
  const open = shot(30.5, true), closed = shot(30.5, false);
  check(apart(open, flip(open)) < 0.5 * apart(closed, flip(closed)), 'Le miroir ne s’ouvre pas · ' + apart(open, flip(open)).toFixed(1) + ' / ' + apart(closed, flip(closed)).toFixed(1));
  return count;
}
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage(), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    await p.goto(pathToFileURL(path.resolve(process.argv[2] ?? path.join(__dirname, '..', 'index.html'))).href);
    const seen = await p.evaluate(engine);
    if (errors.length) throw Error(errors.join('\n'));
    console.log('Arc, torsion, galop, ternaire, peaux et Fractale OK ' + JSON.stringify(seen));
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
