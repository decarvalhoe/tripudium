'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { createInterface } = require('node:readline');
async function within(p, ms = 16000) {
  let timer;
  try {
    return await Promise.race([
      p,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error('Le client ne répond pas.')), ms);
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  const child = spawn(process.execPath, [path.resolve(__dirname, '../outils/tripu.cjs'), 'live'], {
    stdio: 'pipe',
    windowsHide: true
  });
  const closed = once(child, 'exit');
  try {
    const token = await within(
      new Promise(resolve => {
        let buf = '';
        child.stderr.on('data', s => {
          buf += s;
          const m = buf.match(/\b\d{4,5}\.[a-f0-9]{48}\b/);
          if (m) resolve(m[0]);
        });
      })
    );
    const [port, secret] = token.split('.');
    const origin = 'http://127.0.0.1:' + port;
    const ping = async (src, key) =>
      fetch(origin + '/pair', {
        method: 'POST',
        headers: { origin: src, 'Content-Type': 'application/json', 'X-Tripudium': key },
        body: JSON.stringify({ version: 1 })
      });
    assert.equal((await ping('https://elsewhere.invalid', secret)).status, 403);
    assert.equal((await ping('https://decarvalhoe.github.io', 'invalid')).status, 403);
    const p = await browser.newPage(),
      errors = [];
    p.setDefaultTimeout(12500);
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, r => (new URL(r.request().url()).origin === origin ? r.continue() : r.abort()));
    await p.goto(
      pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?live=acidTek&set=128.peak.141425'
    );
    await p.click('#auto');
    await p.waitForFunction(() => playing && !!live.origin);
    await p.click('#lcAgent');
    await p.click('#writeDesk>summary');
    await p.click('#writeCli>summary');
    await p.fill('#writeCliCode', token);
    await p.click('#writeCliPair button');
    await p.waitForFunction(() => document.querySelector('#writeCliMsg').textContent.includes('connecté ·'));
    assert.equal(await p.inputValue('#writeCliCode'), '');
    assert.equal((await ping('null', secret)).status, 403);
    const output = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
    async function cmd(r) {
      child.stdin.write((typeof r === 'string' ? r : JSON.stringify(r)) + '\n');
      const result = await within(output.next());
      assert.equal(result.done, false);
      return JSON.parse(result.value);
    }
    assert.equal((await cmd('!!')).error.reason, 'json');
    assert.equal((await cmd({ op: 'proposal.accept', id: 'x' })).error.reason, 'op');
    assert.equal((await cmd({ op: 'language.schema' })).limits.voices, 24);
    const read = () => cmd({ op: 'score.read', deck: 'A' });
    const send = ({ deck, title, revision, session }, id) =>
      cmd({
        op: 'score.patch',
        deck,
        title,
        revision,
        session,
        id,
        edits: [{ key: 'hat', text: 'hat "~ x" gain .21' }]
      });
    const a = await read();
    assert.equal(a.access, 'observe');
    assert.equal((await send(a, 'deny')).error.reason, 'forbidden');
    await p.selectOption('#writeMode0', 'suggest');
    const before = await read(),
      proposal = await send(before, 'external');
    assert.equal(proposal.status, 'waiting');
    assert.equal(proposal.author, 'cli');
    assert.equal((await read()).code, before.code);
    await p.click('#writeAccept0');
    await p.waitForFunction(
      () => TripudiumLive.request({ op: 'proposal.status', id: 'external' }).status === 'applied'
    );
    const again = await send(before, 'external');
    assert.equal(again.status, 'applied');
    const after = await read();
    assert.ok(after.code.includes('hat "~ x" gain .21'));
    const req = {
      op: 'score.replace',
      id: 'to-close',
      code: before.code,
      deck: 'A',
      session: after.session,
      title: after.title,
      revision: after.revision
    };
    assert.equal((await cmd(req)).status, 'waiting');
    await p.click('#duetDesk > summary');
    await p.selectOption('#duetMode0', 'direct');
    const panel=await cmd({op:'knobs.read',deck:'A'});
    const {session,title,revision,deck,token:snapshot}=panel;
    const knob=key=>panel.knobs.findIndex(([v,k])=>v==='acid'&&k===key)+1;
    const paths=[[knob('cut'),5,12,-5],[knob('reso'),-5,2,4]];
    const timings=[];
    for(let j=0;j<20;j++){
      const start=performance.now();
      const move=await cmd({op:'knobs.play',session,title,revision,deck,token:snapshot,paths,bars:4});
      assert.equal(move.status,'applied',JSON.stringify(move));
      timings.push(performance.now()-start);
    }
    timings.sort((a,b)=>a-b);
    console.log('CLI · 20 lots de 2 courbes · médiane et p95 aller-retour en ms',timings[9].toFixed(2),timings[18].toFixed(2));
    assert.equal((await cmd({op:'knobs.read',deck:'A'})).moving.length,2);
    await p.click('#writeCliOff');
    assert.equal(await p.evaluate(()=>TripudiumLive.request({op:'knobs.read',deck:'A'}).moving.length),0);
    assert.equal((await within(closed, 5000))[0], 0);
    assert.deepEqual(
      await p.evaluate(() => [
        playing,
        isDirecting(),
        TripudiumLive.request({ op: 'proposal.status', id: 'to-close' }).status
      ]),
      [true, true, 'revoked']
    );
    assert.deepEqual(errors, []);
    console.log(
      'OK · CLI lié en local, refus de réemploi, lecture A, écriture confirmée, doublon et déconnexion sans couper le set'
    );
  } finally {
    if (child.exitCode === null) child.kill();
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
