"""Local GPU output for Tripudium. Only numeric uniforms and optional label pixels
cross the socket. Both GPU programs always come from the local installation.
"""

import argparse
from contextlib import ExitStack
import json
import math
from pathlib import Path
import re
import secrets
import struct
import threading
import time
import webbrowser
import zlib

from websockets.exceptions import ConnectionClosed
from websockets.sync.server import serve

PORT = 17843
HOST = f"127.0.0.1:{PORT}"
LOCAL = "http://" + HOST
ORIGINS = (LOCAL, "https://decarvalhoe.github.io", "null", "http://127.0.0.1:8000", "http://localhost:8000")
PAGE = Path(__file__).resolve().parents[1] / "index.html"
SIZES = {(1280, 720), (1920, 1080), (3840, 2160), (1080, 1080), (1080, 1920), (3840, 1080)}
RATES = (24, 25, 30, 50, 60)
VECTORS = {
    "stretch": 2, "flip": 2, "H": 9, "crop": 4, "edges": 4,
    "colA": 3, "colB": 3, "oldA": 3, "oldB": 3, "amp": 3,
    "code": 4, "page": 4, "hits": 96, "lanes": 64, "objs": 128,
}
# The last picture of the shader. The page reads it in the greeting and never asks for more.
LAST_MODE = 14
# A page from before the code became a picture, or before the pictures read the score, omits these.
# An object whose age is 1 is an empty slot.
CODE = {"code": [0, 0, 0, 0], "page": [0.05, 0, 0.5, 0.5], "hits": [0] * 96, "lanes": [0] * 64, "objs": [0, 0, 0, 1] * 32,
        "guard": True}
SCALARS = {
    "T": (0, 10_000_000), "light": (0, 1), "detail": (0.4, 1.8),
    "fadeT": (0, 1), "gammaV": (1, 3), "ratio": (0.1, 12),
}
FLAGS = ("caption", "grid", "sharedGrid", "black", "guard")


def config(x):
    if not isinstance(x, dict) or x.get("version") != 1:
        raise ValueError("Versions incompatibles. Mets à jour le pont et la page.")
    w, h, fps = x.get("width"), x.get("height"), x.get("fps")
    name, spout, ndi = x.get("name"), x.get("spout"), x.get("ndi")
    if not all(type(n) is int for n in (w, h, fps)) or (w, h) not in SIZES or fps not in RATES:
        raise ValueError("Format de sortie invalide.")
    if not isinstance(name, str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9 _.-]{0,39}", name):
        raise ValueError("Nom de source invalide.")
    if type(spout) is not bool or type(ndi) is not bool or not (spout or ndi):
        raise ValueError("Choisis Spout ou NDI.")
    return w, h, fps, name, spout, ndi


def number(v, low, high):
    return type(v) in (int, float) and low <= v <= high and math.isfinite(v)


def validate_frame(frame):
    if not isinstance(frame, dict):
        raise ValueError("Trame invalide.")
    for key, value in CODE.items():
        frame.setdefault(key, value)
    for key, count in VECTORS.items():
        v = frame.get(key)
        if not isinstance(v, list) or len(v) != count or not all(number(n, -1e6, 1e6) for n in v):
            raise ValueError("Paramètre visuel invalide · " + key)
    for key, limits in SCALARS.items():
        if not number(frame.get(key), *limits):
            raise ValueError("Paramètre visuel invalide · " + key)
    for key in FLAGS:
        if type(frame.get(key)) is not bool:
            raise ValueError("Indicateur invalide · " + key)
    for key, end in (("turn", 3), ("mode", LAST_MODE), ("prevMode", LAST_MODE)):
        if type(frame.get(key)) is not int or not (0 <= frame[key] <= end):
            raise ValueError("Mode invalide.")
    return frame


def shader(html, key):
    match = re.search(r"const\s+" + key + r"\s*=\s*\x60([^\x60]+)\x60", html)
    if not match:
        raise ValueError("Shader local introuvable · " + key)
    source = match[1].replace("#version 300 es", "#version 330 core").replace("precision highp float;", "")
    # Both senders expect row zero at the top, whereas GL reads from the bottom.
    if key == "VERT":
        if "uv=vec2(v.x,1.-v.y)" not in source:
            raise ValueError("Orientation du shader local inconnue.")
        source = source.replace("uv=vec2(v.x,1.-v.y)", "uv=v")
    return source


def decode_labels(packet):
    if len(packet) < 9:
        raise ValueError("Texture incomplète.")
    w, h = struct.unpack_from("!II", packet)
    if w != 1920 or not 160 <= h <= 3840:
        raise ValueError("Dimensions de texture invalides.")
    size = w * h * 4
    decoder = zlib.decompressobj()
    rgba = decoder.decompress(packet[8:], size + 1)
    if len(rgba) != size or not decoder.eof or decoder.unused_data:
        raise ValueError("Texture invalide.")
    return w, h, rgba


def decode_audio(packet):
    """AUD1, sample rate, samples per channel, then two planes of little-endian PCM."""
    if len(packet) != 12 + 2 * 1024 * 4:
        raise ValueError("Taille audio invalide.")
    tag, rate, count = struct.unpack_from("<4sII", packet)
    if tag != b"AUD1" or not 8000 <= rate <= 192000 or count != 1024:
        raise ValueError("Format audio invalide.")
    import numpy as np
    pcm = np.frombuffer(packet, dtype="<f4", offset=12).reshape(2, count)
    if not np.isfinite(pcm).all():
        raise ValueError("Échantillon non fini.")
    # NDI EBU alignment: +4 dBu (1.0) corresponds to -14 dBFS.
    return rate, np.clip(pcm, -1, 1) * np.float32(5.01)


class Output:
    """Own and release the GL context and sender handles on a single thread."""

    def __init__(self, stack, html, options):
        import moderngl

        w, h, fps, name, spout, ndi = options
        self.size = (w, h)
        self.spout = self.ndi = None
        self.ctx = ctx = moderngl.create_standalone_context(require=330)
        stack.callback(ctx.release)
        self.gpu = ctx.info["GL_RENDERER"]
        self.program = ctx.program(vertex_shader=shader(html, "VERT"), fragment_shader=shader(html, "FRAG"))
        stack.callback(self.program.release)
        self.triangle = ctx.vertex_array(self.program, [])
        stack.callback(self.triangle.release)
        self.texture = ctx.texture(self.size, 4)
        stack.callback(self.texture.release)
        self.fbo = ctx.framebuffer([self.texture])
        stack.callback(self.fbo.release)
        self.labels = ctx.texture((1, 1), 4, bytes(4))
        stack.callback(lambda: self.labels.release())
        self.program["labels"].value = 0
        # Two float frames, read and written in turn by the flash guard of the shader.
        self.past = []
        for _ in range(2):
            texture = ctx.texture(self.size, 4, dtype="f4")
            stack.callback(texture.release)
            texture.filter = (moderngl.NEAREST, moderngl.NEAREST)
            frame = ctx.framebuffer([texture])
            stack.callback(frame.release)
            frame.clear(0, 0, 0, 1)
            self.past.append((texture, frame))
        self.program["before"].value = 1
        self.shown = time.monotonic()
        if spout:
            from SpoutGL import SpoutReceiver, SpoutSender

            if name in SpoutReceiver().getSenderList():
                raise ValueError("Ce nom Spout est déjà utilisé. Choisis un autre nom.")
            self.spout = SpoutSender()
            stack.callback(self.spout.releaseSender)
            self.spout.setSenderName(name)
        if ndi:
            import NDIlib
            import numpy as np

            if not NDIlib.initialize():
                raise RuntimeError("Initialisation NDI impossible.")
            self.ndi = NDIlib
            stack.callback(NDIlib.destroy)
            settings = NDIlib.SendCreate()
            settings.ndi_name = name
            # One monotonic clock drives both outputs. Never let NDI pace the GPU.
            settings.clock_video = settings.clock_audio = False
            self.sender = NDIlib.send_create(settings)
            if not self.sender:
                raise RuntimeError("Création de la source NDI impossible.")
            stack.callback(NDIlib.send_destroy, self.sender)
            self.buffer = np.empty((h, w, 4), dtype=np.uint8)
            frame = self.video = NDIlib.VideoFrameV2()
            frame.data = self.buffer
            frame.FourCC = NDIlib.FOURCC_VIDEO_TYPE_RGBX
            frame.frame_rate_N, frame.frame_rate_D = fps, 1
            frame.picture_aspect_ratio = w / h
            frame.frame_format_type = NDIlib.FRAME_FORMAT_TYPE_PROGRESSIVE

    def upload(self, packet):
        w, h, data = decode_labels(packet)
        tex = self.ctx.texture((w, h), 4, data)
        tex.repeat_x = tex.repeat_y = False
        self.labels.release()
        self.labels = tex

    def audio(self, packet):
        if not self.ndi:
            raise ValueError("Audio reçu sans sortie NDI.")
        rate, pcm = decode_audio(packet)
        frame = self.ndi.AudioFrameV2()
        frame.sample_rate = rate
        frame.data = pcm
        self.ndi.send_send_audio_v2(self.sender, frame)

    def render(self, params, dark=False):
        for k in (*VECTORS, *SCALARS, *FLAGS, "mode", "prevMode", "turn"):
            if k == "guard":
                continue
            value = params[k]
            if k in ("hits", "lanes", "objs"):
                value = [tuple(value[i : i + 4]) for i in range(0, len(value), 4)]
            self.program[k].value = value
        if dark:
            self.program["black"].value = True
        self.labels.use(0)
        now = time.monotonic()
        steady = params["guard"] and not (params["grid"] or params["sharedGrid"])
        self.program["guard"].value = (float(steady), min(0.1, now - self.shown))
        self.shown = now
        if steady:
            self.past.reverse()
            self.past[1][0].use(1)
            self.past[0][1].use()
            self.triangle.render(vertices=3)
            self.ctx.copy_framebuffer(self.fbo, self.past[0][1])
            # The float alpha is the memory of the guard. Receivers expect an opaque picture.
            self.fbo.color_mask = (False, False, False, True)
            self.fbo.clear(0, 0, 0, 1)
            self.fbo.color_mask = (True, True, True, True)
        else:
            self.fbo.use()
            self.triangle.render(vertices=3)
        if self.spout:
            # GL_TEXTURE_2D. The output is already rendered top-down.
            if not self.spout.sendTexture(self.texture.glo, 0x0DE1, *self.size, False, self.fbo.glo):
                raise RuntimeError("Envoi Spout impossible. Vérifie le GPU et le nom de la source.")
        if self.ndi:
            self.fbo.read_into(self.buffer, components=4, alignment=1)
            self.ndi.send_send_video_v2(self.sender, self.video)

    def stats(self):
        return {
            "gpu": self.gpu,
            "spout": ("GPU" if self.spout.getGLDX() else "CPU") if self.spout else None,
            "connections": self.ndi.send_get_no_connections(self.sender, 0) if self.ndi else None,
        }


def stream(ws, output, fps):
    ws.send(json.dumps({"type": "ready", "audio": "AUD1", "lanes": VECTORS["lanes"], "modes": LAST_MODE}))
    last_state = report = deadline = time.monotonic()
    frame = None
    count = 0
    first = True
    period = 1 / fps
    while True:
        now = time.monotonic()
        age = now - last_state
        if age > 6:
            raise ValueError("La régie ne répond plus. Envoi arrêté.")
        if frame is not None and now >= deadline:
            # Drop overdue frames instead of building a queue after a GPU stall.
            output.render(frame, dark=age > 1.5)
            deadline += max(1, math.floor((now - deadline) / period) + 1) * period
            count += 1
            if first or now - report >= 1:
                speed = None if first else round(count / (now - report), 1)
                ws.send(json.dumps({"type": "live", **output.stats(), "fps": speed, "stale": age > 1.5}))
                first, report, count = False, now, 0
        try:
            packet = ws.recv(timeout=max(0, deadline - time.monotonic()) if frame is not None else 1)
        except TimeoutError:
            continue
        if isinstance(packet, bytes) and packet.startswith(b"AUD1"):
            if frame is not None and age <= 1.5:
                output.audio(packet)
        elif isinstance(packet, bytes):
            output.upload(packet)
        elif packet == "stop":
            return
        elif len(packet) <= 4096:
            frame = validate_frame(json.loads(packet))
            last_state = time.monotonic()
        else:
            raise ValueError("Trame trop longue.")


class Bridge:
    def __init__(self):
        self.html = PAGE.read_text(encoding="utf-8-sig")
        self.code = secrets.token_hex(8).upper()
        self.owner = threading.Lock()

    def request(self, connection, request):
        # No file server, directory listing, remote interfaces, CORS or query-string keys.
        if request.headers.get_all("Host") != [HOST]:
            return connection.respond(403, "Host")
        if request.path == "/live":
            if request.headers.get("Origin") not in ORIGINS:
                return connection.respond(403, "Origin")
            return None
        if request.path != "/":
            return connection.respond(404, "Not found")
        element = f'<meta name="tripudium-local" content="{self.code}">'
        response = connection.respond(200, self.html.replace("</head>", element + "</head>", 1))
        del response.headers["Content-Type"]
        response.headers["Content-Type"] = "text/html; charset=utf-8"
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
        response.headers["Referrer-Policy"] = "no-referrer"
        return response

    def handle(self, ws):
        try:
            msg = ws.recv(timeout=5)
            if not isinstance(msg, str) or len(msg) > 512:
                raise ValueError("Demande invalide.")
            request = json.loads(msg)
            key = request.pop("code", None) if isinstance(request, dict) else None
            if not isinstance(key, str) or not key.isascii() or not secrets.compare_digest(key, self.code):
                raise ValueError("Code de liaison incorrect. Vérifie la fenêtre de Tripudium.")
            options = config(request)
            with ExitStack() as stack:
                if not self.owner.acquire(blocking=False):
                    raise ValueError("Ce pont est déjà utilisé par une autre régie.")
                stack.callback(self.owner.release)
                output = Output(stack, self.html, options)
                print(f"Source active · {options[3]} · {options[0]} × {options[1]} · {options[2]} i/s")
                try:
                    stream(ws, output, options[2])
                finally:
                    print("Arrêt de la source.")
        except ConnectionClosed:
            pass
        except Exception as exc:
            if isinstance(exc, (RuntimeError, ValueError)):
                reason = str(exc)[:180]
            else:
                reason = "Échec du moteur vidéo. Consulte la fenêtre de Tripudium."
            print("Erreur ·", type(exc).__name__, str(exc)[:500])
            try:
                ws.send(json.dumps({"type": "error", "message": reason}))
            except ConnectionClosed:
                pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    bridge = Bridge()
    try:
        with serve(bridge.handle, "127.0.0.1", PORT, process_request=bridge.request,
                   origins=ORIGINS, compression=None, server_header=None, max_size=2**21,
                   max_queue=4, open_timeout=5, close_timeout=1) as server:
            print(f"\nTripudium · Régie locale   {LOCAL}/")
            print(f"Code pour la régie en ligne   {bridge.code}")
            print("Ouvre Sorties → Spout / NDI® pour commencer. Ctrl+C ferme le pont.")
            print("NDI® is a registered trademark of Vizrt NDI AB. https://ndi.video/")
            if not args.no_browser:
                webbrowser.open(LOCAL + "/")
            server.serve_forever()
    except KeyboardInterrupt:
        pass
    except OSError as exc:
        raise SystemExit(f"Pont indisponible sur {LOCAL}/ · {exc}") from exc


if __name__ == "__main__":
    main()
