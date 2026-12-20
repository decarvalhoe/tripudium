"""Local Live 12.4 Suite projects from Tripudium scores. No device binary or
library asset ships here. Use only your own installed Core Library, offline.
"""
import argparse
import copy
import functools
import gzip
import json
import re
from pathlib import Path
from xml.etree import ElementTree as ET

BAR = 3840
ROOT = None


def read(rel):
    file = (ROOT / rel).resolve()
    if not file.is_relative_to(ROOT):
        raise ValueError('Chemin hors bibliothèque')
    with gzip.open(file, 'rb') as stream:
        data = stream.read(32_000_001)
    if len(data) > 32_000_000 or b'<!DOCTYPE' in data or b'<!ENTITY' in data:
        raise ValueError('Modèle non accepté')
    node = ET.fromstring(data)
    if node.tag != 'Ableton' or not node.get('MinorVersion', '').startswith('12.'):
        raise ValueError('Bibliothèque Live 12 requise')
    return node


def get(parent, path):
    return parent.find(path).get('Value')


def put(parent, path, value):
    parent.find(path).set('Value', str(value))


def clean(parent, tag):
    for group in parent.findall('.//' + tag + '/..'):
        for child in group.findall(tag):
            group.remove(child)


@functools.lru_cache(None)
def templates():
    project = read('Templates/Quick Start Beat.als')
    live = project.find('LiveSet')
    tracks = live.find('Tracks')
    track = tracks.findall('MidiTrack')[2]
    clip = live.find('.//MidiClip')
    for child in list(tracks):
        if child.tag != 'ReturnTrack':
            tracks.remove(child)
    track.find('DeviceChain/DeviceChain/Devices').clear()
    clean(track, 'MidiClip')
    track.find('AutomationEnvelopes/Envelopes').clear()
    for tag in ('KeyTracks', 'PerNoteEventStore', 'NoteProbabilityGroups'):
        clip.find('Notes/' + tag).clear()
    clip.find('Envelopes/Envelopes').clear()
    put(live, 'SelectedDocumentViewInMainWindow', 0)
    put(live, 'Transport/LoopOn', 'false')
    put(live, 'Transport/LoopStart', 0)
    put(live, 'Transport/CurrentTime', 0)
    live.find('Locators/Locators').clear()
    # Keep stock effect settings, without references to the factory editor's history.
    for ref in live.findall('.//LastPresetRef'):
        ref.clear()
    for ref in live.findall('.//FileRef'):
        put(ref, 'Path', '')
        put(ref, 'RelativePath', '')
    if any(t.tag in ('PluginDevice', 'MxDeviceMidiEffect', 'MxDeviceAudioEffect', 'MxDeviceInstrument',
                     'MidiClip', 'AudioClip') for t in project.iter()):
        raise ValueError('Le modèle contient des appareils ou clips inattendus')
    return project, track, clip


@functools.lru_cache(None)
def preset(title):
    files = [p for p in (ROOT / 'Devices/Instruments').glob('*/*/*.adv') if p.stem == title]
    if not files:
        raise ValueError('Préréglage manquant · ' + title)
    dev = read(files[0].relative_to(ROOT))[0]
    if dev.tag not in ('Drift', 'Operator', 'LoungeLizard', 'UltraAnalog'):
        raise ValueError('Instrument inattendu · ' + title)
    put(dev, 'UserName', title)
    return dev


@functools.lru_cache(None)
def kit(number):
    rack = read('Racks/Drum Racks/Drum Machines/' + number + ' Core Kit.adg')
    return rack.findall('.//OriginalSimpler')


def instrument(song, lane):
    k, role = lane['kind'], lane['role']
    n = song['seed']
    if role == 'drums':
        number = '808' if k in ('conga', 'cow') or (n % 3 == 0 and song['bpm'] < 138) else '909'
        pos = {'kick': 0, 'rim': 1, 'snare': 2, 'clap': 3, 'hat': 6, 'tom': 9,
               'open': 11 if number == '909' else 10, 'cow': 14, 'conga': 5, 'riser': 13}
        dev = copy.deepcopy(kit(number)[pos[k]])
        pitch = lane['notes'][0][1]
        for part in dev.findall('.//MultiSamplePart'):
            put(part, 'RootKey', pitch)
            for limit in part.find('KeyRange'):
                limit.set('Value', str(pitch))
    else:
        if k == 'acid':
            choices = ['Acid Bass']
        elif role == 'bass':
            choices = ['Sub Sine Bass', 'Deep Bass', 'Dub Techno Bass', 'Sub Clicky Bass']
        elif k in ('tine', 'keys', 'felt', 'clav'):
            choices = ['E-Piano MKI Mellow', 'E-Piano MKII Bright']
        elif k in ('stab', 'prism', 'chank'):
            choices = ['Big Floor Stab', 'FM Four Pluck']
        elif role == 'chords':
            choices = ['Bloom Pad', 'Analog Slow Sweep Pad', 'Foglie Pad', 'Gentle Pulse Pad']
        elif k in ('reed', 'lead', 'brass', 'vowel', 'aerial', 'cipher'):
            choices = ['Hubus Lead', 'Kentucky Lead', 'Euphoria Lead']
        else:
            choices = ['FM Basic Pluck', 'Chirp Pluck', 'FM Koto', 'Glacial Tolerance']
        dev = copy.deepcopy(preset(choices[(n + sum(map(ord, k))) % len(choices)]))
    dev.set('Id', '0')
    put(dev, 'IsExpanded', 'true')
    # The device already contains the settings. Shed the factory author’s
    # preset history. Only samples in this installation are needed.
    for group in dev.findall('.//LastPresetRef'):
        group.clear()
    for ref in dev.findall('.//FileRef'):
        rel = get(ref, 'RelativePath')
        if not rel:
            put(ref, 'Path', '')
            continue
        if Path(rel).suffix.lower() in ('.adv', '.adg'):
            put(ref, 'Path', '')
            put(ref, 'RelativePath', '')
            continue
        path = (ROOT / rel).resolve()
        if not path.is_relative_to(ROOT) or path.suffix.lower() not in ('.wav', '.aif', '.aiff', '.adv', '.adg'):
            raise ValueError('Référence non locale')
        if path.suffix.lower() in ('.wav', '.aif', '.aiff') and not path.is_file():
            raise ValueError('Échantillon absent · ' + path.name)
        put(ref, 'Path', path.as_posix() if path.exists() else '')
    return dev


def make_clip(template, section, index, rows, color):
    clip = copy.deepcopy(template)
    beat = section['start'] * 4
    clip.set('Id', str(index))
    clip.set('Time', str(beat))
    for path, value in [('Name', section['label']), ('Color', color), ('CurrentStart', beat),
                        ('CurrentEnd', beat + 32), ('Loop/LoopStart', 0), ('Loop/LoopEnd', 32),
                        ('Loop/StartRelative', 0), ('Loop/LoopOn', 'false'), ('Loop/OutMarker', 32),
                        ('Loop/HiddenLoopStart', 0), ('Loop/HiddenLoopEnd', 32), ('Disabled', 'false')]:
        put(clip, path, value)
    keytracks = clip.find('Notes/KeyTracks')
    keys = {}
    for i, (tick, pitch, dur, velocity, *_) in enumerate(rows):
        if pitch not in keys:
            key = ET.SubElement(keytracks, 'KeyTrack', Id=str(len(keys)))
            keys[pitch] = ET.SubElement(key, 'Notes')
            ET.SubElement(key, 'MidiKey', Value=str(pitch))
        ET.SubElement(keys[pitch], 'MidiNoteEvent', Time=str((tick - beat * 960) / 960),
                      Duration=str(dur / 960), Velocity=str(velocity), OffVelocity='64', NoteId=str(i + 1))
    put(clip, 'Notes/NoteIdGenerator/NextId', len(rows) + 1)
    return clip


def build(song):
    project, track, clip = templates()
    document = copy.deepcopy(project)
    live = document.find('LiveSet')
    bpm = song['bpm']
    put(live, 'MainTrack/DeviceChain/Mixer/Tempo/Manual', bpm)
    put(live, 'Transport/LoopLength', song['bars'] * 4)
    for e in live.findall('MainTrack/AutomationEnvelopes/Envelopes/AutomationEnvelope'):
        if get(e, 'EnvelopeTarget/PointeeId') == live.find('MainTrack/DeviceChain/Mixer/Tempo/AutomationTarget').get('Id'):
            for f in e.findall('Automation/Events/FloatEvent'):
                f.set('Value', str(bpm))
    for i, s in enumerate(song['sections']):
        marker = ET.SubElement(live.find('Locators/Locators'), 'Locator', Id=str(i))
        for name, val in [('LomId', 0), ('Time', s['start']*4), ('Name', s['label']), ('Annotation', ''), ('IsSongStart', 'false')]:
            ET.SubElement(marker, name, Value=str(val))
    ptr = int(get(live, 'NextPointeeId')) + 1
    total = 0
    for i, lane in enumerate(song['lanes']):
        part = copy.deepcopy(track)
        part.set('Id', str(100 + i))
        put(part, 'ReWireDeviceMidiTargetId', i)
        for name in ['UserName', 'EffectiveName']:
            put(part, 'Name/' + name, lane['name'])
        put(part, 'IsContentSelectedInDocument', str(i == 0).lower())
        base = {'bass': 12, 'chords': 35, 'lead': 53, 'drums': 19}[lane['role']]
        put(part, 'Color', base)
        mix = part.find('DeviceChain/Mixer')
        put(mix, 'Volume/Manual', .68 if lane['kind'] == 'kick' else
            {'bass': .56, 'chords': .39, 'lead': .46, 'drums': .51}[lane['role']])
        put(mix, 'Pan/Manual', 0)
        put(mix, 'Speaker/Manual', 'true')
        for m in mix.findall('Sends/TrackSendHolder/Send/Manual'):
            m.set('Value', '0')
        part.find('DeviceChain/DeviceChain/Devices').append(instrument(song, lane))
        for node in part.iter():
            if 'Id' in node.attrib and (node.tag == 'Pointee' or node.tag.endswith('Target') or
                                        node.tag.startswith('ControllerTargets.')):
                node.set('Id', str(ptr))
                ptr += 1
        timeline = part.find('DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events')
        for j, section in enumerate(song['sections']):
            rows = [n for n in lane['notes'] if n[0] // (BAR*8) == j]
            if rows:
                timeline.append(make_clip(clip, section, j, rows, base + (j % 3)))
                total += len(rows)
        live.find('Tracks').insert(i, part)
    put(live, 'NextPointeeId', ptr)
    ids = [node.get('Id') for node in live.iter() if 'Id' in node.attrib and
           (node.tag == 'Pointee' or node.tag.endswith('Target') or node.tag.startswith('ControllerTargets.'))]
    if len(set(ids)) != len(ids) or not all(n.get('Value') in ids for n in live.iter('PointeeId')):
        raise ValueError('Référence de modulation invalide')
    if total != sum(len(l['notes']) for l in song['lanes']):
        raise ValueError('Partition incomplète')
    return gzip.compress(ET.tostring(document, encoding='UTF-8', xml_declaration=True), compresslevel=3, mtime=0)


def main():
    global ROOT
    parser = argparse.ArgumentParser()
    parser.add_argument('scores', type=Path)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--core', type=Path, required=True)
    args = parser.parse_args()
    ROOT = args.core.resolve(strict=True)
    files = sorted(args.scores.glob('*.json'))
    args.folder.mkdir(parents=True, exist_ok=True)
    for i, file in enumerate(files):
        item = json.loads(file.read_text(encoding='utf-8'))
        style = item['style']
        if not re.fullmatch('[A-Za-z0-9]+', style):
            raise ValueError('Niche inconnue')
        label = item.get('folder') or style
        if not re.fullmatch(r'[\w .-]+', label) or label.startswith('.'):
            raise ValueError('Nom de répertoire incorrect')
        folder = args.folder / label
        folder.mkdir(exist_ok=True)
        dest = folder / (file.stem + '.als')
        data = build(item)
        with dest.open('xb') as out:
            out.write(data)
        if i % 25 == 0:
            print(i + 1, file.stem, len(data), flush=True)
    print(len(files), 'projets Ableton créés')


if __name__ == '__main__':
    main()
