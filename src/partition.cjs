'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const token = () => randomBytes(16).toString('hex');
const bar = 3840;
const range = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(ok, why) {
  if (!ok) throw Error(why);
}
function validScore(score, complete = false) {
  const { source, start, bars, lanes, bpm } = score;
  check(
    typeof source === 'string' &&
      source.length > 0 &&
      source.length <= 32000 &&
      range(start, 0, 999999) &&
      (complete ? [64, 128, 256].includes(bars) : range(bars, 1, 16)) &&
      Number.isFinite(bpm) &&
      bpm >= 40 &&
      bpm <= 240 &&
      Array.isArray(lanes) &&
      range(lanes.length, 1, 24),
    'Partition invalide.'
  );
  const names = new Set();
  let count = 0;
  for (const { name, mute, notes } of lanes) {
    check(
      typeof name === 'string' &&
        /^[a-z][a-z0-9]{0,47}$/.test(name) &&
        !names.has(name) &&
        typeof mute === 'boolean' &&
        Array.isArray(notes) &&
        notes.length <= (complete ? 12288 : 4096) &&
        (count += notes.length) <= (complete ? 32000 : 16000),
      'Voix incorrecte ou trop dense. Réduis la fenêtre.'
    );
    names.add(name);
    for (const n of notes) {
      check(
        Array.isArray(n) &&
          n.length === 8 &&
          range(n[0], 0, bars * bar - 1) &&
          range(n[1], 0, 127) &&
          range(n[2], 1, 64 * bar) &&
          range(n[3], 1, 127) &&
          range(n[4], 0, 1) &&
          range(n[5], 0, 1000) &&
          range(n[6], -127, 127) &&
          range(n[7], 0, 127),
        'Note incorrecte sur ' + name + '.'
      );
    }
    notes.sort((a, b) => {
      for (let i = 0; i < 8; i++) if (a[i] !== b[i]) return a[i] - b[i];
      return 0;
    });
  }
  return { source, start, bars, bpm, lanes: lanes.map(({ name, mute, notes }) => ({ name, mute, notes })) };
}
function changes(expected, actual, bars) {
  const rows = (list, i) => list.filter((n) => Math.floor(n[0] / bar) === i);
  return Array.from({ length: bars }, (_, i) => i).filter((i) => !same(rows(expected, i), rows(actual, i)));
}
function target(t) {
  check(
    t &&
      typeof t.path === 'string' &&
      /^(mix|\d{1,5}(\.\d{1,5}){0,12})$/.test(t.path) &&
      range(t.index, 0, 65535) &&
      [t.device, t.id].every((v) => typeof v === 'string' && /^\d{1,24}$/.test(v)),
    'Relis les paramètres dans Live.'
  );
  return { path: t.path, device: t.device, index: t.index, id: t.id };
}
class Atelier {
  constructor(pilot, root = path.join(os.homedir(), '.tripudium', 'partitions')) {
    this.pilot = pilot;
    this.root = root;
    this.snapshots = new Map();
    this.refs = new Map();
  }
  async call(op, data = {}) {
    const r = await this.pilot.call('tripudium_studio', { session: this.session, op, ...data });
    check(r && !r.problem, r?.problem || 'Atelier indisponible.');
    return r;
  }
  catalog(names) {
    this.books = new Map();
    fs.mkdirSync(this.root, { recursive: true, mode: 0o700 });
    for (const f of fs.readdirSync(this.root)) {
      if (!/^[a-f0-9]{8}-[1-9]\d{0,4}\.json$/.test(f)) continue;
      try {
        const doc = JSON.parse(fs.readFileSync(path.join(this.root, f), 'utf8'));
        if (doc.key + '-' + doc.version + '.json' !== f || !Array.isArray(doc.lanes)) continue;
        if (doc.lanes.every((l) => names.includes('Tripu ' + doc.key + ' ' + l.name)))
          this.books.set(f.slice(0, -5), doc);
      } catch {}
    }
  }
  list() {
    return Array.from(this.books, ([id, { title, start, bars, version, bpm }]) => ({
      id,
      title,
      start,
      bars,
      version,
      bpm
    })).reverse();
  }
  async connect() {
    if (!this.pilot.socket) this.pilot.open();
    const commands = (await this.pilot.call('ping')).commands;
    if (!commands?.includes('tripudium_studio')) {
      const s = await this.pilot.call('get_session_info');
      check(!s.is_playing && !s.record_mode && !s.session_record, 'Arrête Live avant d’activer le module.');
      check(commands?.includes('reload_handlers'), 'LivePilot avec reload_handlers est requis.');
      const loaded = await this.pilot.call('reload_handlers');
      check(loaded.reloaded && !loaded.errors?.length, 'Vérifie les modules de LivePilot.');
    }
    let r;
    try {
      r = await this.call('hello');
    } catch {
      throw Error('Installe le module avec node outils/installer-atelier.cjs puis reconnecte.');
    }
    check(r.protocol === 1 && r.session, 'Mets à jour le module de l’atelier.');
    this.session = r.session;
    this.client = token();
    this.snapshots.clear();
    this.refs.clear();
    this.catalog(r.names);
    return { client: this.client, tempo: r.tempo, books: this.list() };
  }
  payload(id, doc, voice) {
    const { key, version, bars } = doc;
    const lanes = doc.lanes
      .map(({ name }, i) => ({ name, ref: this.refs.get(id)?.[i] }))
      .filter((l) => !voice || l.name === voice);
    check(lanes.length && (!voice || lanes.length === 1), 'Voix non liée.');
    return { key, version, bars, lanes };
  }
  async read(id, doc, first = false) {
    const r = await this.call('read', this.payload(id, doc));
    check(r.lanes.length === doc.lanes.length, 'Lecture incomplète.');
    // Compare edits against what Live actually stored, not a JS approximation
    // of its note-overlap and time-rounding rules. Keep the written score too.
    if (first)
      for (const [i, l] of r.lanes.entries()) {
        const base = doc.lanes[i];
        if (!same(base.notes, l.notes)) base.printed = l.notes;
      }
    this.refs.set(
      id,
      r.lanes.map((l) => l.ref)
    );
    const stamp = token();
    this.snapshots.set(id, { stamp, lanes: r.lanes });
    return {
      id,
      stamp,
      tempo: r.tempo,
      source: doc.source,
      bars: doc.bars,
      start: doc.start,
      bpm: doc.bpm,
      lanes: r.lanes.map((l, i) => ({
        ...l,
        name: doc.lanes[i].name,
        baseline: doc.lanes[i].notes,
        changes: changes(doc.lanes[i].printed ?? doc.lanes[i].notes, l.notes, doc.bars)
      })),
      books: this.list()
    };
  }
  async store(id, doc) {
    const dest = path.join(this.root, id + '.json'),
      tmp = dest + '.' + token() + '.tmp';
    // Keep the source recoverable even if Live disconnects during readback.
    fs.writeFileSync(dest, JSON.stringify(doc), { mode: 0o600, flag: 'wx' });
    this.books.set(id, doc);
    const result = await this.read(id, doc, true);
    fs.writeFileSync(tmp, JSON.stringify(doc), { mode: 0o600, flag: 'wx' });
    fs.renameSync(tmp, dest);
    return result;
  }
  async create({ score, title }) {
    const doc = validScore(score);
    doc.key = randomBytes(4).toString('hex');
    doc.version = 1;
    doc.title =
      String(title || 'Partition')
        .trim()
        .slice(0, 60) || 'Partition';
    const id = doc.key + '-1';
    check(!fs.existsSync(path.join(this.root, id + '.json')), 'Identifiant existant.');
    await this.call('create', { key: doc.key, bars: doc.bars, next: 1, lanes: doc.lanes });
    return this.store(id, doc);
  }
  async version(id, doc, data) {
    const snap = this.snapshots.get(id);
    check(snap && snap.stamp === data.stamp, 'Relis les clips avant de créer une version.');
    const next = validScore(data.score);
    check(
      next.start === doc.start &&
        next.bars === doc.bars &&
        next.lanes.length === doc.lanes.length &&
        next.lanes.every((l, i) => l.name === doc.lanes[i].name),
      'Voix différentes. Crée une nouvelle liaison.'
    );
    next.key = doc.key;
    next.title = doc.title;
    next.version =
      1 +
      Math.max(
        ...Array.from(this.books.values())
          .filter((d) => d.key === doc.key)
          .map((d) => d.version)
      );
    const nextId = doc.key + '-' + next.version;
    check(!fs.existsSync(path.join(this.root, nextId + '.json')), 'Version déjà créée. Reconnecte.');
    const payload = this.payload(id, doc);
    for (const [i, l] of payload.lanes.entries()) {
      const old = snap.lanes[i].notes,
        notes = next.lanes[i].notes;
      const base = doc.lanes[i];
      const external = changes(base.printed ?? base.notes, old, doc.bars);
      const written = changes(base.notes, notes, doc.bars);
      const delta = changes(old, notes, doc.bars).filter((b) => written.includes(b) || external.includes(b));
      check(
        data.override === true || !external.some((b) => delta.includes(b)),
        l.name +
          ' a aussi changé dans Live. Importe ses mesures avant de renvoyer ou choisis explicitement la version du code.'
      );
      Object.assign(l, { expected: old, changes: delta, notes });
    }
    if (data.mapping) {
      const { voice, curve, sample, target: t } = data.mapping;
      const l = payload.lanes.find((l) => l.name === voice);
      check(
        l &&
          [curve, sample].every(
            (a) =>
              Array.isArray(a) &&
              a.length === doc.bars * 16 &&
              a.every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
          ),
        'Enveloppe incorrecte.'
      );
      Object.assign(l, { target: target(t), curve, sample });
    }
    await this.call('version', { ...payload, next: next.version });
    return this.store(nextId, next);
  }
  async handle(op, data) {
    if (op === 'connect') return this.connect();
    check(this.client && this.client === data.client && this.pilot.socket, 'Reconnecte l’atelier.');
    if (op === 'create') return this.create(data);
    if (op === 'arrange') {
      const song = data.song;
      const { bars, bpm, lanes } = validScore({ ...song, source: 'Arrangement', start: 0 }, true);
      check(
        Array.isArray(song.sections) &&
          song.sections.length === bars / 8 &&
          song.sections.every((s, i) => s.start === i * 8 && typeof s.label === 'string' && s.label.length <= 80),
        'Sections de huit mesures requises.'
      );
      const sections = song.sections.map((s) => s.label.replace(/[\x00-\x1f]/g, ' '));
      return this.call(op, {
        key: token().slice(0, 8),
        bars,
        bpm,
        sections,
        lanes,
        followTempo: data.followTempo === true,
        equip: data.equip === true
      });
    }
    if (op === 'capture') {
      check(range(data.scene, -1, 4095), 'Choisis une scène ou l’arrangement.');
      return this.call(op, { scene: data.scene });
    }
    if (op === 'library') {
      check(
        [
          'instruments',
          'audio_effects',
          'midi_effects',
          'drums',
          'sounds',
          'plugins',
          'max_for_live',
          'user_library'
        ].includes(data.category) &&
          typeof data.query === 'string' &&
          data.query.length <= 80,
        'Recherche invalide.'
      );
      return this.call(op, { category: data.category, query: data.query.trim() });
    }
    const { id, voice } = data;
    const doc = this.books.get(id);
    check(doc, 'Choisis une liaison de ce Set.');
    if (op === 'read') return this.read(id, doc);
    check(this.refs.has(id), 'Relis les clips de cette liaison.');
    if (op === 'version') return this.version(id, doc, data);
    if (op === 'tempo') return this.call(op, { ...this.payload(id, doc), bpm: doc.bpm });
    if (['play', 'stop'].includes(op)) return this.call(op, this.payload(id, doc));
    check(typeof voice === 'string' && voice.length, 'Choisis une piste liée.');
    const payload = this.payload(id, doc, voice);
    if (op === 'load' && typeof data.token === 'string' && /^[a-f0-9]{32}$/.test(data.token))
      return this.call(op, { ...payload, token: data.token, empty: data.empty === true });
    if (op === 'rack' && typeof data.path === 'string' && data.path.length <= 80)
      return this.call(op, { ...payload, path: data.path });
    if (op === 'sample' || (op === 'turn' && Number.isFinite(data.value)))
      return this.call(op, {
        ...payload,
        target: target(data.target),
        value: op === 'turn' ? data.value : undefined
      });
    throw Error('Commande d’atelier inconnue.');
  }
}
module.exports = { Atelier, validScore, changes };
