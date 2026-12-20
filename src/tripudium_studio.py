"""Tripudium · atelier Session. Optional LivePilot handler, no network listener."""

import math
import re
import uuid

import Live

from .router import register
from .transport import _get_session_instance_id

PPQ = 960
BAR = PPQ * 4
VERSION = 1
_library = {}


def require(value, message):
    if not value:
        raise ValueError(message)


def idle(song):
    require(not (song.is_playing or song.record_mode or song.session_record),
            "Arrête la lecture et l’enregistrement dans Live.")
    require(not any(t.can_be_armed and t.arm for t in song.tracks),
            "Désarme les pistes avant de créer une version.")


def identity(obj):
    return str(obj._live_ptr)


def linked(song, p, lane):
    tag = "Tripu " + p["key"] + " " + lane["name"]
    matches = [t for t in song.tracks if t.name == tag]
    require(len(matches) == 1 and matches[0].has_midi_input,
            tag + " · piste absente, renommée ou dupliquée.")
    track = matches[0]
    require(not track.is_frozen, tag + " · piste gelée.")
    name = tag + " v" + str(p["version"])
    clips = [s.clip for s in track.clip_slots if s.has_clip and s.clip.name == name]
    require(len(clips) == 1, name + " · clip absent, renommé ou dupliqué.")
    clip = clips[0]
    require(clip.is_midi_clip and not clip.is_recording, name + " · clip indisponible.")
    require(clip.looping and abs(clip.loop_start) < .0005 and
            abs(clip.start_marker) < .0005 and abs(clip.loop_end - 4 * p["bars"]) < .0005,
            name + " · restaure la boucle originale depuis 1.1.1 avant la comparaison.")
    if lane.get("ref"):
        require(lane["ref"] == [identity(track), identity(clip)],
                name + " · objet remplacé, reconnecte après vérification.")
    return track, clip


def read_notes(clip, bars):
    notes = clip.get_notes_extended(0, 128, 0.0, float(bars * 4))
    require(len(notes) <= 4096, "Plus de 4096 notes sur une piste.")
    return sorted([[min(bars * BAR - 1, round(n.start_time * PPQ)), int(n.pitch),
                    max(1, round(n.duration * PPQ)), round(n.velocity), int(n.mute),
                    round(n.probability * 1000), round(n.velocity_deviation), round(n.release_velocity)]
                   for n in notes])


def write_notes(clip, rows, bars):
    specs = []
    for start, pitch, duration, velocity, mute, chance, deviation, release in rows:
        require(0 <= start < bars * BAR and 0 <= pitch <= 127 and 1 <= duration <= 64 * BAR
                and 1 <= velocity <= 127 and 0 <= chance <= 1000, "Note hors limites.")
        specs.append(Live.Clip.MidiNoteSpecification(
            pitch=pitch, start_time=start / PPQ, duration=duration / PPQ, velocity=velocity,
            mute=bool(mute), probability=chance / 1000, velocity_deviation=deviation,
            release_velocity=release))
    if specs:
        clip.add_new_notes(tuple(specs))


def devices(container, prefix="", path="", depth=0):
    if depth > 6:
        return
    for i, dev in enumerate(container.devices):
        key = path + str(i)
        title = prefix + dev.name
        yield key, title, dev
        if dev.can_have_chains:
            for j, chain in enumerate(dev.chains):
                yield from devices(chain, title + " › " + chain.name + " › ",
                                   key + "." + str(j) + ".", depth + 1)


def controls(track):
    mixer = track.mixer_device
    yield "mix", "Mix · piste", mixer, [mixer.volume, mixer.panning] + list(mixer.sends)
    for path, title, dev in devices(track):
        yield path, title, dev, list(dev.parameters)


def drum_pads(track):
    """Report the actual MIDI map, including non-GM kits."""
    for device in track.devices:
        if device.can_have_drum_pads:
            return [[pad.note, pad.name] for pad in device.drum_pads if pad.chains]
    return None


def rack(track, clip, path):
    choices = []
    knobs = []
    for key, name, dev, params in controls(track):
        choices.append(dict(path=key, name=name, id=identity(dev)))
        if key != path:
            continue
        for i, knob in enumerate(params):
            try:
                value = float(knob.value)
                a, b = float(knob.min), float(knob.max)
                if not all(math.isfinite(v) for v in (value, a, b)):
                    continue
                try:
                    text = knob.str_for_value(value)
                except Exception:
                    text = str(round(value, 4))
                try:
                    env = clip.automation_envelope(knob) is not None
                except Exception:
                    env = False
                knobs.append(dict(index=i, name=knob.name, id=identity(knob), value=value,
                                  min=a, max=b, text=text, enabled=knob.is_enabled and a < b,
                                  steps=knob.is_quantized, envelope=env,
                                  automated=int(knob.automation_state) != 0))
            except Exception:
                continue
    return dict(devices=choices, knobs=knobs)


def parameter(track, target):
    for key, _, dev, params in controls(track):
        if key == target["path"] and identity(dev) == target["device"]:
            i = target["index"]
            if 0 <= i < len(params) and identity(params[i]) == target["id"]:
                knob = params[i]
                require(knob.max > knob.min, "Paramètre fixe.")
                return knob
    raise ValueError("La chaîne a changé. Relis les appareils.")


def sample(clip, knob, bars):
    envelope = clip.automation_envelope(knob)
    scale = knob.max - knob.min
    # Live returns the left limit exactly on a step. Read one tick inside.
    return [round(((envelope.value_at_time(i / 4.0 + 1 / PPQ) if envelope is not None else knob.value)
                   - knob.min) / scale, 5) for i in range(bars * 16)]


def write_curve(clip, knob, curve, bars):
    require(len(curve) == bars * 16 and all(0 <= v <= 1 for v in curve), "Courbe invalide.")
    if clip.automation_envelope(knob) is not None:
        clip.clear_envelope(knob)
    envelope = clip.create_automation_envelope(knob)
    for i, v in enumerate(curve):
        raw = knob.min + v * (knob.max - knob.min)
        envelope.insert_step(i / 4.0, .25, round(raw) if knob.is_quantized else raw)


def library(p):
    category, query = p["category"], p["query"].lower()
    require(category in ("instruments", "audio_effects", "midi_effects", "sounds",
                         "drums", "max_for_live", "plugins", "user_library"), "Famille inconnue.")
    browser = Live.Application.get_application().browser
    root = getattr(browser, category, None)
    require(root is not None, "Famille indisponible dans cette version de Live.")
    _library.clear()
    results, stack, budget = [], [(root, 0, "")], 5000
    while stack and budget > 0 and len(results) < 100:
        node, depth, prefix = stack.pop(0)
        for item in node.children:
            budget -= 1
            if budget < 0 or len(results) >= 100:
                break
            name = item.name
            if item.is_loadable and query in name.lower():
                if category in ("sounds", "drums", "user_library", "max_for_live"):
                    if not name.lower().endswith((".adg", ".adv", ".amxd")):
                        continue
                token = uuid.uuid4().hex
                _library[token] = (item, category)
                results.append(dict(id=token, name=prefix + name))
            if depth < 5 and (item.is_folder or (query and depth < 2)):
                stack.append((item, depth + 1, prefix + name + " › "))
    return dict(items=results, limited=bool(stack or budget <= 0 or len(results) == 100))


def load(song, track, p):
    idle(song)
    require(p["token"] in _library, "Relance la recherche de timbre.")
    item, family = _library[p["token"]]
    if p.get("empty"):
        require(not track.devices, "Une chaîne est déjà présente sur cette piste.")
    browser = Live.Application.get_application().browser
    require(not getattr(browser, "hotswap_target", None), "Quitte le remplacement à chaud dans Live.")
    if family not in ("audio_effects", "midi_effects"):
        require(not any(d.type == Live.Device.DeviceType.instrument for d in track.devices),
                "Cette piste a déjà un instrument. Pour le remplacer, utilise Live.")
    previous = song.view.selected_track
    try:
        song.view.selected_track = track
        browser.load_item(item)
    finally:
        if track.arm:
            track.arm = False
        song.view.selected_track = previous
    return dict(loaded=item.name, devices=[d.name for d in track.devices])


def create(song, p, linked_lanes):
    idle(song)
    lanes, bars = p["lanes"], p["bars"]
    slot = 0
    if linked_lanes:
        free = [i for i in range(len(song.scenes))
                if all(not t.clip_slots[i].has_clip for t, _ in linked_lanes)]
        require(free, "Ajoute une scène vide dans Live pour conserver les anciennes versions.")
        slot = free[0]
        for lane, (track, clip) in zip(lanes, linked_lanes):
            require(read_notes(clip, bars) == lane["expected"],
                    lane["name"] + " a changé dans Live. Compare à nouveau.")
            if lane.get("curve"):
                knob = parameter(track, lane["target"])
                require(sample(clip, knob, bars) == lane["sample"], "Courbe modifiée. Relis-la.")
    else:
        require(not any(t.name.startswith("Tripu " + p["key"] + " ") for t in song.tracks),
                "Cette liaison existe déjà.")
    previous = song.view.selected_track
    song.begin_undo_step()
    try:
        for i, lane in enumerate(lanes):
            if linked_lanes:
                track, source = linked_lanes[i]
                dest = track.clip_slots[slot]
                require(not dest.has_clip, "Emplacement déjà occupé.")
                source.canonical_parent.duplicate_clip_to(dest)
                clip = dest.clip
                require(clip != source, "Impossible de dupliquer le clip.")
                changes = set(lane["changes"])
                if changes:
                    for bar in changes:
                        clip.remove_notes_extended(0, 128, 4.0 * bar, 4.0)
                    write_notes(clip, [n for n in lane["notes"] if n[0] // BAR in changes], bars)
                if lane.get("curve"):
                    write_curve(clip, parameter(track, lane["target"]), lane["curve"], bars)
            else:
                song.create_midi_track(-1)
                track = song.tracks[-1]
                track.name = "Tripu " + p["key"] + " " + lane["name"]
                if track.arm:
                    track.arm = False
                track.mute = lane["mute"]
                track.mixer_device.volume.value = .65
                dest = track.clip_slots[slot]
                dest.create_clip(bars * 4.0)
                clip = dest.clip
                write_notes(clip, lane["notes"], bars)
            clip.name = track.name + " v" + str(p["next"])
    finally:
        song.view.selected_track = previous
        song.end_undo_step()
    return dict(slot=slot)


def arrange(song, p):
    """Append independent tracks in Arrangement, grouped in one undo step."""
    idle(song)
    bars, lanes, names = p["bars"], p["lanes"], p["sections"]
    require(bars in (64, 128, 256) and len(names) == bars // 8 and
            0 < len(lanes) <= 24 and 40 <= p["bpm"] <= 240 and
            re.fullmatch("[a-f0-9]{8}", p["key"]), "Forme non reconnue.")
    require(sum(len(l["notes"]) for l in lanes) <= 32000, "Trop de notes.")
    blocks = []
    for lane in lanes:
        require(re.fullmatch("[a-z][a-z0-9]{0,47}", lane["name"]), "Nom de voix incorrect.")
        groups = {}
        for n in lane["notes"]:
            require(len(n) == 8 and 0 <= n[0] < bars*BAR and 0 <= n[1] <= 127
                    and 0 < n[2] <= BAR*8 and 1 <= n[3] <= 127, "Note invalide.")
            index, local = divmod(n[0], BAR*8)
            groups.setdefault(index, []).append([local] + n[1:])
        blocks.append(groups)
    first = len(song.tracks)
    before = song.view.selected_track
    written, verified, missing = 0, 0, []
    song.begin_undo_step()
    try:
        if p.get("followTempo"):
            song.tempo = float(p["bpm"])
        for lane, groups in zip(lanes, blocks):
            song.create_midi_track(-1)
            track = song.tracks[-1]
            track.name = "Tripu " + p["key"] + " " + lane["name"]
            track.mixer_device.volume.value = .52
            if track.arm:
                track.arm = False
            for j, rows in sorted(groups.items()):
                start = float(j*32)
                clip = track.create_midi_clip(start, 32.0)
                if clip is None:
                    clip = next(c for c in track.arrangement_clips if abs(c.start_time-start) < .0005)
                clip.looping = False
                clip.name = names[j] + " · " + lane["name"]
                write_notes(clip, rows, 8)
                written += 1
                verified += len(read_notes(clip, 8))
        if p.get("equip"):
            cache = {}
            for i, lane in enumerate(lanes):
                track = song.tracks[first + i]
                key = re.sub(r"\d+$", "", lane["name"])
                drums = key in ("kick","snare","clap","hat","open","rim","tom","conga","riser","cow")
                query = ("909 Core Kit" if drums else "Sub Sine Bass" if key == "bass" else
                         "Acid Bass" if key == "acid" else "Analog Slow Sweep Pad" if key in
                         ("pad","haze","satin","dub") else "FM Basic Pluck")
                try:
                    if query not in cache:
                        entries = library(dict(category="drums" if drums else "instruments", query=query))["items"]
                        item = next(v for v in entries if v["name"].endswith(query + (".adg" if drums else ".adv")))
                        cache[query] = _library[item["id"]]
                    tok = uuid.uuid4().hex
                    _library[tok] = cache[query]
                    load(song, track, dict(token=tok, empty=True))
                    if not track.devices:
                        missing.append(lane["name"])
                except Exception:
                    missing.append(lane["name"])
    finally:
        song.view.selected_track = before
        song.end_undo_step()
    try:
        Live.Application.get_application().view.show_view("Arranger")
    except Exception:
        pass
    return dict(tracks=len(lanes), clips=written, notes=verified, tempo=song.tempo, missing=missing)


def capture(song, p):
    """Read MIDI from any Set, without relying on Tripudium track labels."""
    scene = p["scene"]
    require(type(scene) is int and -1 <= scene < len(song.scenes), "Scène absente.")
    lanes = []
    count = 0
    for track in song.tracks:
        if not track.has_midi_input:
            continue
        if scene == -1:
            clips = track.arrangement_clips
        else:
            slot = track.clip_slots[scene]
            clips = [slot.clip] if slot.has_clip else []
        rows = []
        for clip in clips:
            if not clip.is_midi_clip or clip.is_recording or clip.muted:
                continue
            a, b = clip.loop_start, clip.loop_end
            offset = clip.start_marker
            start = max(0., clip.start_time) if scene == -1 else 0.
            length = clip.end_time - clip.start_time if scene == -1 else clip.length
            if length <= 0 or (clip.looping and b <= a):
                continue
            lo = min(a, offset)
            span = b - lo if clip.looping else offset + length - lo
            if span <= 0:
                continue
            for note in clip.get_notes_extended(0, 128, lo, span):
                if note.mute or note.probability <= 0:
                    continue
                at = note.start_time - offset
                if at < 0 and clip.looping and note.start_time >= a:
                    at += math.ceil(-at / (b-a)) * (b-a)
                while 0 <= at < length - 0.00001:
                    count += 1
                    require(count <= 32000, "Exporte le passage en MIDI pour ce grand Set.")
                    rows.append([round((start+at)*PPQ), int(note.pitch),
                                 max(1, round(min(length-at, note.duration)*PPQ)), round(note.velocity)])
                    if not clip.looping or note.start_time < a:
                        break
                    at += b-a
        if rows:
            lanes.append(dict(name=track.name[:90], drum=drum_pads(track) is not None, notes=sorted(rows)))
    return dict(lanes=lanes, bpm=song.tempo)


def run(song, p):
    op = p["op"]
    sid = _get_session_instance_id(song)
    if op == "hello":
        return dict(protocol=VERSION, session=sid, tempo=song.tempo,
                    names=[t.name for t in song.tracks if t.name.startswith("Tripu ")])
    require(p["session"] == sid, "Set remplacé. Reconnecte l’atelier.")
    if op == "library":
        return library(p)
    require(song.signature_numerator == 4 and song.signature_denominator == 4,
            "L’atelier utilise une grille de quatre temps.")
    if op == "arrange":
        return arrange(song, p)
    if op == "capture":
        return capture(song, p)
    require(re.fullmatch("[a-f0-9]{8}", p["key"]) and 1 <= p["bars"] <= 16
            and 1 <= len(p["lanes"]) <= 24
            and all(re.fullmatch("[a-z][a-z0-9]{0,47}", l["name"]) for l in p["lanes"]),
            "Liaison incorrecte.")
    pairs = [] if op == "create" else [linked(song, p, lane) for lane in p["lanes"]]
    if op == "tempo":
        idle(song)
        require(40 <= p["bpm"] <= 240, "Tempo invalide.")
        song.tempo = float(p["bpm"])
        return dict(tempo=song.tempo)
    if op in ("create", "version"):
        return create(song, p, pairs)
    if op == "read":
        result = []
        for track, clip in pairs:
            result.append(dict(ref=[identity(track), identity(clip)], notes=read_notes(clip, p["bars"]),
                               devices=[d.name for d in track.devices], mute=track.mute, pads=drum_pads(track),
                               slot=list(track.clip_slots).index(clip.canonical_parent),
                               playing=clip.is_playing))
        return dict(lanes=result, tempo=song.tempo)
    if op in ("play", "stop"):
        require(not (song.record_mode or song.session_record), "Enregistrement actif.")
        for track, clip in pairs:
            require(not track.arm, "Piste armée.")
            if op == "play":
                require(track.playing_slot_index in (-1, list(track.clip_slots).index(clip.canonical_parent))
                        and not track.arrangement_clips, "Autre lecture sur la piste.")
        for _, clip in pairs:
            if op == "play":
                clip.fire()
            elif clip.is_playing or clip.is_triggered:
                clip.stop()
        return dict(playing=op == "play")
    track, clip = pairs[0]
    if op == "load":
        return load(song, track, p)
    if op == "rack":
        return rack(track, clip, p["path"])
    knob = parameter(track, p["target"])
    if op == "sample":
        return dict(values=sample(clip, knob, p["bars"]))
    require(op == "turn" and knob.is_enabled and not int(knob.automation_state)
            and clip.automation_envelope(knob) is None and not song.session_record
            and not song.record_mode and not track.arm,
            "Paramètre automatisé, verrouillé ou enregistrement actif.")
    value = p["value"]
    require(math.isfinite(value) and knob.min <= value <= knob.max, "Réglage hors limites.")
    knob.value = round(value) if knob.is_quantized else value
    return dict(value=knob.value)


@register("tripudium_studio")
def tripudium_studio(song, params):
    try:
        return run(song, params)
    except ValueError as exc:
        return dict(problem=str(exc))
    except Exception as exc:
        return dict(problem="Live · " + type(exc).__name__ + " · " + str(exc)[:180])
