"""Offline checks. Run with Tripudium.cmd --test, without creating senders."""

import json
import struct
import unittest
from unittest.mock import patch
import zlib

import bridge


class BridgeTests(unittest.TestCase):
    def test_only_local_html_provides_pairing(self):
        server = bridge.Bridge()
        self.assertNotIn(server.code, server.html)
        self.assertIn("uv=v", bridge.shader(server.html, "VERT"))
        self.assertIn("#version 330 core", bridge.shader(server.html, "FRAG"))

    def test_protocol_and_settings(self):
        start = dict(version=1, width=1920, height=1080, fps=30, name="Tripudium", spout=True, ndi=True)
        self.assertEqual(bridge.config(start), (1920, 1080, 30, "Tripudium", True, True))
        for invalid in (dict(version=2), dict(width=99999), dict(fps=0), dict(name=""),
                        dict(spout=False, ndi=False), dict(ndi="no")):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                bridge.config({**start, **invalid})

    def test_frame_rejects_wrong_dimensions_and_non_finite_values(self):
        frame = {k: [0] * n for k, n in bridge.VECTORS.items()}
        frame.update({k: low for k, (low, high) in bridge.SCALARS.items()})
        frame.update({k: False for k in bridge.FLAGS})
        frame.update(mode=0, prevMode=2, turn=0)
        self.assertEqual(bridge.validate_frame(frame), frame)
        for invalid in (dict(T=float("nan")), dict(amp=[1, 1]), dict(H=[0] * 8),
                        dict(black="true"), dict(mode=99)):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                bridge.validate_frame({**frame, **invalid})

    def test_frame_from_before_the_code_picture(self):
        frame = {k: [0] * n for k, n in bridge.VECTORS.items() if k not in bridge.CODE}
        frame.update({k: low for k, (low, high) in bridge.SCALARS.items()})
        frame.update({k: False for k in bridge.FLAGS})
        frame.update(mode=0, prevMode=0, turn=0)
        self.assertEqual(len(bridge.validate_frame(dict(frame))["hits"]), 96)
        self.assertEqual(len(bridge.validate_frame(dict(frame))["lanes"]), 64)
        # Every slot for a note is empty, not 32 new kicks.
        self.assertEqual(bridge.validate_frame(dict(frame))["objs"], [0, 0, 0, 1] * 32)
        self.assertEqual(bridge.validate_frame({**frame, "mode": bridge.LAST_MODE})["mode"], 14)
        # An older page does not mention the flash guard: it is on.
        older = {k: v for k, v in frame.items() if k != "guard"}
        self.assertIs(bridge.validate_frame(older)["guard"], True)
        for wrong in (dict(guard=1), dict(hits=[0] * 4), dict(lanes=[0] * 4), dict(objs=[0] * 96), dict(mode=bridge.LAST_MODE + 1)):
            with self.subTest(wrong=wrong), self.assertRaises(ValueError):
                bridge.validate_frame({**frame, **wrong})

    def test_label_dimensions_and_unpack_limit(self):
        header = struct.pack("!II", 1920, 160)
        pixels = bytes(1920 * 160 * 4)
        good = header + zlib.compress(pixels)
        self.assertTrue(bridge.decode_labels(good)[2] == pixels)
        for bad in (b"", good[:-1], good + b"x", header + zlib.compress(pixels + b"x"),
                    struct.pack("!II", 1920, 99999) + good[8:]):
            with self.assertRaises(ValueError):
                bridge.decode_labels(bad)

    def test_stereo_pcm(self):
        pcm = struct.pack("<1024f", *([0.1] * 1024)) + struct.pack("<1024f", *([-0.2] * 1024))
        for rate in [44100, 48000, 96000]:
            header = struct.pack("<4sII", b"AUD1", rate, 1024)
            actual, planes = bridge.decode_audio(header + pcm)
            self.assertEqual(actual, rate)
            self.assertEqual(planes.shape, (2, 1024))
            self.assertAlmostEqual(float(planes[0, 0]), 0.501, places=5)
            self.assertAlmostEqual(float(planes[1, -1]), -1.002, places=5)
        for bad in [pcm, header + pcm[4:], header + struct.pack("<f", float("nan")) + pcm[4:],
                    struct.pack("<4sII", b"AUD1", 0, 1024) + pcm, header + pcm + pcm]:
            with self.assertRaises(ValueError):
                bridge.decode_audio(bad)

    def test_failed_auth_does_not_initialize_hardware(self):
        class Client:
            def recv(self, timeout):
                return '{"code":"invalid"}'

            def send(self, payload):
                self.result = json.loads(payload)

        client = Client()
        with patch.object(bridge, "Output") as output, patch("builtins.print"):
            bridge.Bridge().handle(client)
            output.assert_not_called()
        self.assertEqual(client.result["type"], "error")

    def test_stale_source_blacks_out_then_stops(self):
        class Client:
            t = 0
            first = True

            def send(self, payload):
                pass

            def recv(self, timeout):
                if self.first:
                    self.first = False
                    return "{}"
                self.t += max(timeout, 0.001)
                raise TimeoutError

        class Output:
            def __init__(self):
                self.frames = []

            def render(self, frame, dark):
                self.frames.append((client.t, dark))

            def stats(self):
                return {}

        client, output = Client(), Output()
        with patch.object(bridge.time, "monotonic", lambda: client.t), \
                patch.object(bridge, "validate_frame", lambda data: data), \
                self.assertRaisesRegex(ValueError, "ne répond plus"):
            bridge.stream(client, output, 30)
        self.assertFalse(output.frames[0][1])
        self.assertTrue(output.frames[-1][1])
        self.assertTrue(1.5 < next(t for t, black in output.frames if black) < 1.55)
        self.assertTrue(6 < client.t < 6.05)


if __name__ == "__main__":
    unittest.main()
