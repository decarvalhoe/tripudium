"""Offline Live Object Model double. Does not start Live or load user projects."""
import importlib.util
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace as Obj

sys.modules['Live'] = Obj(Clip=Obj(MidiNoteSpecification=Obj))
sys.modules['studio.router'] = Obj(register=lambda name: lambda fn: fn)
sys.modules['studio.transport'] = Obj(_get_session_instance_id=lambda song: song.identity)
spec = importlib.util.spec_from_file_location('studio.tripudium_studio',
                                              Path(__file__).resolve().parents[1] / 'src/tripudium_studio.py')
studio = importlib.util.module_from_spec(spec)
spec.loader.exec_module(studio)


class Clip:
    is_midi_clip = True
    muted = is_recording = False
    start_marker = loop_start = 0
    looping = True

    def __init__(self, start, length):
        self.start_time = start
        self.end_time = start + length
        self.length = self.loop_end = length
        self.notes = []

    def add_new_notes(self, notes):
        self.notes.extend(notes)

    def get_notes_extended(self, low, count, start, span):
        return [n for n in self.notes if start <= n.start_time < start + span]


class Track:
    can_be_armed = has_midi_input = True
    arm = False
    devices = []

    def __init__(self):
        self.arrangement_clips = []
        self.mixer_device = Obj(volume=Obj(value=1))
        self.name = "Independent"

    def create_midi_clip(self, start, length):
        clip = Clip(start, length)
        self.arrangement_clips.append(clip)
        return clip


class Song:
    identity = 'id'
    is_playing = record_mode = session_record = False
    signature_numerator = signature_denominator = 4
    tempo = 120
    undo = 0
    scenes = [object()]

    def __init__(self):
        self.tracks = [Track()]
        self.view = Obj(selected_track=self.tracks[0])

    def create_midi_track(self, target):
        assert target == -1
        self.tracks.append(Track())

    def begin_undo_step(self):
        self.undo += 1

    def end_undo_step(self):
        self.undo -= 1


class TestCase(unittest.TestCase):
    def test_roundtrip(self):
        song = Song()
        present = song.tracks[0]
        notes = [[t, 55, 336, 88, 0, 1000, 0, 64] for t in (30, 32*960, 63*3840+615)]
        request = dict(op='arrange', session='id', lanes=[dict(name='wire', notes=notes)],
                       key='3db51eea', bpm=149, bars=64, sections=['Part'] * 8)
        song.is_playing = True
        with self.assertRaises(ValueError):
            studio.run(song, request)
        self.assertEqual(len(song.tracks), 1)
        song.is_playing = False
        result = studio.run(song, request)
        self.assertEqual((result['clips'], result['notes'], song.tempo, song.undo), (3, 3, 120, 0))
        self.assertIs(song.view.selected_track, present)
        read = dict(session='id', op='capture', scene=-1)
        self.assertEqual(studio.run(song, read)['lanes'][0]['notes'], [n[:4] for n in notes])
        track = song.tracks[1]
        track.name = 'Ma mélodie'
        track.arrangement_clips[-1].notes[0].pitch = 67
        self.assertEqual(studio.run(song, read)['lanes'][0]['notes'][-1][1], 67)
        song.identity = 'new'
        with self.assertRaises(ValueError):
            studio.run(song, read)

    def test_loops(self):
        song = Song()
        clip = song.tracks[0].create_midi_clip(12, 8)
        clip.start_marker, clip.loop_start, clip.loop_end = 1.5, 1, 3
        studio.write_notes(clip, [[1920, 66, 240, 103, 0, 1000, 0, 64]], 2)
        read = studio.run(song, dict(session='id', op='capture', scene=-1))
        self.assertEqual([n[0] for n in read['lanes'][0]['notes']], [12000, 13920, 15840, 17760])


if __name__ == '__main__':
    unittest.main()
