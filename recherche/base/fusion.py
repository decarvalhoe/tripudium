"""Fusionne lots/*.json en base.json et index.html (gabarit.html). python3 recherche/base/fusion.py"""
import json, re, sys
from difflib import SequenceMatcher
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from controle import controle, NICHES, REQUIS

ICI = Path(__file__).parent
RANG = {'lue': 2, 'partielle': 1, 'resume': 0}

def cle(url):
    u = urlsplit(url)
    hote = u.netloc.lower().removeprefix('www.').removeprefix('m.')
    q = [(k, v) for k, v in parse_qsl(u.query) if not k.startswith('utm_') and k not in {'si', 'feature', 'fbclid', 'igsh'}]
    if hote == 'youtu.be':
        hote, u, q = 'youtube.com', u._replace(path='/watch'), [('v', u.path.strip('/'))]
    return urlunsplit(('https', hote, u.path.rstrip('/'), urlencode(q), ''))

def norme(t): return re.sub(r'\W+', ' ', t.lower()).strip()

def union(a, b): return list(dict.fromkeys(a + b))

def fusion(lots):
    sources, sorties = {}, {k: [] for k in REQUIS if k != 'sources'}
    for _, d in lots:
        for s in d['sources']:
            k, vu = cle(s['url']), sources.get(cle(s['url']))
            if not vu or RANG[s['acces']] > RANG[vu['acces']]: sources[k] = {**(vu or {}), **s}
    ids = {k: i for i, k in enumerate(sorted(sources))}
    groupes = {}
    for nom, d in lots:
        for liste, sortie in sorties.items():
            for e in d[liste]:
                e = {**e, 'sources': sorted({ids[cle(u)] for u in e['sources']}), 'lot': nom}
                if liste == 'conseils': g, texte = e['axe'], norme(e['conseil'])
                elif liste == 'ecoutes': g, texte = norme(e['artiste'] + ' ' + e['titre']), ''
                elif liste == 'materiel': g, texte = norme(e['nom']), ''
                else: g, texte = cle(e['url']), ''
                pot = groupes.setdefault((liste, g), [])
                # Deux conseils ne sont réunis que s'ils disent presque mot pour mot la même chose avec les mêmes nombres.
                jumeau = next((v for t, v in pot if t == texte or (texte and re.findall(r'\d+', t) == re.findall(r'\d+', texte)
                               and SequenceMatcher(None, t, texte).ratio() > .9)), None)
                if jumeau:
                    jumeau['niches'] = union(jumeau['niches'], e['niches'])
                    jumeau['sources'] = union(jumeau['sources'], e['sources'])
                else:
                    pot.append((texte, e)); sortie.append(e)
    liste = [None] * len(ids)
    for k, i in ids.items(): liste[i] = sources[k]
    return {'sources': liste, **sorties}

if __name__ == '__main__':
    lots = [(f.stem, json.loads(f.read_text(encoding='utf-8'))) for f in sorted((ICI / 'lots').glob('*.json'))]
    erreurs = [e for n, d in lots for e in controle(n, d)]
    if erreurs: sys.exit('\n'.join(erreurs[:40]))
    base = fusion(lots)
    brut = json.dumps(base, ensure_ascii=False, separators=(',', ':'))
    (ICI / 'base.json').write_bytes((json.dumps(base, ensure_ascii=False, indent=1) + '\n').encode('utf-8'))
    (ICI / 'index.html').write_bytes(((ICI / 'gabarit.html').read_text(encoding='utf-8').replace('/*DONNEES*/null', brut.replace('<', '\\u003c'))).encode('utf-8'))
    print({k: len(v) for k, v in base.items()})
    print('accès', {a: sum(s['acces'] == a for s in base['sources']) for a in RANG})
    for n in sorted(NICHES):
        c = [x for x in base['conseils'] if n in x['niches']]
        lues = {i for x in c for i in x['sources'] if base['sources'][i]['acces'] == 'lue'}
        print(f"{n:12} conseils {len(c):3}  écoutes {sum(n in x['niches'] for x in base['ecoutes']):3}  sources lues {len(lues):3}")
