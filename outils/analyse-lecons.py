"""Mesure un atelier MIDI local sans en extraire les fichiers ni les envoyer.
Dépendances facultatives du laboratoire uniquement : mido, numpy, soundfile.
"""
import argparse
import hashlib
import io
import json
from collections import defaultdict, deque
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

import mido
import numpy as np
import soundfile as sf


def sequence(blob):
    song = mido.MidiFile(file=io.BytesIO(blob))
    ppq = song.ticks_per_beat
    tempos = {m.tempo for track in song.tracks for m in track if m.type == 'set_tempo'}
    if len(tempos) != 1 or ppq <= 0 or song.type == 2:
        raise ValueError("Atelier prévu pour des mesures synchrones à tempo fixe")
    tempo, = tempos
    ms = tempo / 1000 / ppq
    voices, markers, end = [], [], 0
    for track in song.tracks:
        tick = 0
        events = []
        active = defaultdict(deque)
        for message in track:
            tick += message.time
            if message.type == 'marker':
                markers.append([1 + tick / (ppq * 4), message.text])
            if message.type == 'time_signature' and (message.numerator, message.denominator) != (4, 4):
                raise ValueError("Seul le 4/4 est traité ici")
            if message.type not in ('note_on', 'note_off'):
                continue
            key = (message.channel, message.note)
            if message.type == 'note_on' and message.velocity:
                active[key].append((tick, message.velocity))
            else:
                t, v = active[key].popleft()
                events.append([t, tick - t, message.note, v])
        if any(active.values()):
            raise ValueError("Note sans fin")
        end = max(end, tick)
        if not events:
            continue
        events.sort()
        start, length, pitch, velocity = np.array(events).T
        residual = (start - np.rint(start * 4 / ppq) * (ppq / 4)) * ms
        def bounds(a):
            return [round(float(f(a)), 3) for f in (np.min, np.median, np.max)]
        voices.append(dict(piste=track.name, nombre=len(events), notes=np.unique(pitch).tolist(),
                           vitesse=bounds(velocity), dureeMs=bounds(length * ms), decalageMs=bounds(residual),
                           evenements=events))
    return dict(ppq=ppq, bpm=round(60_000_000 / tempo, 4), mesures=end / (ppq * 4),
                chapitres=markers, voix=voices)


def audio(blob):
    x, rate = sf.read(io.BytesIO(blob), always_2d=True, dtype='float64')
    if not np.isfinite(x).all() or len(x) < 2:
        raise ValueError('Audio non valide')
    def db(x):
        return round(float(20 * np.log10(max(1e-12, x))), 2)
    energy = (np.abs(np.fft.rfft(x * np.hanning(len(x))[:, None], axis=0)) ** 2).sum(axis=1)
    freq = np.fft.rfftfreq(len(x), d=1/rate)
    rms = np.sqrt((x*x).mean())
    mono = x.mean(axis=1)
    return dict(hz=rate, canaux=x.shape[1], echantillons=len(x), secondes=round(len(x)/rate, 6),
                picDbfs=db(abs(x).max()), rmsDbfs=db(rms),
                sommeMonoDb=db(np.sqrt(np.mean(mono*mono))/max(1e-12, rms)),
                maximumSpectralHz=round(float(freq[energy.argmax()]), 2),
                part35a190=round(float(energy[(freq >= 35) & (freq <= 190)].sum()/max(1e-15, energy.sum())), 3))


def analyse(source):
    with ZipFile(source) as archive:
        files = [f for f in archive.infolist() if not f.is_dir() and not f.filename.startswith('__MACOSX/')]
        if sum(f.file_size for f in files) > 64 * 1024**2 or len(files) > 500:
            raise ValueError("Atelier trop volumineux")
        data = dict(archive=source.name, sha256=hashlib.sha256(source.read_bytes()).hexdigest(),
                    format="Les événements donnent départ et durée en ticks, note MIDI puis vélocité. "
                           "Les triplets donnent le minimum, la médiane et le maximum. "
                           "Les écarts sont mesurés par rapport à la double croche la plus proche.",
                    midi={}, audio={}, documents=[])
        for item in files:
            path = PurePosixPath(item.filename)
            key = '/'.join(path.parts[1:]) if len(path.parts) >= 2 else path.name
            blob = archive.read(item)
            if key in data['midi'] or key in data['audio']:
                raise ValueError('Deux entrées identiques')
            if path.suffix.lower() == '.mid':
                data['midi'][key] = sequence(blob)
            elif path.suffix.lower() == '.wav':
                data['audio'][key] = audio(blob)
            elif path.suffix.lower() == '.txt':
                data['documents'].append(key)
    return data


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('rapport_prive', type=Path)
    args = parser.parse_args()
    result = analyse(args.archive)
    if args.rapport_prive.resolve() == args.archive.resolve():
        parser.error("Choisir un fichier de rapport séparé")
    args.rapport_prive.write_text(json.dumps(result, ensure_ascii=False), encoding='utf-8')
    print(len(result['midi']), 'MIDI,', len(result['audio']), 'WAV,', len(result['documents']), 'documents')
