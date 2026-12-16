"""Cherche dans le texte brut des sources les valeurs à unité (Hz, ms, dB, BPM, %) citées par chaque conseil.
python3 recherche/base/valeurs.py DOSSIER_CACHE   Écrit valeurs.json. Un nombre retrouvé ne prouve pas le contexte."""
import hashlib, html, json, re, sys, urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit
ICI = Path(__file__).parent
UNITE = r'(?:k?hz|ms|db|bpm|%|lufs|demi-tons?|cents?|semitones?)'

def page(url, cache):
    f = cache / hashlib.sha1(url.encode()).hexdigest()
    if not f.exists():
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'verification-liens/1.0'}), timeout=20) as r:
                t = r.read(6_000_000).decode('utf-8', 'replace') if 'pdf' not in r.headers.get('content-type', '') else ''
        except Exception: t = ''
        t = re.sub(r'(?is)<style.*?</style>', ' ', t)
        f.write_bytes((html.unescape(re.sub(r'<[^>]+>', ' ', t))).encode('utf-8'))
    return f.read_text(encoding='utf-8')

def nombres(t):
    t = re.sub(r'(?<=\d),(?=\d)', '.', t.lower().replace(' ', ' ').replace('\xa0', ' '))
    out = set()
    for m in re.finditer(r'((?:\d+(?:\.\d+)?\s*(?:-|–|à|to|et|ou|/)\s*)*\d+(?:\.\d+)?)\s*' + UNITE, t):
        out |= set(re.findall(r'\d+(?:\.\d+)?', m.group(1)))
    return out

if __name__ == '__main__':
    cache = Path(sys.argv[1]); cache.mkdir(parents=True, exist_ok=True)
    base = json.loads((ICI / 'base.json').read_text(encoding='utf-8'))
    S = base['sources']; sites = defaultdict(list)
    for c in base['conseils']:
        for i in c['sources']: sites[urlsplit(S[i]['url']).netloc].append(S[i]['url'])
    with ThreadPoolExecutor(24) as ex: list(ex.map(lambda us: [page(u, cache) for u in us], sites.values()))
    res, bilan = {}, Counter()
    for c in base['conseils']:
        n = nombres(c['conseil'])
        if not n: bilan['sans valeur à unité'] += 1; continue
        t = ' '.join(page(S[i]['url'], cache) for i in c['sources'])
        if len(t) < 1500: e, manque = 'illisible', []
        else:
            dans = set(re.findall(r'\d+(?:\.\d+)?', re.sub(r'(?<=\d),(?=\d)', '.', t)))
            manque = sorted(x for x in n if x not in dans and not (float(x) >= 1000 and f'{float(x)/1000:g}' in dans))
            e = 'retrouvées' if not manque else 'partielles' if len(manque) < len(n) else 'absentes'
        bilan[e] += 1; res[c['conseil']] = {'etat': e, 'manque': manque}
    (ICI / 'valeurs.json').write_bytes((json.dumps(res, ensure_ascii=False, indent=1) + '\n').encode('utf-8'))
    print(bilan)
