// Opt-in only. node tests/ollama-live.cjs <installed-model> (Chrome + local Ollama).
'use strict';
const assert = require('node:assert/strict');
const model = process.argv[2];
if (!model || model.startsWith('-')) {
  console.log('Essai local facultatif · indique un modèle Ollama déjà installé.');
  process.exit(0);
}
const { chromium } = require('playwright-core');
const { createServer } = require('../src/ollama.cjs');
const path = require('node:path');
const http = require('node:http');
const { once } = require('node:events');

async function main() {
  const server = createServer();
  const browser = await chromium.launch({channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader']});
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const p = await browser.newPage({ viewport: {width: 1440, height: 960} });
    const url = 'http://127.0.0.1:17849/?live=ldnSoul&set=128.story.64117';
    const events = [], errors = [];
    // Mirror actual client disconnects through the test's loopback proxy.
    const connections = new WeakMap();
    p.on('requestfailed', q => connections.get(q)?.destroy());
    p.on('pageerror', e => errors.push(e.message.slice(0, 120)));
    await p.route('**/*', async route => {
      const q = route.request(), u = new URL(q.url());
      if (q.resourceType() === 'document' && q.url() === url)
        return route.fulfill({path: path.resolve(__dirname, '../index.html'), contentType:'text/html; charset=utf-8'});
      if (u.origin !== 'http://127.0.0.1:17854' || !['/local-models','/linked','/direct'].includes(u.pathname))
        return route.abort();
      const options = {
        host: '127.0.0.1', port: server.address().port, method: q.method(), path: u.pathname,
        headers: {...await q.allHeaders(), host: u.host}
      };
      const turn = u.pathname === '/direct' && q.method() === 'POST' ? q.postDataJSON() : null;
      const start = Date.now();
      await new Promise(resolve => {
        const proxy = http.request(options, res => {
          const chunks = [];
          res.on('data', chunk => chunks.push(chunk));
          res.on('end', () => {
            const body = Buffer.concat(chunks);
            if (turn) events.push({
              targeted: !!turn.duet?.signs, intermediate: !!turn.accent, recall: turn.duet?.last?.length,
              status: res.statusCode, ms: Date.now() - start
            });
            route.fulfill({status: res.statusCode, headers: res.headers, body}).catch(() => {}).finally(resolve);
          });
        });
        connections.set(q, proxy);
        proxy.on('error', () => route.abort().catch(() => {}).finally(resolve));
        proxy.end(q.postDataBuffer() || undefined);
      });
    });
    await p.goto(url);
    await p.click('#auto');
    await p.waitForFunction(() => playing && isDirecting() && !!live.origin && curBar >= 0);
    await p.click('#lcAgent');
    await p.click('#duetDesk > summary');
    await p.selectOption('#duetMode0','direct');
    await p.check('#mixGrant0');
    assert.equal(await p.isChecked('#duetLoop0'), false);
    await p.selectOption('#fxGrant','A');
    await p.click('#pilotLocal');
    await p.click('#localList');
    await p.waitForFunction(() => !$('localModel').disabled);
    assert.ok(await p.locator('#localModel option').evaluateAll((opts, id) => opts.some(o => o.value === id), model),
      'Modèle local absent du relais');
    await p.selectOption('#localModel', model);
    await p.click('#localStart');
    await p.keyboard.press('Escape');
    await p.fill('#aiHint', '@hat.busecho+ @deck.mid- @master.feedback+ Appel puis réponse tardive du délai.');
    await p.selectOption('#aiScope','stay');
    await p.click('#aiSend');
    await p.waitForFunction(() => {
      const hits = TripudiumLive.inspect('A').history.filter(h => h.source === 'ollama' && h.status === 'applied');
      return hits.length >= 3 || curBar >= 40;
    }, null, {timeout: 95000});
    const hits = await p.evaluate(() => TripudiumLive.inspect('A').history.filter(
      h => h.source === 'ollama' && h.status === 'applied'));
    console.log('Réponses du relais', events);
    assert.deepEqual(errors, []);
    assert.ok(events.some(t => t.intermediate && t.targeted && t.status === 200 && t.recall === 3));
    assert.ok(hits.length >= 3, 'Moins de trois phrases jouées. Vérifier la latence et le modèle.');
    for (const h of hits.slice(0,3)) {
      assert.equal(h.model, model);
      assert.deepEqual(h.paths.map(([n,k]) => n+'.'+k), ['hat.busecho','deck.mid','master.feedback']);
      for (const [i,row] of h.paths.entries()) {
        const points = row.slice(2);
        assert.ok(points.some(Boolean) && points.every(n => i === 1 ? n <= 0 : n >= 0));
      }
      console.log('Mesure', h.bar, '· courbes programmées', h.paths);
    }
    assert.deepEqual(hits.slice(0,3).map(h => h.bar - hits[0].bar), [0,8,16]);
    await p.evaluate(() => stop(true));
  } finally {
    await browser.close();
    server.close();
    server.closeAllConnections();
  }
}
main().catch(e => { console.error(e.stack.slice(0, 450)); process.exitCode = 1; });
