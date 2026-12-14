// Replace process creation before loading the companion. No personal CLI or network.
'use strict';
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const cp = require('node:child_process');
const calls = [];
let status = 'api';
let result = 'valid';
const stub = (name, args, opts) => {
  const p = new EventEmitter();
  p.stdin = new PassThrough();
  p.stdout = new PassThrough();
  p.stderr = new PassThrough();
  let closed = false;
  const close = (code = 0) => {
    if (closed) return;
    closed = true;
    setImmediate(() => p.emit('close', code));
  };
  p.kill = () => close(1);
  const client = name.replace(/\.exe$/, '');
  const meta = { client, args, opts, input: '' };
  calls.push(meta);
  p.stdin.on('data', (d) => (meta.input += d));
  p.stdin.on('end', () => {
    if (args.includes('status')) {
      if (client === 'claude')
        p.stdout.write(
          JSON.stringify({
            loggedIn: true,
            authMethod: status === 'api' ? 'api_key' : 'claude.ai',
            apiProvider: 'firstParty'
          })
        );
      else p.stderr.write(status === 'api' ? 'Logged in using an API key' : 'Logged in using ChatGPT');
      return close();
    }
    if (result === 'quota') {
      p.stderr.write('Usage limit');
      return close(1);
    }
    if (result === 'hold') return;
    const answer = JSON.stringify({ moves: Array(3).fill({ move: 'rest', brief: 'deep' }) });
    p.stdout.write(
      JSON.stringify(
        client === 'claude'
          ? { structured_output: JSON.parse(answer) }
          : { type: 'item.completed', item: { type: 'agent_message', text: answer } }
      )
    );
    close();
  });
  return p;
};
const real = cp.spawn;
cp.spawn = stub;
const { agents, music, output } = require('../src/abonnements.cjs');
cp.spawn = real;
const task = music(
  {
    style: 'roDub',
    niche: 'Dub',
    intent: 'deep',
    energy: 2,
    section: 1,
    density: 32,
    recent: [],
    refusals: [],
    pinned: [],
    cues: [
      [1, 1, []],
      [2, 2, []],
      [3, 3, []]
    ],
    bpm: 124,
    hint: 'Accords de test',
    unrelated: 'do not send'
  },
  false
);
(async () => {
  const sig = AbortSignal.timeout(9000);
  const choices = await agents.list(sig);
  assert.ok(choices.every((c) => !c.models.length));
  for (const client of ['codex', 'claude']) {
    const turn = { client, model: client === 'codex' ? 'qa-model' : 'sonnet', task };
    status = 'api';
    const n = calls.length;
    await assert.rejects(agents.perform(turn, sig), { status: 409 });
    assert.equal(calls.length, n + 1);
    assert.ok(calls.at(-1).args.includes('status'));
    status = 'account';
    result = 'valid';
    const answer = await agents.perform(turn, sig);
    assert.equal(output(answer, task).moves[0].move, 'rest');
    const { args, opts, input } = calls.at(-1);
    assert.equal(opts.shell, false);
    assert.equal(opts.windowsHide, true);
    assert.ok(!Object.keys(opts.env).some((k) => /OPENAI|ANTHROPIC|TOKEN|KEY|CLAUDE|CODEX/.test(k)));
    assert.ok(!args.join(' ').includes(task.data.hint));
    assert.ok(input.includes(task.data.hint) && !input.includes('do not send'));
    if (client === 'codex') {
      assert.ok(args.includes('--ephemeral') && args.includes('--ignore-user-config'));
      assert.equal(args[args.indexOf('--sandbox') + 1], 'read-only');
      assert.ok(args.includes('shell_tool') && args.includes('plugins'));
    } else {
      assert.ok(
        args.includes('--safe-mode') &&
          args.includes('--strict-mcp-config') &&
          args.includes('--no-session-persistence')
      );
      assert.equal(args[args.indexOf('--tools') + 1], '');
    }
    result = 'quota';
    await assert.rejects(agents.perform(turn, sig), { status: 429 });
    result = 'hold';
    const cancel = new AbortController();
    const pending = agents.perform(turn, cancel.signal);
    await new Promise((done) => setTimeout(done, 120));
    cancel.abort();
    await assert.rejects(pending, { status: 504 });
  }
  console.log(
    'OK · clients simulés, changement vers clé API bloqué, contenu minimisé, protections, quota, annulation'
  );
})().catch((e) => {
  console.error(e.stack.slice(0, 375));
  process.exitCode = 1;
});
