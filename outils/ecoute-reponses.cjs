// node outils/ecoute-reponses.cjs DOSSIER [style:graine ...]
// Contrôle apparié. Seul le motif de la ligne sélectionnée change.
const fs = require('node:fs'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const { normalise } = require('./banc-bucuresti.cjs');
const fixtures = {
  peakTek: [918, 319, 603, 186407, 691370, 817235],
  hypnotic: [4242, 603, 319, 406791, 775519, 235819],
  roDub: [731, 918, 319, 594137, 747809, 167023],
  acidTek: [141425, 731, 603, 840713, 254083, 542609]
};
async function setup({ style, seed }) {
  await studioTones.ready;
  const roll = seeded(seed);
  Math.random = () => roll(16777216) / 16777216;
  const run = liveLab.create(style, 128, seed, 'story'),
    e = run.entries[0];
  await e.check;
  const preference = {
    peakTek: 'lead brass reed fm stab pluck',
    hypnotic: 'ping fm lead pluck acid tom',
    roDub: 'dub wood chank stab keys bass rim',
    acidTek: 'acid lead fm stab'
  }[style]
    .split(' ')
    .concat(['bass', 'hat', 'rim']);
  const choices = [];
  for (let age = 0; age <= 80; age += 8) {
    const data = planSetBar(run, age)[e.side];
    if (![24, 48, 80].includes(age)) continue;
    const { P, code, trace, mix } = data;
    if (!P.liveInfo || trace?.state === 'bypass' || (data.agentEntry && data.agentEntry !== e))
      throw Error('Titre absent ou repli ' + age);
    let entry;
    for (const k of preference) {
      for (const v of P.v.filter((x) => x.kind === k && !x.mute)) {
        if (![age, age + 1].some((c) => cyc(v, P, c).length)) continue;
        const [idea] = musicalReply.candidates(P, v, { style, age, seed: e.recipe.seed });
        if (!idea) continue;
        const old = SY.includes(v.kind)
          ? v.kind === 'bass'
            ? '~ 0 ~ ~ 0 ~ <0 -2> ~'
            : '~ 0 ~ <2 4> ~ ~ 2 <~ 0>'
          : '~ x ~ <x ~> ~ x ~ ~';
        const revisions = [old, idea.pattern].map((pattern) => {
          const rows = unfold(code);
          const line = rows.find((g) => flatLine(g).trim().split(/\s/)[0] === v.name);
          if (!line) throw Error('Ligne introuvable ' + v.name);
          return compile(
            rows.map((g) => (g === line ? g.raw.replace(/"[^"]*"/, () => '"' + pattern + '"') : g.raw)).join('\n')
          );
        });
        const heard = [P, ...revisions]
          .map((q) =>
            [age, age + 1]
              .map((c) =>
                cyc(
                  q.v.find((x) => x.name === v.name),
                  q,
                  c
                ).map((t) => [t.v, t.b, t.d])
              )
              .flat()
          )
          .map(JSON.stringify);
        if (heard[0] === heard[2] || heard[1] === heard[2]) continue;
        entry = {
          age,
          voice: v.name,
          instrument: v.sound || v.kind,
          mix,
          revisions,
          patterns: [old, idea.pattern],
          heard
        };
        break;
      }
      if (entry) break;
    }
    if (!entry) throw Error('Sans réponse audible ' + age);
    choices.push(entry);
  }
  window.studyRender = { e, choices };
  return {
    style,
    seed,
    title: titleOf(e.recipe),
    bpm: e.recipe.bpm,
    parts: choices.map(({ age, voice, instrument, patterns, heard }) => ({
      age,
      voice,
      instrument,
      patterns,
      heard
    }))
  };
}
async function render([index, version]) {
  const { e, choices } = window.studyRender,
    { age, mix, revisions } = choices[index];
  const P = revisions[version],
    rate = 44100,
    bar = 240 / P.bpm,
    t0 = 0.07,
    n = Math.round(2 * rate * bar);
  const roll = seeded(e.recipe.seed + age);
  Math.random = () => roll(16777216) / 16777216;
  const ctx = new OfflineAudioContext(2, Math.ceil(rate * (2 * bar + 0.35)), rate);
  const u = mk(ctx, e.recipe.seed);
  if (!(await prepareMaster(u, 'live'))) throw Error('Master indisponible');
  u.vol.gain.value = 0.84;
  syncEcho(u, P.bpm, 0);
  setGains(P, mix, t0, true, u);
  const events = [];
  for (let k = 0; k < 2; k++)
    for (const v of P.v)
      if (!v.mute) for (const event of cyc(v, P, age + k)) events.push({ v, event, pos: k + event.b });
  events.sort((a, b) => a.pos - b.pos);
  for (const { v, event, pos } of events) hit(u, P, v, event, t0 + pos * bar, bar, age + pos, bus(v, u));
  const buffer = await ctx.startRendering(),
    i = Math.round(rate * t0);
  download(
    new Blob(
      [0, 1].map((j) => buffer.getChannelData(j).slice(i, i + n)),
      { type: 'application/octet-stream' }
    ),
    'part.f32'
  );
  return { rate, n };
}
async function main() {
  const [dir, ...args] = process.argv.slice(2);
  if (!dir) throw Error('Indique un dossier de sortie');
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  const tasks = args.length ? args : Object.entries(fixtures).flatMap(([s, ns]) => ns.map((n) => s + ':' + n));
  async function run() {
    while (tasks.length) {
      const id = tasks.shift(),
        [style, raw] = id.split(':'),
        seed = Number(raw);
      if (!Object.hasOwn(fixtures, style) || !Number.isSafeInteger(seed) || seed <= 0) throw Error(id);
      const stem = path.join(dir, style + '-' + seed);
      const p = await browser.newPage();
      try {
        await p.route(/^https?:/, (r) => r.abort());
        await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=' + style);
        const info = await p.evaluate(setup, { style, seed });
        info.discovery = fixtures[style].indexOf(seed) >= 3;
        for (const [i, part] of info.parts.entries()) {
          part.levels = [];
          for (const v of [0, 1]) {
            const [download, level] = await Promise.all([
              p.waitForEvent('download', { timeout: 90000 }),
              p.evaluate(render, [i, v])
            ]);
            const wav = normalise(fs.readFileSync(await download.path()), level, -21);
            fs.writeFileSync(stem + '-' + i + '-' + v + '.wav', wav);
            part.levels.push(level);
            await download.delete();
          }
        }
        fs.writeFileSync(stem + '.json', JSON.stringify(info, null, 2) + '\n');
        console.log(id, info.title, info.parts.map((x) => x.voice).join(','));
      } catch (e) {
        console.error(id, e.message.slice(0, 240));
        process.exitCode = 1;
      } finally {
        await p.close();
      }
    }
  }
  try {
    await Promise.all([run(), run()]);
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
