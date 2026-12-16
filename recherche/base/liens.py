"""Vérifie que chaque URL répond : python3 recherche/base/liens.py. Écrit liens.json (code HTTP ou erreur)."""
import json, urllib.request, urllib.error
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit
ICI = Path(__file__).parent

def code(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'verification-liens/1.0'}), timeout=20) as r:
            return r.status
    except urllib.error.HTTPError as e: return e.code
    except Exception as e: return type(e).__name__

def hote(urls): return [(u, code(u)) for u in urls]  # une requête à la fois par site

if __name__ == '__main__':
    f = ICI / 'liens.json'
    vus = json.loads(f.read_text(encoding='utf-8')) if f.exists() else {}
    base = json.loads((ICI / 'base.json').read_text(encoding='utf-8'))
    sites = defaultdict(list)
    for u in {s['url'] for s in base['sources']} | {c['url'] for c in base['createurs']}:
        if u not in vus: sites[urlsplit(u).netloc].append(u)
    with ThreadPoolExecutor(24) as ex:
        for r in ex.map(hote, sites.values()): vus.update(r)
    f.write_bytes((json.dumps(dict(sorted(vus.items())), indent=1) + '\n').encode('utf-8'))
    print(Counter(str(v) for v in vus.values()))
    print('\n'.join(f'{v} {u}' for u, v in sorted(vus.items()) if v in (404, 410)))
