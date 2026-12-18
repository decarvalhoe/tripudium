'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const chrome = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  try {
    const page = await chrome.newPage();
    await page.route(/^https?:/, (route) => route.abort());
    await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    const result = await page.evaluate(async () => {
      const before = JSON.stringify(snapshot());
      const run = async (code, length) => {
        const P = compile('seed 7\n' + code),
          progress = [];
        const song = { recipe: { seed: P.seed, bpm: P.bpm }, programs: [P], length, seconds: 240 / P.bpm };
        const job = { progress: (i) => progress.push(i) };
        const audio = await renderSong(song, job);
        const pcm = new DataView(await pcmWave(audio, job.tail).arrayBuffer());
        const end = Math.ceil((0.012 + length * song.seconds) * audio.sampleRate);
        let peak = 0,
          last = 0;
        for (let i = 44 + 4 * (end + 124800); i < pcm.byteLength; i += 2) {
          peak = Math.max(peak, Math.abs(pcm.getInt16(i, true)));
        }
        for (let i = pcm.byteLength - 4800; i < pcm.byteLength; i += 2) {
          last = Math.max(last, Math.abs(pcm.getInt16(i, true)));
        }
        return {
          progress,
          peak,
          last,
          tail: job.tail.seconds,
          size: pcm.getUint32(40, true) === pcm.byteLength - 44 && pcm.byteLength === 44 + job.tail.frames * 4,
          pre: job.master
        };
      };
      const dry = await run('bpm 120\nhat "~ ~ ~ x" decay .04', 1);
      const wet = await run('bpm 100\npad "~ ~ ~ [~ ~ ~ 0]" gain 1 decay 4 room 1 delay 1', 3);
      const buf = new AudioBuffer({ numberOfChannels: 2, length: 48000 * 14, sampleRate: 48000 });
      const right = buf.getChannelData(1);
      right[48000 * 9] = 0.1;
      const echo = wavEnd(buf, 2);
      right.fill(0.4, 48000 * 13);
      const cap = wavEnd(buf, 2);
      const limited = new DataView(await pcmWave(buf, cap).arrayBuffer());
      const plain = new DataView(await pcmWave(buf).arrayBuffer());
      const P = compile('kick "x"');
      const job = { progress: () => (job.cancel = true) };
      const cancelled = await renderSong(
        { recipe: { bpm: P.bpm, seed: 7 }, programs: [P], seconds: 240 / P.bpm, length: 3 },
        job
      );
      return {
        dry,
        wet,
        echo,
        cap,
        fade: limited.getInt16(limited.byteLength - 2, true),
        raw: plain.getInt16(plain.byteLength - 2, true),
        cancelled,
        untouched: before === JSON.stringify(snapshot()) && !R
      };
    });
    const { dry, wet, echo, cap, fade, raw, cancelled, untouched } = result;
    assert.deepEqual(dry.progress, [1]);
    assert.deepEqual(wet.progress, [2, 3]);
    assert.ok(dry.tail < 0.5 && wet.tail > 5 && wet.tail < 12);
    assert.ok(wet.peak > 150 && wet.last < 3 && wet.size && dry.size && wet.pre);
    assert.ok(echo.seconds > 7 && echo.seconds < 7.2 && !echo.limited);
    assert.ok(cap.limited && fade === 0 && raw > 1000);
    assert.ok(cancelled === null && untouched);
    console.log('OK · fins WAV', result);
  } finally {
    await chrome.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
