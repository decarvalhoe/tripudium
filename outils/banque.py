#!/usr/bin/env python3
"""Fabrique la seconde banque de prises réelles.

    python3 outils/banque.py CACHE            télécharge, prépare et encode dans CACHE
    python3 outils/banque.py CACHE --ecrire   place aussi la banque dans index.html et docs/

Toutes les sources sont sous CC0-1.0, à révision fixe. Chaque prise est recadrée sur son
attaque, raccourcie, mise à niveau et séparée des autres par un silence. La hauteur des
prises accordées est mesurée, jamais recopiée du nom de fichier. Besoins : numpy, ffmpeg.
"""
import base64, hashlib, json, re, subprocess, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np

SR = 44100
R = {
    'virt': ('sfzinstruments/virtuosity_drums', '9f04cf9a734527edfbb0a4eee1f674e45bbf71bc'),
    'swirl': ('sfzinstruments/karoryfer.swirly-drums', 'c40dafe0011cb2e54c0c220ff0fa308a11fc60f5'),
    'corps': ('sfzinstruments/body_percussion', '4ac9d8966679c648b62fa10a188179e186b97f24'),
    'voix': ('sfzinstruments/legato_vocal_tutorial', 'fac6461ee4c7f498b23246eced644616fa58d2ec'),
    'bass': ('sfzinstruments/dsmolken.double-bass', 'c2985eb647109d2a8f30a70071e3e163339d7396'),
    'growl': ('sfzinstruments/karoryfer.growlybass', '4f483268fc66b5a6d5781d421c0d11b8d08d3fc6'),
    'cello': ('sfzinstruments/karoryfer-bigcat.cello', '6fd75fbfc1dbb3109bf26220ba1adea46188a18b'),
    'guit': ('sfzinstruments/karoryfer.emilyguitar', 'b4920dc662fd9cad6dcaccdeecffdd91c8725d8c'),
    'monde': ('freepats/world-percussion', 'e54eb2912a0d6d4444ab205d52f778e27da0fc96'),
    'hang': ('freepats/hang-D-minor', 'fdeca2ec981ab374607f250bccb1452b531ac13a'),
    'vsco': ('sgossner/VSCO-2-CE', '440300901dfe9275fd84e0b7763af1f8443ae62e'),
    'vcsl': ('sgossner/VCSL', 'c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e'),
}
IDIO, MEMB = 'Idiophones/Struck Idiophones/', 'Membranophones/Struck Membranophones/'


def kit(*mics):
    """Plusieurs micros de la même frappe, mélangés avant tout traitement."""
    return lambda tail: [('virt', f'Samples/{m}/{tail.format(m=m)}', g) for m, g in mics]


grosse = kit(('kickmic', 1), ('mid', .5))
claire = kit(('snaremic', .8), ('oh', .9))
haut = kit(('oh', 1))
face = kit(('mid', .9), ('kickmic', .35))
v = lambda base, names: [[('vcsl', base + n, 1)] for n in names]
n = lambda src, pat, names: [[(src, pat.format(x), 1)] for x in names]

# nom: (durée en secondes, prises, hauteurs attendues ou None)
BANQUE = {
    'cuir': (.34, [grosse(f'kick/{{m}}_kick_snoff_vl{a}_rr{b}.flac') for a, b in ((4, 1), (4, 2), (3, 1))], None),
    'caisse': (.34, [claire(f'snare/{{m}}_snare_{a}.flac') for a in ('center_vl34', 'center_vl32', 'offcenter_vl34', 'rimshot_vl11')], None),
    'fantome': (.2, [claire(f'snare/{{m}}_snare_{a}.flac') for a in ('center_vl6', 'center_vl9', 'offcenter_vl7', 'offcenter_vl11')], None),
    'croix': (.2, [claire(f'snare/{{m}}_snare_crossstick_vl{a}.flac') for a in (13, 14, 15)], None),
    'serre': (.13, [haut(f'hh/{{m}}_hh_closed_vl{a}_rr{b}.flac') for a, b in ((3, 1), (3, 2), (3, 3), (2, 1), (2, 2))], None),
    'bord': (.42, [haut(f'hh/{{m}}_hh_half_vl3_rr{b}.flac') for b in (1, 2, 3)], None),
    'laiton': (.95, [kit(('mid', 1))(f'ride/{{m}}_ride_ride_vl{a}_rr{b}.flac') for a, b in ((3, 1), (3, 2), (2, 1))], None),
    'tomtom': (.5, [face(f'{t}/{{m}}_{t}_center_vl{a}.flac') for t, a in (('htom', 13), ('ltom', 13), ('ltom', 15))], None),
    'tamb': (.2, n('virt', 'Samples/perc/close/tambourine/Tamb1_Shake_rr{}_Close.wav', (1, 3, 5, 7)), None),
    'agogo': (.34, n('virt', 'Samples/perc/close/agogo/Agogo_{}_Close.wav', ('High_v2_rr1', 'Low_v2_rr1', 'High_v2_rr3', 'Low_v2_rr3')), None),
    'cencerro': (.26, n('virt', 'Samples/perc/close/cowbell/Cowbell1_Normal_{}_Close.wav', ('v2_rr1', 'v2_rr3', 'v3_rr2')), None),
    'guiro': (.3, n('virt', 'Samples/perc/close/guiro/Guiro_{}_Close.wav', ('Fast_rr1', 'Fast_rr3', 'Med_rr2')), None),
    'triangle': (.55, n('virt', 'Samples/perc/close/triangle/Triangle1_{}_Close.wav', ('HitM_v1_rr1', 'HitM_v1_rr3', 'Hit_v1_rr2')), None),
    'djembe': (.36, n('swirl', 'Samples/djembe/djembe_{}.wav', ('vl10_rr1', 'vl10_rr2', 'vl12_rr1', 'vl6_rr1')), None),
    'snaps': (.16, n('corps', 'Samples/body/snap_{}.wav', ('l_rr1', 'r_rr2', 'l_rr3', 'r_rr4')), None),
    'stomp': (.26, n('corps', 'Samples/body/stomp_{}.wav', ('l_vl2_rr1', 'r_vl1_rr1', 'l_vl2_rr3')), None),
    'oeuf': (.13, n('monde', 'samples/EggShaker/fast_0{}.flac', (1, 2, 3, 4)), None),
    'casta': (.13, n('monde', 'samples/Castanets/0{}.flac', (1, 3, 5)), None),
    'daf': (.42, v(MEMB + 'Frame Drum/', [f'HDrum{x}_Sum.wav' for x in ('L_Hit_v2_rr1', 'S_Hit_v2_rr1', 'L_HitMuted_v3_rr1', 'S_HitMuted_v3_rr1')]), None),
    'enclume': (.6, v(IDIO + 'Anvil/', [f'Anvil_Hit{x}_v3_rr1_Mid.wav' for x in (1, 2, 3)]), None),
    'frein': (.6, v(IDIO + 'Brake Drum/', ['BrakeDrum1_Hammer_v3_rr1_Mid.wav', 'BrakeDrum2_Hammer1_v2_rr1_Mid.wav', 'BrakeDrum2_Hammer3_v3_rr1_Mid.wav']), None),
    'vague': (2.4, v(IDIO + 'Suspended Cymbal 1/', ['susCymb1_cresc_2s.wav']), None),
    'gong': (2.6, v(IDIO + 'Gong 1/', ['gong_mf.wav']), None),
    'carillon': (2.2, v(IDIO + 'Mark Trees/Legacy/', ['windchimes_fastAsc1.wav']), None),
    'voix': (1.15, n('voix', 'Samples/vowel_sustain/a/vowel_a_{}.wav', ('d3', 'gb3', 'bb3', 'd4', 'gb4', 'a4')), (38, 42, 45.5, 49.5, 54, 57)),
    'contrebasse': (.95, n('bass', 'pizz/pizz_{}_fa.wav', ('eb1', 'g1', 'bb1', 'd2', 'f2', 'a2')), (27, 31, 34, 38, 41, 45)),
    'electrique': (.95, n('growl', 'sustain/{}_f_rr1.wav', ('e2', 'a2', 'c3', 'eb3', 'a3')), (28, 33, 36, 39, 45)),
    'cello': (1.3, n('cello', 'Samples/sus/{}_mf_d.wav', ('C2', 'A2', 'C3', 'A3', 'C4')), (48, 57, 60, 69, 72)),
    'guitare': (.95, n('guit', 'notes/{}_f_rr1.wav', ('a3', 'eb4', 'a4', 'eb5', 'a5')), (57, 63, 69, 75, 81)),
    'sax': (1.15, v('Aerophones/Reed Aerophones/Tenor Saxophone/Non-Vibrato/', [f'BrettTenor_NV_Main_{x}_vl2_rr1.wav' for x in ('C2', 'A#2', 'D3', 'A#3', 'D4')]), (48, 58, 62, 70, 74)),
    'mbira': (.95, v('Idiophones/Plucked Idiophones/Mbira Mavembe (Gandanga), Zimbabwe, Low G/', [f'Mbira5_Normal_MainSpirit_{x}_vl2_rr1.wav' for x in ('A#2_k15', 'C3_k9', 'A#3_k18', 'C4_k19', 'A4_k24')]), (58.5, 60, 70, 72, 77)),
    'verre': (1.4, v('Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/', ['glass1_D#4_Slow_1_Main.wav', 'glass3_A#4_Slow_1_Main.wav']), (75, 82.5)),
    'campane': (1.6, v(IDIO + 'Tubular Bells 1/', [f'chimes_{x}.wav' for x in ('C3_f_rr1', 'D4_ff_rr2')]), None),
    'hang': (1.0, n('hang', 'samples/{}_03.flac', ('A3', 'D4', 'G4', 'C5')), (57, 62, 67, 72)),
    'didge': (2.2, v('Aerophones/Lip Aerophones/Didgeridoo/', ['Didgeridoo1_Sus2_Main.wav']), 'bas'),
    'flute': (1.3, n('vsco', 'Woodwinds/Flute/susNV/LDFlute_susNV_{}_v1_1.wav', ('C3', 'E3', 'A3', 'C4', 'E4', 'A4')), (60, 64, 69, 72, 76, 81)),
    'hautbois': (1.3, n('vsco', 'Woodwinds/Oboe/Vib/Oboe_Vib_{}_v3_Main.wav', ('A#2', 'D3', 'F3', 'A#3', 'D4', 'F4')), (58, 62, 65, 70, 74, 77)),
}
# Les cloches tubulaires n'ont pas de fondamentale nette : leur note perçue est donnée.
PERCUES = {'campane': (72, 86)}


def fetch(cache, src, path):
    repo, rev = R[src]
    out = cache / 'sources' / src / re.sub(r'[^\w.#+-]+', '_', path)
    if not out.exists():
        out.parent.mkdir(parents=True, exist_ok=True)
        url = f'https://raw.githubusercontent.com/{repo}/{rev}/' + urllib.parse.quote(path)
        with urllib.request.urlopen(url, timeout=120) as r:
            out.write_bytes(r.read())
    return out


def load(file):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(file), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, 2).astype(np.float64)


def blob(file):
    data = file.read_bytes()
    return hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()


def pitch(a, near):
    """Hauteur MIDI par autocorrélation : la plus courte période presque aussi nette que la meilleure."""
    m = a.mean(1)
    s = m[int(.09 * SR):int(.09 * SR) + 32768]
    size = len(s)
    s = np.pad((s - s.mean()) * np.hanning(size), (0, 131072 - size))
    ac = np.fft.irfft(np.abs(np.fft.rfft(s)) ** 2)
    w = np.fft.irfft(np.abs(np.fft.rfft(np.pad(np.hanning(size), (0, 131072 - size)))) ** 2)
    lo, hi = (int(SR / (440 * 2 ** ((q - 69) / 12))) for q in (near + 26, near - 26))
    hi = min(hi, size // 3)
    nac = ac[:hi + 2] / np.maximum(w[:hi + 2], w[0] * .05)
    peaks = [i for i in range(max(2, lo), hi) if nac[i] >= nac[i - 1] and nac[i] > nac[i + 1]]
    best = max(nac[i] for i in peaks)
    i = next(i for i in peaks if nac[i] > .86 * best)
    y0, y1, y2 = nac[i - 1:i + 2]
    return 69 + 12 * np.log2(SR / (i + (y0 - y2) / (2 * (y0 - 2 * y1 + y2))) / 440)


def prepare(name, seconds, a, tonal):
    top = np.abs(a).max()
    slow = name in ('vague', 'carillon', 'verre', 'cello', 'voix', 'didge', 'flute', 'hautbois')
    start = int(np.argmax(np.abs(a).max(1) > top * (.02 if slow else .045)))
    start = max(0, start - int(.0012 * SR))
    if name == 'verre': start += int(.5 * SR)
    if name == 'vague':  # Finir sur la crête : le souffle mène au temps fort.
        env = np.convolve(np.abs(a).max(1), np.ones(2205) / 2205, 'same')
        start = max(0, int(np.argmax(env)) - int((seconds - .5) * SR))
    c = a[start:start + int(seconds * SR)].copy()
    c -= c.mean(0)
    # Recentrer : une prise proche penche souvent d'un côté.
    rms = np.sqrt((c ** 2).mean(0)) + 1e-9
    c *= np.clip(rms.mean() / rms, .5, 2)
    f = min(len(c) // 2, int((.25 * seconds if tonal or slow or seconds > 1 else .35 * seconds) * SR))
    c[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
    c[:44] *= np.linspace(0, 1, 44)[:, None]
    win = np.convolve((c ** 2).mean(1), np.ones(int(.05 * SR)) / int(.05 * SR), 'same')
    gain = min(.8 / np.abs(c).max(), (.2 if tonal else .24) / np.sqrt(win.max()))
    return c * gain


def build(cache):
    jobs = {(s, p) for _, takes, _ in BANQUE.values() for t in takes for s, p, _ in t}
    with ThreadPoolExecutor(8) as ex:
        files = dict(zip(jobs, ex.map(lambda j: fetch(cache, *j), jobs)))
    gap, at = int(.05 * SR), 6395
    parts, regions, rows = [np.zeros((at, 2))], {}, []
    parts[0][2425] = .9
    for name, (seconds, takes, notes) in BANQUE.items():
        for k, take in enumerate(takes):
            layers = [(load(files[s, p]), g) for s, p, g in take]
            size = min(len(a) for a, _ in layers)
            a = sum(x[:size] * g for x, g in layers)
            root = 0
            if notes == 'bas': root = pitch(a, 38)
            elif notes: root = pitch(a, notes[k])
            elif name in PERCUES: root = PERCUES[name][k]
            if isinstance(notes, tuple) and abs(root - 12 - notes[k]) < .3: root -= 12  # Second harmonique plus fort que la fondamentale.
            if isinstance(notes, tuple) and abs(root - notes[k]) > .8:
                print(f'  {name} : attendu {notes[k]}, mesuré {root:.2f}')
            c = prepare(name, seconds, a, bool(notes) or name in PERCUES)
            regions.setdefault(name, []).append([at, len(c), round(float(root), 2), 0, 1])
            rows.append([name, [[R[s][0], p, blob(files[s, p])] for s, p, _ in take], round(float(root), 2), at, len(c)])
            parts += [c, np.zeros((gap, 2))]
            at += len(c) + gap
    pcm = np.concatenate(parts + [np.zeros((SR // 4, 2))]).astype('<f4').tobytes()
    out = cache / 'banque2.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', '-joint_stereo', '1', str(out)], input=pcm, check=True)
    print(f'{len(rows)} prises, {at / SR:.1f} s, {out.stat().st_size / 1e6:.2f} Mo')
    return out, regions, rows


def main():
    cache = Path(sys.argv[1]).resolve()
    out, regions, rows = build(cache)
    (cache / 'regions.json').write_text(json.dumps(regions, separators=(',', ':')))
    if '--ecrire' not in sys.argv:
        return
    here = Path(__file__).resolve().parent.parent
    page = here / 'index.html'
    html = page.read_text(encoding='utf-8')
    data = out.read_bytes()
    for pattern, text in (
        (r'(<template id="studioAudio2">)[^<]*', base64.b64encode(data).decode()),
        (r'(  const regions2 = ).*', json.dumps(regions, separators=(',', ':')) + ';'),
    ):
        html, count = re.subn(pattern, lambda m: m[1] + text, html, count=1)
        if not count: raise SystemExit('Repère absent : ' + pattern)
    page.write_text(html, encoding='utf-8')
    (here / 'docs' / 'timbres-sources-2.json').write_text(json.dumps({
        'license': 'CC0-1.0', 'sampleRate': SR, 'mp3Sha256': hashlib.sha256(data).hexdigest(),
        'repositories': {repo: rev for repo, rev in R.values()},
        'fields': ['sound', 'sources: repository, path, gitBlob', 'rootMidiOrZero', 'startFrame', 'lengthFrames'],
    }, ensure_ascii=False, indent=2)[:-2] + ',\n  "takes": [\n' + ',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in rows) + '\n  ]\n}\n')


if __name__ == '__main__':
    main()
