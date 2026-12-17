#!/usr/bin/env python3
"""python3 -I outils/corpus.py SYMBTR/txt ANDALOU/scores-musicxml RADIF/CSV [--ecrire]

Vocabulaire commun d'un répertoire modal, pour la Tribal. Aucune mélodie n'est conservée : seuls
restent des décomptes faits sur des centaines de pièces. Une cellule rythmique n'est gardée que si
au moins quatre pièces différentes l'emploient.

Sources : SymbTr (CC BY-NC-SA 4.0), Arab-Andalusian Music (CC BY-NC 4.0), Radif Corpus (CC BY 4.0).
"""
import collections as C, csv, glob, json, os, re, statistics, sys
import xml.etree.ElementTree as ET
symb, anda, radif = sys.argv[1:4]
LET = 'CDEFGAB'
HIJAZ = {'hicaz', 'hicaz_humayun', 'hicaz_uzzal', 'hicaz_zirgule', 'hicazkar', 'sehnaz', 'suzinak_zirgule'}
KURDI = {'kurdi', 'acemkurdi', 'muhayyerkurdi', 'kurdilihicazkar'}
BAR = 144  # douze croches de douze unités
cells, pieces = C.defaultdict(set), C.Counter()
walk = {'hijaz': C.defaultdict(C.Counter), 'kurdi': C.defaultdict(C.Counter)}
first, peak, finals = C.Counter(), C.Counter(), {k: C.defaultdict(set) for k in walk}

def cut(name, events):
    """Découpe une suite (son ou silence, durée) en mesures de douze croches."""
    t, cur = 0, []
    for sounding, d in events:
        cur.append((t, sounding)); t += d
        while t >= BAR - 1e-6:
            g, off = ['-'] * 12, 0
            for at, s in cur:
                if abs(at / 12 - round(at / 12)) > 1e-3: off += 1
                elif round(at / 12) < 12: g[round(at / 12)] = {True: 'x', False: '~', None: '_'}[s]
            s = ''.join(g)
            if off <= 1 and 'x' in s: cells[s.replace('_', '-') if s[0] != '_' else '-' + s[1:]].add(name)
            t -= BAR; cur = [(0, None)] if t > 1e-6 else []

for f in sorted(os.listdir(symb)):
    makam = f.split('--')[0]
    ev, meters = [], set()
    for line in open(os.path.join(symb, f), encoding='utf-8', errors='replace').read().splitlines()[1:]:
        c = line.split('\t')
        try: kod, num, den = int(c[1]), int(c[6]), int(c[7])
        except (ValueError, IndexError): continue
        if kod == 51: meters.add((num, den)); continue
        if not num or not den: continue
        g = re.match(r'^([A-G])(\d)', c[3])
        ev.append((LET.index(g[1]) + 7 * int(g[2]) if g else None, 96 * num / den))
    if len(meters) == 1 and next(iter(meters)) in {(6, 4), (12, 8), (3, 4), (6, 8)}:
        pieces['symbtr ternaire'] += 1
        cut(f, [(p is not None, d) for p, d in ev])
    mode = 'hijaz' if makam in HIJAZ else 'kurdi' if makam in KURDI else None
    n = [(p, d) for p, d in ev if p is not None]
    if not mode or len(n) < 40: continue
    pieces[mode] += 1
    ton = n[-1][0]; n = [(p - ton, d) for p, d in n]
    first[max(-3, min(9, n[0][0]))] += 1; peak[max(p for p, _ in n)] += 1
    for (a, _), (b, d), (z, _) in zip(n, n[1:], n[2:]):
        if -3 <= b <= 9 and abs(z - b) <= 4: walk[mode][b, (b > a) - (b < a)][z - b] += 1
    for i in range(3, len(n)):
        if n[i][1] >= 36: finals[mode][tuple(p for p, _ in n[i - 3:i + 1])].add(f)

for f in sorted(glob.glob(anda + '/*')):
    if not f.endswith(('.xml', '.musicxml')): continue
    try: part = ET.parse(f).getroot().find('part')
    except ET.ParseError: continue
    div, meter, run, seen = 1, None, [], False
    for m in part.findall('measure'):
        a = m.find('attributes')
        if a is not None:
            div = int(a.findtext('divisions') or div)
            if a.find('time') is not None:
                cut(os.path.basename(f), run); run = []
                try: meter = (int(a.findtext('time/beats')), int(a.findtext('time/beat-type')))
                except (TypeError, ValueError): meter = None
        if meter not in {(6, 8), (12, 8), (3, 4), (6, 4)}: continue
        seen = True
        for n in m.findall('note'):
            if n.find('grace') is not None or n.find('chord') is not None or (n.findtext('voice') or '1') != '1': continue
            tie = any(t.get('type') == 'stop' for t in n.findall('tie'))
            run.append((None if tie else n.find('rest') is None, 24 * int(n.findtext('duration') or 0) / div))
    cut(os.path.basename(f), run); pieces['andalou ternaire'] += seen

# Le Radif n'a pas de mesure. On y lit la respiration : combien de notes avant une tenue, de combien
# la tenue dépasse les autres, et à quelle fréquence un petit geste revient un degré plus bas ou plus haut.
gestures, ratio, seq, trig, climb = [], [], C.Counter(), 0, C.Counter()
for f in sorted(glob.glob(radif + '/*/*.csv')):
    n = []
    for r in csv.reader(open(f, encoding='utf-8', errors='replace')):
        g = re.match(r'^([A-G])', r[0] if r else '')
        try: n.append((LET.index(g[1]) + 7 * (int(r[4]) // 12), float(r[1])))
        except (TypeError, ValueError, IndexError): pass
    if len(n) < 20: continue
    pieces['radif'] += 1
    med = statistics.median(d for _, d in n); run = 0
    for p, d in n:
        run += 1
        if d >= 3 * med: gestures.append(run); ratio.append(d / med); run = 0
    for size in (3, 4):
        for i in range(len(n) - 2 * size):
            a, b = [p for p, _ in n[i:i + size]], [p for p, _ in n[i + size:i + 2 * size]]
            if len(set(a)) < 2: continue
            k = {y - x for x, y in zip(a, b)}; trig += 1
            if len(k) == 1 and abs(next(iter(k))) <= 2: seq[next(iter(k))] += 1

keep = {c: len(v) for c, v in cells.items() if len(v) >= 4}
q = statistics.quantiles(gestures, n=4)
def table(w):
    """Par degré (-3 à 9) et par sens d'arrivée (bas, même, haut), la part de chaque pas de -4 à 4, sur 35."""
    out = []
    for deg in range(-3, 10):
        for way in (-1, 0, 1):
            c = w[deg, way]; top = max(c.values(), default=0)
            out.append(''.join('0123456789abcdefghijklmnopqrstuvwxyz'[round(35 * c[s] / top) if top >= 12 else 0] for s in range(-4, 5)))
    return out
out = {
    'pieces': dict(pieces), 'cellules': dict(sorted(keep.items(), key=lambda k: (-k[1], k[0]))),
    'pas': {k: table(w) for k, w in walk.items()},
    'chutes': {k: {' '.join(map(str, c)): len(s) for c, s in sorted(v.items(), key=lambda x: (-len(x[1]), x[0])) if len(s) >= 4} for k, v in finals.items()},
    'depart': dict(sorted(first.items())), 'sommet': dict(sorted(peak.items())),
    'radif': {'notes avant une tenue (quartiles)': q, 'tenue / note courante (mediane)': statistics.median(ratio),
              'geste repete a l identique ou deplace, %': {str(k): round(100 * v / trig, 1) for k, v in sorted(seq.items())}},
}
print(pieces, len(cells), 'cellules,', len(keep), 'communes'); print(list(out['cellules'].items())[:24]); print(C.Counter(c.count('x') for c in keep))
for k in finals: print(k, list(out['chutes'][k].items())[:26])
print(out['depart'], out['sommet'], out['radif'])
if '--ecrire' in sys.argv:
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'corpus-tribal.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
