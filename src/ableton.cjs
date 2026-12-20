// Live is the only audio clock. The directed set uses Producer Pal and
// LivePilot. The workshop uses a separate, scoped LivePilot command.
'use strict';
const net = require('node:net');
const { Atelier } = require('./partition.cjs');
const { randomBytes } = require('node:crypto');
const { pitchName } = require('../outils/vers-live.cjs');
const roles = ['drums', 'tops', 'bass', 'lead', 'pad'];
const kits = ['909 Core Kit', '808 Core Kit'];
const presets = [
  'Sub Sine Bass',
  'Sub Clicky Bass',
  'Saw Sub Complex Bass',
  'Acid Bass',
  'Battery Acid',
  'Myloacid',
  'FM Basic Pluck',
  'Analog Soft Pad',
  'Analog Slow Sweep Pad'
];
const bones = ['Operator', 'Analog', 'Drift', 'Wavetable', 'Meld', 'Electric', 'Collision', 'Tension'];
const defaults = { drums: kits[0], tops: kits[1], bass: presets[0], lead: 'Battery Acid', pad: 'Analog Soft Pad' };
const volume = { drums: 0.47, tops: 0.39, bass: 0.45, lead: 0.36, pad: 0.33 };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const rows = (x) => [x].flat();
const fmt = (x) => String(+x.toFixed(4));
const id = (x) => String(x ?? '');
const check = (v, msg) => {
  if (!v) throw Error(msg);
};
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const numeric = (x) => typeof x === 'number' && Number.isFinite(x);

const allIds = /^\d+(,\d+)*$/;
async function json(url, opt = {}, timeout = 15000) {
  const r = await fetch(url, {
    redirect: 'error',
    ...opt,
    signal: AbortSignal.any([AbortSignal.timeout(timeout), ...(opt.signal ? [opt.signal] : [])])
  });
  if (!r.ok) throw Error('Service local indisponible (' + r.status + ').');
  return r.json();
}
async function pal(tool, params = {}) {
  const response = await json(
    'http://127.0.0.1:3350/api/tools/ppal-' + tool,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    },
    35000
  );
  if (response.isError || response.result == null)
    throw Error('Producer Pal · ' + tool + ' refusé. Vérifie le set et le device.');
  const out = response.result;
  check(
    !rows(out).some((x) => x?.error || x?.ok === false),
    'Producer Pal · opération incomplète (' + tool + ').'
  );
  return out;
}
// No automatic reconnect loop. Another LivePilot client can take back the socket.
class Pilot {
  constructor() {
    this.serial = 0;
    this.pending = new Map();
  }
  open() {
    const socket = (this.socket = net.createConnection({ host: '127.0.0.1', port: 9878 }));
    socket.setEncoding('utf8');
    let buf = '';
    const lost = () => {
      if (this.socket !== socket) return;
      this.socket = null;
      for (const q of this.pending.values())
        q.reject(Error('LivePilot déconnecté. Vérifie la surface et le client actif.'));
      this.pending.clear();
    };
    socket.on('error', lost).on('close', lost);
    socket.on('data', (s) => {
      buf += s;
      if (buf.length > 4e6) return socket.destroy();
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 1);
        try {
          const r = JSON.parse(line),
            q = this.pending.get(r.id);
          if (!q) continue;
          this.pending.delete(r.id);
          if (!r.ok) q.reject(Error('LivePilot · ' + q.type + ' refusé.'));
          else q.resolve(r.result);
        } catch {
          socket.destroy();
          return;
        }
      }
    });
  }
  call(type, params = {}) {
    return new Promise((resolve, reject) => {
      const socket = this.socket;
      check(socket && !socket.destroyed, 'LivePilot indisponible. Reconnecte le studio.');
      const id = 'tripu-' + ++this.serial;
      const timer = setTimeout(() => {
        socket.destroy();
      }, type === 'tripudium_studio' && params.op === 'arrange' ? 90000 : 10000);
      this.pending.set(id, {
        type,
        resolve: (r) => {
          clearTimeout(timer);
          resolve(r);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        }
      });
      socket.write(JSON.stringify({ type, params, id }) + '\n');
    });
  }
  close() {
    this.socket?.destroy();
  }
}
async function choices(send = pal) {
  const stock = await send('create-device'),
    out = new Map();
  for (const k of stock.instruments || []) if (bones.includes(k)) out.set(k, { deviceName: k });
  for (const [kind, names] of [
    ['device-group', kits],
    ['preset', presets]
  ]) {
    for (const name of names) {
      const data = await send('library', { kind, source: 'builtin', query: name, limit: 20 });
      const paths = (data.items || [])
        .map((e) => e.path)
        .filter((x) => x?.replaceAll('\\', '/').endsWith('/' + name + (kind === 'preset' ? '.adv' : '.adg')));
      if (paths.length === 1) out.set(name, { preset: paths[0] });
    }
  }
  const plugins = await send('library', { action: 'list-plugins', deviceKind: 'instrument', limit: 1000 });
  for (const plugin of plugins.plugins || []) {
    const { name, format, vendor } = plugin;
    if (!name || !['VST', 'VST2', 'VST3', 'AU'].includes(format) || /[,/\\\r\n]/.test(name + (vendor || '')))
      continue;
    const title = format + ' · ' + (vendor ? vendor + ' · ' : '') + name;
    out.set(title, { deviceName: vendor ? 'Plug-Ins/' + format + '/' + vendor + '/' + name : name });
  }
  return out;
}
async function models() {
  try {
    const { models } = await json('http://127.0.0.1:11434/api/tags', {}, 1500);
    return (models || [])
      .filter(
        (m) =>
          !m.remote_model &&
          !m.remote_host &&
          !m.cloud &&
          !m.remote &&
          /^[\w.:-]+$/.test(m.name) &&
          !/(cloud|embed)/i.test(m.name)
      )
      .map((m) => m.name);
  } catch {
    return [];
  }
}
const gestures = ['tenir', 'respirer', 'monter', 'repondre', 'suspendre'];
function validate(input) {
  const { bpm, lanes, deck, start } = input ?? {};
  check(
    numeric(bpm) &&
      bpm >= 40 &&
      bpm <= 240 &&
      ['A', 'B'].includes(deck) &&
      Number.isSafeInteger(start) &&
      start >= 0,
    'Tempo, platine ou mesure invalide.'
  );
  check(
    Array.isArray(lanes) && lanes.length > 0 && lanes.length <= roles.length,
    'Partition sans piste compatible.'
  );
  const used = new Set();
  let count = 0;
  for (const lane of lanes) {
    check(
      roles.includes(lane.role) && !used.has(lane.role) && Array.isArray(lane.notes),
      'Groupe inconnu ou doublé.'
    );
    used.add(lane.role);
    for (const row of lane.notes) {
      check(Array.isArray(row) && row.length === 4 && row.every(numeric), 'Note invalide.');
      const [b, p, l, v] = row;
      check(
        b >= 0 &&
          b < 16 &&
          Number.isInteger(p) &&
          p >= 0 &&
          p <= 127 &&
          l >= 0.008 &&
          l <= 16 - b + 0.001 &&
          Number.isInteger(v) &&
          v > 0 &&
          v <= 127,
        'Note hors de la fenêtre.'
      );
      count++;
    }
  }
  check(count <= 1536, 'Plus de 1 536 notes en quatre mesures.');
  return { bpm, deck, start, lanes: lanes.map(({ role, notes }) => ({ role, notes })) };
}
// Inference only sees the musical brief, pitch ranges and timbre labels or
// meter summaries. No track names, audio, paths, code or executable tools.
async function inference(model, shape, system, data, signal) {
  const headers = { 'Content-Type': 'application/json' };
  const meta = await json(
    'http://127.0.0.1:11434/api/show',
    { method: 'POST', headers, body: JSON.stringify({ model }), signal },
    5000
  );
  check(!meta.remote_model && !meta.remote_host && !meta.cloud && !meta.remote, 'Modèle distant exclu.');
  const result = await json(
    'http://127.0.0.1:11434/api/chat',
    {
      method: 'POST',
      signal,
      headers,
      body: JSON.stringify({
        model,
        stream: false,
        think: false,
        format: shape,
        options: { temperature: 0.55, num_predict: 200, num_ctx: 4096 },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: JSON.stringify(data) }
        ]
      })
    },
    27000
  );
  return JSON.parse(result.message.content);
}
async function cast(input, bank, model, hint, query = inference) {
  const options = {},
    profile = {},
    picked = {};
  for (const { role, notes } of input.lanes) {
    const kit = ['drums', 'tops'].includes(role);
    const pitches = notes.map((n) => n[1]);
    const lengths = notes.map((n) => n[2]).sort((a, b) => a - b);
    const median = lengths[Math.floor(lengths.length / 2)] ?? 0;
    const short = role === 'lead' && median > 0 && median < 0.75;
    const separateBass = role === 'lead' && input.lanes.some((l) => l.role === 'bass' && l.notes.length);
    options[role] = Array.from(bank.keys()).filter((k) =>
      kit
        ? kits.includes(k)
        : !kits.includes(k) &&
          !(short && /\b(pad|slow|sweep)\b/i.test(k)) &&
          !(separateBass && /\b(sub|bass)\b/i.test(k))
    );
    check(options[role].length, 'Aucun instrument compatible pour ' + role + '.');
    profile[role] = {
      notes: pitches.length,
      medianBeats: +median.toFixed(3),
      range: pitches.length ? [Math.min(...pitches), Math.max(...pitches)] : null
    };
    picked[role] = [defaults[role], ...options[role]].find((n) => options[role].includes(n));
  }
  if (!model) return picked;
  const shape = {
    type: 'object',
    additionalProperties: false,
    required: Object.keys(options),
    properties: Object.fromEntries(
      Object.entries(options).map(([role, names]) => [role, { type: 'string', enum: names.slice(0, 80) }])
    )
  };
  const reply = await query(
    model,
    shape,
    'Choose one instrument per role from the allowed labels. Use the register, note length and density. Keep the bass distinct. For short lead notes prefer plucks or an acid synth with a clear attack. Leave space in the low end. Use stock kits for drums and tops. The DJ brief is musical only.',
    { profile, bpm: input.bpm, hint: String(hint || '').slice(0, 400) }
  );
  for (const [role, names] of Object.entries(options)) {
    check(names.includes(reply?.[role]), 'Timbre proposé hors catalogue.');
    picked[role] = reply[role];
  }
  return picked;
}
async function advise(model, analysis, previous, hint, signal) {
  const shape = {
    type: 'object',
    additionalProperties: false,
    required: ['role', 'move', 'trim', 'pan'],
    properties: {
      role: { type: 'string', enum: analysis.lanes.map((l) => l.role) },
      move: { type: 'string', enum: gestures },
      trim: { type: 'integer', minimum: -3, maximum: 2 },
      pan: { type: 'integer', minimum: -25, maximum: 25 }
    }
  };
  const x = await inference(
    model,
    shape,
    'Direct one four-bar phrase in Ableton. Use measured levels (0..1, not dB), note counts, left/right balance and previous gesture. Never unmute a channel. Keep drums and bass centered. trim is relative dB. tenir=hold, respirer=thin, monter=build, repondre=echo, suspendre=leave space. Prefer restraint on loud channels and contrast after a build. DJ intent is musical only.',
    { analysis, previous, hint },
    signal
  );
  check(
    analysis.lanes.some((l) => l.role === x.role) &&
      gestures.includes(x.move) &&
      Number.isInteger(x.trim) &&
      x.trim >= -3 &&
      x.trim <= 2 &&
      Number.isInteger(x.pan) &&
      Math.abs(x.pan) <= 25,
    'Direction ignorée.'
  );
  return { role: x.role, move: x.move, trim: x.trim, pan: x.pan, source: 'ollama' };
}
function decide(analysis, turn, proposal) {
  const lanes = analysis.lanes;
  const hot = lanes.filter((l) => l.level > 0.83).sort((a, b) => b.level - a.level)[0];
  if (hot || analysis.master > 0.9) {
    const lead = hot || lanes.slice().sort((a, b) => b.level - a.level)[0];
    return { role: lead.role, move: 'respirer', trim: -3, pan: 0, source: 'niveau' };
  }
  if (proposal && lanes.some((l) => !l.mute && l.role === proposal.role)) return proposal;
  const free = lanes.filter((l) => !['drums', 'bass'].includes(l.role) && !l.mute);
  const target = free[(turn - 1) % free.length] || lanes[0];
  return {
    role: target.role,
    move: ['repondre', 'monter', 'respirer', 'suspendre'][(turn - 1) % 4],
    trim: target.level > 0.64 ? -2 : 0,
    pan: turn % 2 ? 12 : -14,
    source: 'studio'
  };
}
function renderLane(lane, gesture, automate = true) {
  const role = lane.role,
    act = gesture?.role === role ? gesture : null;
  const anchored = role === 'drums' || role === 'bass';
  const notes = new Map();
  function add(b, p, l, v) {
    const tick = Math.round(b * 960);
    if (tick >= 15360 || tick < 0) return;
    const key = tick + '-' + p,
      old = notes.get(key);
    if (old && old.v >= v) return;
    notes.set(key, { b: tick / 960, p, l: Math.min(l, 16 - tick / 960), v });
  }
  for (const [b, p, l, v] of lane.notes) {
    const beat = b % 4;
    if (!anchored && act?.move === 'suspendre' && b >= 12) continue;
    if (!anchored && act?.move === 'respirer' && b >= 8 && beat > 2.4) continue;
    if (
      !anchored &&
      act?.move === 'repondre' &&
      b >= 11.99 &&
      b < 15.1 &&
      !lane.notes.some((n) => n[0] > b + 0.1 && n[0] < b + 0.94)
    )
      add(b + 0.75, p, Math.min(0.21, l), Math.max(1, Math.round(v * 0.52)));
    add(b, p, l, v);
  }
  const sorted = [...notes.values()].sort((x, y) => x.b - y.b || x.p - y.p);
  const notation = sorted
    .map(
      ({ b, p, l, v }) =>
        'v' + v + ' n' + fmt(l) + '/4 ' + pitchName(p) + ' ' + (1 + Math.floor(b / 4)) + '|' + fmt(1 + (b % 4))
    )
    .join('\n');
  const lift = {
    monter: [0, -0.03, 0.012, 0.035, 0],
    respirer: [0, -0.02, -0.055, -0.05, 0],
    repondre: [0, 0.01, -0.03, 0.015, 0],
    suspendre: [0, 0, -0.026, -0.06, 0],
    tenir: [0, 0, 0, 0, 0]
  };
  const curve = lift[act?.move || 'tenir'];
  const env = (name, f) => name + ': ' + curve.map((x, i) => String(i + 1) + '|1 ' + fmt(f(x, i))).join(' / ');
  // Keep the ends equal, never auto-raise silent channels or touch a master.
  const envelopes = automate
    ? env('volume', (x, i) => {
        const base = volume[role] + (anchored ? 0.45 : 1) * x;
        // Below .46 the fader is logarithmic. Blend gently into the upper slope.
        const db = i === 0 || i === 4 ? 0 : (act?.trim ?? 0);
        return clamp(base + db * (base < 0.46 ? base / 22 : 1 / 40), 0.12, 0.55);
      }) +
      '\n' +
      env('pan', (x, i) => (anchored ? 0 : ([0, 0.45, 1, -0.45, 0][i] * (act?.pan ?? 0)) / 100))
    : null;
  return { notes: notation, count: sorted.length, envelopes };
}

const fs = require('node:fs'),
  path = require('node:path');
const file = path.join(require('node:os').homedir(), '.tripudium', 'ableton.json');
const stopped = (s) => !s.is_playing && !s.record_mode && !s.session_record && !s.tracks.some((t) => t.arm);
const signature = (s) => s.signature_numerator === 4 && s.signature_denominator === 4 && !s.loop;
function save(state) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.tmp', JSON.stringify(state), { mode: 0o600 });
  fs.renameSync(file + '.tmp', file);
}
function load() {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}
const tag = () => randomBytes(4).toString('hex');
function identity(t, r) {
  check(
    r &&
      t.id === id(r.id) &&
      t.name === r.name &&
      r.type === 'midi' &&
      /^t\d+$/.test(r.path) &&
      r.devices?.length === 1 &&
      id(r.devices[0].id) === t.device &&
      r.sessionClips?.length === 2 &&
      !r.arrangementClipCount &&
      t.clips.length === 2 &&
      t.clips.every((cid, i) =>
        r.sessionClips.some(
          (c) => id(c.id) === cid && c.name === t.name + '.' + 'ab'[i] && c.path === r.path + '/s' + i
        )
      ),
    'Pistes ou clips modifiés dans Live. Contrôle le set et prépare de nouvelles pistes.'
  );
  return r;
}
class Desk {
  constructor({ pilot = new Pilot(), send = pal, read = load, write = save, query = advise } = {}) {
    this.pilot = pilot;
    this.atelier = new Atelier(pilot);
    this.send = send;
    this.read = read;
    this.write = write;
    this.query = query;
    this.status = { phase: 'offline', turn: 0, history: [] };
    this.bank = new Map();
    this.available = [];
    this.chain = Promise.resolve();
  }
  async session() {
    const s = await this.pilot.call('get_session_info');
    check(
      s.session_instance_id && (!this.sessionId || s.session_instance_id === this.sessionId),
      'Set Live remplacé. Reconnecte le studio.'
    );
    return s;
  }
  async guard() {
    const s = await this.session();
    check(stopped(s), 'Arrête le transport, le mode enregistrement et désarme les pistes dans Live.');
    check(signature(s), 'Live doit être en 4/4, boucle Arrangement désactivée.');
    const playing = await this.pilot.call('get_playing_clips');
    check(playing.clips.length === 0, 'Arrête les clips en attente dans Live.');
    const set = await this.send('read-live-set', { include: ['tracks'] });
    check(
      set.sceneCount >= 2 && set.tracks.every((t) => !t.arrangementClipCount),
      'Utilise un set Session sans clips Arrangement et avec au moins deux scènes.'
    );
    return s;
  }
  async connect() {
    check(!this.run, 'Arrête la direction en cours.');
    this.sessionId = null;
    this.tracks = null;
    this.status = { phase: 'offline', turn: 0, history: [] };
    if (!this.pilot.socket) this.pilot.open();
    const s = await this.session();
    this.sessionId = s.session_instance_id;
    this.bank = await choices(this.send);
    this.available = await models();
    const saved = this.read();
    this.book =
      saved?.session === this.sessionId && Array.isArray(saved.tracks)
        ? saved
        : { session: this.sessionId, tag: tag(), tracks: [] };
    const selected = { ...defaults };
    for (const t of this.book.tracks) selected[t.role] = t.instrument;
    this.status = { phase: 'connected', bpm: s.tempo, turn: 0, history: [] };
    return { ...this.status, choices: [...this.bank.keys()], models: this.available, selected };
  }
  async verify(tracks = this.tracks) {
    const ids = tracks.map((t) => t.id).join(',');
    check(allIds.test(ids), 'Identifiants de pistes invalides.');
    const data = rows(await this.send('read-track', { id: ids, include: ['devices', 'session-clips'] }));
    return tracks.map((t) =>
      identity(
        t,
        data.find((r) => id(r.id) === t.id)
      )
    );
  }
  async create(role, instrument) {
    const send = this.send,
      name = 'TRP.' + this.book.tag + '.' + role;
    const s = await this.session();
    check(
      stopped(s) && !s.tracks.some((t) => t.name === name),
      'Collision de nom ou Live actif. Choisis de nouvelles pistes.'
    );
    const track = await send('create-track', { path: 't+', name, type: 'midi', arm: false });
    check(/^\d+$/.test(track.id) && /^t\d+$/.test(track.path), 'Création de piste refusée.');
    const t = { role, instrument, name, id: id(track.id), clips: [] };
    try {
      await send('update-track', { id: t.id, gainDb: -18, arm: false });
      const created = await send('create-device', { path: track.path + '/d+', ...this.bank.get(instrument) });
      check(/^\d+$/.test(created.id), 'Instrument indisponible dans Live.');
      t.device = id(created.id);
    } finally {
      const same = await send('read-track', { id: t.id, include: ['devices'] });
      if (same?.name === name) await send('update-track', { id: t.id, gainDb: -18, arm: false });
    }
    for (let i = 0; i < 2; i++) {
      const r = await send('read-track', { id: t.id, include: ['session-clips'] });
      check(
        r.name === name && r.path === track.path && r.sessionClips?.length === i,
        'La piste a bougé pendant la préparation.'
      );
      const clip = await send('create-clip', {
        path: track.path + '/s' + i,
        name: name + '.' + 'ab'[i],
        length: '4bar',
        looping: true
      });
      check(/^\d+$/.test(clip.id), 'Création de clip refusée.');
      t.clips.push(id(clip.id));
    }
    await this.verify([t]);
    this.book.tracks.push(t);
    this.write(this.book);
    return t;
  }
  async prepare({ score, instruments = {}, fresh = false }) {
    check(this.book && this.sessionId && !this.run, 'Connecte le studio à Live, transport arrêté.');
    const input = validate(score);
    check(
      input.lanes.some((l) => l.notes.length),
      'Aucune note à jouer.'
    );
    const set = await this.guard();
    const list = input.lanes.map(({ role }) => {
      const instrument = instruments[role] || defaults[role];
      check(this.bank.has(instrument), 'Instrument non référencé pour ' + role + '. Choisis-le dans la liste.');
      return { role, instrument };
    });
    this.tracks = null;
    this.status = { phase: 'preparing', turn: 0, bpm: set.tempo, history: [] };
    if (
      fresh ||
      list.some((l) => this.book.tracks.some((t) => t.role === l.role && t.instrument !== l.instrument))
    )
      this.book = { session: this.sessionId, tag: tag(), tracks: [] };
    const tracks = [];
    for (const l of list) {
      this.status.progress = l.role;
      let t = this.book.tracks.find((x) => x.role === l.role);
      if (t) await this.verify([t]);
      else t = await this.create(l.role, l.instrument);
      tracks.push(t);
    }
    const found = await this.verify(tracks);
    for (const [j, r] of found.entries()) {
      const index = Number(r.path.slice(1));
      for (let slot = 0; slot < 2; slot++) {
        const s = await this.session();
        check(stopped(s) && s.tracks[index]?.name === tracks[j].name, 'Live a changé pendant la préparation.');
        const q = await this.pilot.call('set_clip_launch', {
          track_index: index,
          clip_index: slot,
          quantization: 3,
          mode: 0
        });
        check(q.launch_quantization === 3, 'Live ne confirme pas la quantification à quatre mesures.');
      }
    }
    this.tracks = tracks;
    this.status = {
      phase: 'ready',
      bpm: set.tempo,
      turn: 0,
      history: [],
      roles: tracks.map((t) => t.role),
      mutes: Object.fromEntries(tracks.map((t) => [t.role, !!set.tracks.find((r) => r.name === t.name)?.mute]))
    };
    return this.status;
  }
  compatible(input) {
    check(
      this.tracks && input.lanes.every((l) => this.tracks.some((t) => t.role === l.role)),
      'Nouveau groupe instrumental. Arrête puis prépare les pistes.'
    );
    return input;
  }
  async fill(slot, input, gesture) {
    const report = {};
    const current = await this.verify();
    check(
      current.every((r) => r.playingSlotIndex !== slot),
      'Clip en lecture, écriture annulée.'
    );
    for (const t of this.tracks) {
      const lane = input.lanes.find((l) => l.role === t.role) || { role: t.role, notes: [] };
      const { notes, count, envelopes } = renderLane(lane, gesture, this.automate);
      const written = await this.send('update-clip', {
        id: t.clips[slot],
        preTransforms: 'delete',
        ...(notes ? { notes } : {}),
        envelopes: envelopes || 'volume:' + String.fromCharCode(10) + 'pan:'
      });
      check(
        id(written.id) === t.clips[slot] && (!count || written.noteCount === count),
        'Écriture MIDI incomplète sur ' + t.role + '.'
      );
      report[t.role] = count;
    }
    return report;
  }
  async launch(slot, playing = null) {
    // Producer Pal 2.6.1 stops and restarts Live when firing several clips.
    // Its grouped launch is only safe for the initial, stopped transport.
    if (!playing)
      return this.send('playback', {
        action: 'play-session-clips',
        id: this.tracks.map((t) => t.clips[slot]).join(',')
      });
    const indices = playing.map((r) => Number(r.path.slice(1)));
    check(indices.length > 0 && new Set(indices).size === this.tracks.length, 'Pistes manquantes.');
    const fired = await this.pilot.call('fire_scene_clips', { scene_index: slot, track_indices: indices });
    check(
      fired.fired_tracks?.length === indices.length && indices.every((v, i) => v === fired.fired_tracks[i]),
      'Relais de scène incomplet.'
    );
  }
  async start({ score, model = '', hint = '', automate = true }) {
    check(!this.run && this.tracks, 'Prépare les pistes avant de jouer.');
    const input = this.compatible(validate(score));
    check(
      input.lanes.some((l) => l.notes.length),
      'Départ sans notes.'
    );
    check(!model || this.available.includes(model), 'Modèle local non autorisé.');
    await this.guard();
    this.automate = automate === true;
    const counts = await this.fill(0, input, null);
    const s = await this.guard();
    await this.verify();
    const run = (this.run = {
      origin: s.current_song_time,
      slot: 0,
      input,
      model,
      hint: String(hint).slice(0, 400),
      cancel: new AbortController(),
      started: Date.now(),
      lastSeen: Date.now()
    });
    this.status = {
      phase: 'playing',
      bpm: s.tempo,
      slot: 0,
      turn: 1,
      beat: 0,
      history: [],
      roles: this.tracks.map((t) => t.role),
      source: input.deck,
      start: input.start,
      counts,
      model,
      agent: model ? 'attente' : 'studio',
      automate: this.automate
    };
    try {
      await this.pilot.call('jump_to_time', { beat_time: 0 });
      await this.launch(0);
      this.schedule(run);
    } catch (err) {
      await this.stop();
      throw err;
    }
    return this.status;
  }
  stage({ score, hint, override }) {
    const run = this.run;
    check(run && !run.closing, 'Lecture arrêtée.');
    if (score) {
      const input = this.compatible(validate(score));
      check(input.start === (run.queued?.input || run.input).start + 4, 'Fenêtre déjà engagée.');
      run.next = input;
    }
    if (typeof hint === 'string' && hint.slice(0, 400) !== run.hint) {
      run.hint = hint.slice(0, 400);
      run.proposal = null;
      run.asked = 0;
    }
    if (override) {
      const { role, move } = override;
      check(
        this.tracks.some((t) => t.role === role),
        'Piste absente de la partition.'
      );
      check(
        !this.status.analysis?.lanes.some((l) => l.role === role && l.mute),
        'Rouvre la piste pour la diriger.'
      );
      check(gestures.includes(move) || move === 'pan', 'Geste inconnu.');
      const anchor = role === 'bass' || role === 'drums';
      check(
        move !== 'pan' || (this.automate && !anchor),
        'Le kick et la basse restent centrés. Active le mix automatique pour les autres pistes.'
      );
      check(this.automate || !anchor, 'Le grave reste stable en mix manuel.');
      run.override = {
        role,
        move: move === 'pan' ? 'tenir' : move,
        trim: 0,
        pan: move === 'pan' ? 24 : 0,
        source: 'DJ'
      };
      this.status.override = run.override;
    }
    return this.status;
  }
  schedule(run) {
    if (run !== this.run || run.closing) return;
    run.timer = setTimeout(() => {
      this.enqueue(async () => {
        if (run !== this.run || run.closing) return;
        try {
          if (Date.now() - run.lastSeen > 18000) return await this.stop();
          await this.tick(run);
          this.schedule(run);
        } catch (e) {
          await this.stop(e.message);
        }
      }).catch(() => {});
    }, 210);
  }
  ask(run, analysis) {
    const st = this.status,
      turn = st.turn,
      hint = run.hint;
    if (!run.model || run.thinking || run.asked === turn) return;
    run.asked = turn;
    run.thinking = true;
    st.agent = 'écoute';
    this.query(run.model, analysis, st.applied || null, hint, run.cancel.signal)
      .then((gesture) => {
        if (this.run === run && turn >= st.turn - 2 && run.hint === hint) {
          run.proposal = { turn, gesture };
          st.agent = 'proposition reçue';
        } else st.agent = 'proposition périmée';
      })
      .catch(() => {
        if (!run.closing) st.agent = 'modèle indisponible · studio actif';
      })
      .finally(() => {
        run.thinking = false;
      });
  }
  async tick(run) {
    const s = await this.session();
    const st = { ...this.status, history: [...this.status.history] };
    if (run.closing) return;
    check(
      signature(s) && !s.record_mode && !s.session_record,
      'Enregistrement ou métrique modifiée. Reprise dans Live.'
    );
    check(s.is_playing, 'Transport arrêté dans Live.');
    check(s.current_song_time + 0.05 >= st.beat, 'Repositionnement manuel du transport.');
    const at = Date.now();
    const playing = await this.verify(),
      slot = playing[0].playingSlotIndex;
    if (!playing.every((r) => r.playingSlotIndex === slot) || ![0, 1].includes(slot)) {
      if (!run.mismatch) run.mismatch = Date.now();
      check(Date.now() - run.mismatch < 1800, 'Lancement interrompu. Contrôle rendu à Live.');
      return;
    }
    run.mismatch = 0;
    if (slot !== run.slot) {
      check(run.queued?.slot === slot, 'Changement de scène externe.');
      run.slot = slot;
      run.input = run.queued.input;
      st.turn++;
      st.slot = slot;
      st.start = run.input.start;
      st.source = run.input.deck;
      st.counts = run.queued.counts;
      st.applied = run.queued.gesture;
      st.history.push({ turn: st.turn, slot, beat: s.current_song_time, ...st.applied });
      st.history = st.history.slice(-12);
      run.queued = null;
      st.queued = null;
    }
    const m = await this.pilot.call('get_mix_snapshot');
    const lanes = this.tracks.map((t, i) => {
      const k = Number(playing[i].path.slice(1)),
        v = m.tracks.find((row) => row.index === k);
      check(v && v.name === t.name && numeric(v.meter_level), 'Vu-mètre de piste inaccessible.');
      return { role: t.role, level: v.meter_level, mute: !!v.mute, notes: st.counts[t.role] };
    });
    check(numeric(m.master.level), 'Mesure du master indisponible.');
    st.bpm = s.tempo;
    st.beat = s.current_song_time;
    st.at = at;
    const analysis = (st.analysis = {
      bpm: s.tempo,
      turn: st.turn,
      master: m.master.level,
      lanes,
      left: m.master.left,
      right: m.master.right
    });
    // Publish phase and observations together, never a new clip over stale meters.
    Object.assign(this.status, st, { agent: this.status.agent });
    this.ask(run, analysis);
    if (run.closing || run.queued || !run.next || st.beat % 16 < 2 || st.beat % 16 > 12.5) return;
    if (run.model && run.thinking && !run.proposal && st.beat % 16 < 7) return;
    const input = run.next,
      spare = 1 - slot;
    const proposal = run.override || (run.proposal?.turn >= st.turn - 2 ? run.proposal.gesture : null);
    const gesture = decide(analysis, st.turn, proposal);
    if (gesture.role === 'bass' || gesture.role === 'drums') gesture.pan = 0;
    if (!this.automate) {
      gesture.trim = 0;
      gesture.pan = 0;
    }
    const counts = await this.fill(spare, input, gesture);
    const now = await this.session();
    check(
      now.is_playing && signature(now) && !now.record_mode && !now.session_record,
      'Transport modifié dans Live.'
    );
    if (
      run.closing ||
      now.current_song_time % 16 > 14 ||
      Math.floor(st.beat / 16) !== Math.floor(now.current_song_time / 16)
    )
      return;
    const current = await this.verify();
    check(
      current.every((r) => r.playingSlotIndex === slot),
      'Scène reprise par le DJ.'
    );
    await this.launch(spare, current);
    run.next = null;
    run.queued = { input, gesture, slot: spare, counts };
    if (gesture === proposal) run.proposal = null;
    if (gesture === run.override) {
      run.override = null;
      this.status.override = null;
    }
    this.status.queued = { slot: spare, start: input.start, source: input.deck, gesture };
  }
  async mute(role, value) {
    check(this.tracks && typeof value === 'boolean', 'Piste absente.');
    const t = this.tracks.find((x) => x.role === role);
    check(t, 'Groupe inconnu.');
    await this.session();
    await this.verify([t]);
    await this.send('update-track', { id: t.id, mute: value });
    (this.status.mutes ??= {})[role] = value;
    const lane = this.status.analysis?.lanes.find((l) => l.role === role);
    if (lane) lane.mute = value;
    return this.status;
  }
  async stop(reason = '') {
    const run = this.run;
    if (!run) return this.status;
    run.closing = true;
    clearTimeout(run.timer);
    run.cancel.abort();
    let manual = false;
    try {
      const s = await this.session();
      check(!s.record_mode && !s.session_record, 'Enregistrement actif, arrêt à faire dans Live.');
      await this.verify();
      const ids = this.tracks.flatMap((t) => t.clips);
      await this.send('playback', { action: 'stop-session-clips', id: ids.join(',') });
      let idle = false;
      for (let n = 0; n < 19; n++) {
        if ((await this.verify()).every((t) => !(t.playingSlotIndex >= 0))) {
          idle = true;
          break;
        }
        await sleep(160);
      }
      const clips = await this.pilot.call('get_playing_clips');
      const set = await this.send('read-live-set', { include: ['tracks'] });
      const last = await this.session();
      if (
        idle &&
        !clips.clips.length &&
        set.tracks.every((t) => !t.arrangementClipCount) &&
        !last.record_mode &&
        !last.session_record &&
        last.is_playing
      ) {
        await this.send('playback', { action: 'stop' });
        await this.pilot.call('jump_to_time', { beat_time: run.origin });
      } else if (!idle) manual = true;
    } catch {
      manual = true;
    }
    this.run = null;
    this.status = {
      ...this.status,
      phase: manual ? 'check' : 'ready',
      queued: null,
      override: null,
      error: manual ? 'Contrôle repris dans Live. Vérifie et arrête les clips TRP dans Live.' : reason
    };
    return this.status;
  }
  enqueue(fn) {
    const result = this.chain.then(fn);
    this.chain = result.catch(() => {});
    return result;
  }
  handle({ action, ...data }) {
    if (typeof action === 'string' && action.startsWith('part-'))
      return this.enqueue(async () => {
        check(!this.run, 'Arrête la direction avant d’ouvrir l’atelier.');
        return this.atelier.handle(action.slice(5), data);
      });
    if (this.run) this.run.lastSeen = Date.now();
    if (action === 'status') return this.status;
    if (action === 'stop' && this.run) this.run.closing = true;
    return this.enqueue(async () => {
      switch (action) {
        case 'connect':
          return this.connect();
        case 'cast': {
          check(
            this.sessionId && !this.run && (!data.model || this.available.includes(data.model)),
            'Choix des timbres indisponible.'
          );
          return { instruments: await cast(validate(data.score), this.bank, data.model, data.hint) };
        }
        case 'prepare':
          try {
            return await this.prepare(data);
          } catch (e) {
            if (this.status.phase === 'preparing') this.status.phase = 'connected';
            throw e;
          }
        case 'start':
          return this.start(data);
        case 'next':
          return this.stage(data);
        case 'mute':
          return this.mute(data.role, data.mute);
        case 'stop':
          return this.stop();
        default:
          throw Error('Commande inconnue.');
      }
    });
  }
}
module.exports = { cast, Desk, Pilot, choices, pal, validate, decide, renderLane, identity, defaults, roles };
