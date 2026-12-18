// node tests/djing.cjs [URL] · isolated Chrome, self-contained audio fixtures.
'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--mute-audio', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 820 } });
    const errors = [],
      external = [];
    p.on('pageerror', e => {
      errors.push(e.message);
      console.error(e.message, e.stack?.split('\n')[1]);
    });
    p.setDefaultTimeout(10000);
    await p.goto(process.argv[2] || pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    const studioURL = p.url();
    let reloading = false;
    p.on('request', r => {
      if (reloading && r.isNavigationRequest() && r.method() === 'GET' && r.url() === studioURL) return;
      if (/^https?:/.test(r.url()) && !r.url().endsWith('/favicon.ico')) external.push(r.method());
    });
    const click = id => p.click('#' + id),
      select = (id, value) => p.selectOption('#' + id, value),
      wait = fn => p.waitForFunction(fn);
    await p.evaluate(async () => {
      const audio = new Map(),
        files = [];
      for (let i = 0; i < 7; i++) {
        const rate = 8000,
          bytes = rate * 360 * 2;
        const content = new ArrayBuffer(44 + bytes),
          v = new DataView(content),
          samples = new Int16Array(content, 44);
        for (const [pos, str] of [
          [0, 'RIFF'],
          [8, 'WAVEfmt '],
          [36, 'data']
        ])
          [...str].forEach((c, j) => v.setUint8(pos + j, c.charCodeAt(0)));
        for (const [pos, n] of [
          [4, bytes + 36],
          [16, 16],
          [24, rate],
          [28, rate * 2],
          [40, bytes]
        ])
          v.setUint32(pos, n, true);
        for (const [pos, n] of [
          [20, 1],
          [22, 1],
          [32, 2],
          [34, 16]
        ])
          v.setUint16(pos, n, true);
        for (let n = 0; n < rate; n++)
          samples[n] = Math.round(4400 * Math.sin((2 * Math.PI * (110 + i * 11) * n) / rate));
        for (let j = rate; j < samples.length; j *= 2) samples.copyWithin(j, 0, Math.min(samples.length - j, j));
        const file = new Blob([content], { type: 'audio/wav' });
        const chunks = [0, Math.floor(file.size / 2), file.size - 8192].map(k => file.slice(k, k + 8192));
        const buf = await crypto.subtle.digest(
          'SHA-256',
          await new Blob([String(file.size), ...chunks]).arrayBuffer()
        );
        const id = Array.from(new Uint8Array(buf).slice(0, 16), v => v.toString(16).padStart(2, '0')).join('');
        audio.set(id, file);
        const profile = {
          id,
          duration: 360,
          first: 0,
          end: 360,
          bpm: 120,
          confidence: 0.9,
          stability: 0.15,
          loud: -13,
          peak: 0.67,
          low: 0.68,
          drive: 0.54 + i * 0.022,
          key: i === 2 ? 1 : 0,
          minor: 0,
          tonal: 0.76,
          grid: 0.9,
          brightness: 0.35,
          pulse: 0.86,
          wave: Array(160).fill(78),
          contour: Array(48).fill(80),
          strip: Array(640).fill(80),
          groove: Array.from({ length: 23 }, () => [76, 72, 67, 25, 86, 0])
        };
        files.push({ path: 'TestDJ - Signal' + i + '.wav', id, profile, size: file.size, mtime: 1 });
      }
      await crates.library({ files, label: 'TestDJ' }, async (id, head) =>
        head ? audio.get(id).slice(0, 1024) : audio.get(id)
      );
      for (const r of crates.selection('all')) {
        r.genre = r.title === 'Signal6' ? 'UK garage' : 'Deep House';
        r.keyText =
          r.title === 'Signal1' ? '8A' : ['Signal2', 'Signal3', 'Signal4'].includes(r.title) ? 'C#' : '8B';
      }
      await hybrid.open();
    });
    await click('djBrowse');
    for (const width of [1366, 940, 820, 390, 320]) {
      await p.setViewportSize({ width, height: 820 });
      assert(
        await p.evaluate(() =>
          ['djDlg', 'djRows', 'hyDlg', 'hyList'].every(id => $(id).scrollWidth <= $(id).clientWidth + 1)
        ),
        'width ' + width
      );
    }
    await p.setViewportSize({ width: 1366, height: 820 });
    const find = async n => {
      await p.fill('#djFind', 'Signal' + n);
      assert.equal(await p.locator('.djLine').count(), 1);
    };
    await find(0);
    await select('djGenre', 'deep');
    await select('djKey', '0');
    await click('djSetOut');
    await p.click('#djWave', { position: { x: 320, y: 22 } });
    assert(await p.evaluate(() => +$('djOut').value > 0));
    await p.fill('#djOut', '350');
    await p.fill('#djIn', '16');
    await p.fill('#djGridOffset', '10');
    await click('djSave');
    assert.match(await p.textContent('#djResponse'), /enregistr/);
    for (const i of [0, 1, 2]) {
      await find(i);
      await click('djPin');
    }
    await find(4);
    await click('djExclude');
    await p.fill('#djFind', '');
    await select('djShow', 'queue');
    assert.equal(await p.locator('.djLine').count(), 3);
    await p.locator('.djLine').nth(1).getByText('↑').click();
    assert.match(await p.locator('.djLine').first().textContent(), /Signal1/);
    await p.locator('.djLine').nth(1).getByText('↑').click();
    await p.click('#djDlg [data-close]');
    await select('hyFamily', 'garage');
    await click('hyPrepare');
    await wait(() => $('hyNote').hasAttribute('data-error'));
    assert.match(await p.textContent('#hyNote'), /hors style/);
    await select('hyFamily', 'deep');
    await select('hyRatio', '3');
    await select('hyLength', '15');
    await p.fill('#hyTempo', '120');
    await click('hyPrepare');
    await wait(() => $('hyList').querySelectorAll('.hyMusic').length === 3);
    const rows = await p.locator('#hyList .hyMusic').allTextContents();
    for (const [i, s] of rows.entries()) assert(s.includes('Signal' + i));
    assert.match(rows[1], /relative/);
    assert.match(await p.textContent('#hyList'), /Pont percussif/);
    await click('hyGo');
    await wait(() => playing && !!showRun.entries[1].buffer);
    assert(
      await p.evaluate(() => {
        const run = showRun,
          e = run.entries[1];
        if (
          Math.abs(e.disc.offset - 16.01) > 0.001 ||
          run.family !== 'deep' ||
          !controls[1].panel.classList.contains('djPending')
        )
          return false;
        if (run.entries.filter(hybrid.isRecord).some(k => k.disc.id !== 'deep' || k.disc.rec.title === 'Signal4'))
          return false;
        if (
          run.entries[2].method !== 'loop' ||
          run.entries.some((v, i) => v.start % 8 || v.span + (run.entries[i + 1]?.span || 0) > v.playBars)
        )
          return false;
        if (JSON.stringify(snapshot()).includes('Signal0') || composerRequest().includes('TestDJ')) return false;
        const tool = run.entries.find(t => t.tool),
          pair = planSetBar(run, tool.start + 8)[tool.side];
        if ([3, 4, 5, 6].some(i => pair.mix[pair.P.v[i].name].db > -55)) return false;
        const canvas = document.createElement('canvas');
        hybrid.overview(canvas, e, 1, 620, 72);
        const ctx = canvas.getContext('2d');
        if (
          ctx.getImageData(Math.floor(canvas.width * 0.94), Math.floor(canvas.height * 0.55), 1, 1).data[0] < 60
        )
          return false;
        setDeck(1, 'cue', true);
        return true;
      })
    );
    await wait(() => controls[1].freeze.textContent.includes('CUE') && R.other.pfl.gain.value < 0.01);
    assert(await p.evaluate(() => discStretch.active(R.x,'cue') && !discStretch.active(R.x,1)));
    await p.evaluate(() => setDeck(1, 'cue', false));
    await wait(() => !discStretch.active(R.x,'cue'));
    await p.locator('#hyList .djReplace').last().click();
    await find(3);
    await click('djPin');
    await wait(() => !$('djDlg').open);
    assert(await p.evaluate(() => showRun.entries.filter(hybrid.isRecord).at(-1).disc.rec.title === 'Signal3'));
    const report = await p.evaluate(() => {
      const run = showRun,
        one = run.entries[1],
        two = run.entries[2];
      const sample = (method, age) => {
        const t = { ...one, method, span: 16 };
        return hybrid.frame(run, t.start + age, t, null, true);
      };
      const before = sample('relay', 7),
        after = sample('relay', 9),
        mid = sample('weave', 4);
      const pickup = method => hybrid.frame(run, one.start - 0.32, run.entries[0], { ...one, method }, false);
      const fx = pickup('echo').send[0];
      hybrid.echo(0, fx, 120);
      const echo = R.sent > 0,
        drop = pickup('drop').low[0],
        cut = pickup('cut').low[0];
      const buffer = one.buffer;
      hybrid.atBar(run, one.start, R.x.currentTime + 0.05);
      two.buffer = buffer;
      hybrid.atBar(run, two.start, R.x.currentTime + 0.12);
      const span = run.loopTap?.source.loopEnd - run.loopTap?.source.loopStart;
      takeControl();
      const clean = !run.loopTap && R.sent === 0 && !isDirecting();
      stop();
      return { before: before.low, after: after.low, mid: mid.mid, high: mid.high, echo, drop, cut, span, clean };
    });
    assert(report.before[1] < -25 && report.before[0] > 0 && report.after[0] < -25 && report.after[1] > 0);
    assert(report.mid[1] < -8 && report.high[0] < 0 && report.echo && report.drop < -23 && report.cut === 0);
    assert(Math.abs(report.span - 4) < 0.001 && report.clean);
    // A hosted studio fetches its own document once to verify persisted cues.
    reloading = true;
    await p.reload();
    reloading = false;
    assert(
      await p.evaluate(() => {
        const prefs = Object.values(JSON.parse(localStorage.getItem('tripudium.crate.edits.2')));
        return prefs.some(v => v.nudge === 10 && v.key === 0 && v.out === 350) && prefs.some(v => v.exclude);
      })
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(
      'OK · styles, file, édition locale, ordre, repères, tonalité, pont, PFL, remplacement live, boucle, écho, relance, EQ, reprise et largeur.'
    );
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
