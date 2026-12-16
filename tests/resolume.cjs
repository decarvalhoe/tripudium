const { start, overlay } = require('../src/regie.cjs'),
  dgram = require('node:dgram'),
  assert = require('node:assert/strict');
(async () => {
  const input = dgram.createSocket('udp4');
  await new Promise(ok => input.bind(0, '127.0.0.1', ok));
  let sender;
  try {
    const seen = [];
    input.on('message', b => {
      assert.equal(b.subarray(0, b.indexOf(0)).toString(), '/composition/layers/3/video/opacity');
      assert.equal(b.subarray(-8, -6).toString(), ',f');
      seen.push(b.readFloatBE(b.length - 4));
    });
    const first = [0, 1, 129, 1.5].map(n => {
      try {
        overlay(n);
        return true;
      } catch {
        return false;
      }
    });
    assert.deepEqual(first, [false, true, false, false]);
    sender = await start(process.argv[2] || 'index.html', input.address().port, 3);
    assert.ok((await (await fetch(sender.url)).text()).includes('data-layer="3"'));
    const view = { T: 0, speed: 1, light: 1, detail: 1, fadeT: 1, mode: 1, prevMode: 0 };
    for (const k of ['amp', 'colA', 'colB', 'oldA', 'oldB']) view[k] = [0, 0, 0];
    const signal = {
      bpm: 124,
      bar: 32,
      phase: 0,
      phrase: 0,
      deck: 0,
      cross: 0,
      blend: 0,
      style: 1,
      role: 1,
      motif: 1,
      drive: 0.6,
      auto: 1,
      black: 0,
      running: 1,
      mode: 1,
      palette: 0
    };
    const post = async opts => {
      const r = await fetch(new URL('frame', sender.url), {
        method: 'POST',
        headers: { origin: new URL(sender.url).origin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ signal: { ...signal, ...opts }, view })
      });
      assert.equal(r.status, 204);
      await new Promise(ok => setTimeout(ok, 75));
    };
    // Les images qui lisent la partition : numéros 9 à 12, huit voix de huit nombres. Une page plus ancienne n'envoie pas les voix.
    const frame = async (mode, lanes) =>
      (
        await fetch(new URL('frame', sender.url), {
          method: 'POST',
          headers: { origin: new URL(sender.url).origin, 'Content-Type': 'application/json' },
          body: JSON.stringify({ signal: { ...signal, mode, auto: 0, black: 1 }, view: { ...view, mode, ...(lanes && { lanes }) } })
        })
      ).status;
    assert.deepEqual(
      [await frame(12, Array(64).fill(1.5)), await frame(14, Array(64).fill(0)), await frame(9, [1, 2]), await frame(10, Array(64).fill(null))],
      [204, 400, 400, 400]
    );
    await new Promise(ok => setTimeout(ok, 120));
    seen.length = 0;
    await post({});
    await post({});
    assert.ok(seen[0] > 0 && seen[1] > seen[0] && seen[1] < 0.62);
    await post({ auto: 0 });
    assert.equal(seen.length, 2);
    await post({ black: 1, auto: 0 });
    assert.equal(seen[2], 0);
    await post({ role: 2 });
    assert.ok(seen[3] > 0 && seen[3] < 0.23);
    await new Promise(ok => setTimeout(ok, 1100));
    assert.equal(seen.at(-1), 0);
    console.log(
      'OK · OSC local · couche 3, rampe, débrayage, noir, perte de liaison.',
      seen.map(n => n.toFixed(3)).join(' ')
    );
  } finally {
    sender?.close();
    input.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
