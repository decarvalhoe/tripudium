"""Contrôle un lot ou tous les lots : python3 recherche/base/controle.py [lots/x.json ...]"""
import json, re, sys
from pathlib import Path
ICI = Path(__file__).parent
AXES = set('rythme kick basse percussion groove harmonie melodie synthese texture voix espace arrangement transition mixage master methode'.split())
NICHES = set('''house pulse acid breaks garage liquid afro dusk
ldnSoul parisCut berlinArc bristolRoll croydon gauteng sanJuan vienna detroit nyDub roDub
acidTek hardgroove hypnotic minimalTek peakTek melodicTek schranz brumTek hardTek brokenTek ebmTek deepTek neoRave bleepTek techSoul gabberTek
goaTrance fullOn progPsy offbeatPsy twilightPsy forestPsy darkPsy hiTechPsy psycore zenonPsy suomiPsy psychill psyBreaks nitzhonot tribalPsy rawTrance upliftPsy psyTek'''.split())
ENUMS = {'sources': {'type': set('article interview forum video social doc livre etude cours'.split()), 'acces': {'lue', 'partielle', 'resume'}},
         'conseils': {'axe': AXES, 'nature': {'fait', 'pratique', 'avis'}},
         'materiel': {'type': set('synthe boite effet plugin echantillons logiciel controleur reference'.split())}}
REQUIS = {'sources': ['url', 'titre', 'type', 'acces'], 'conseils': ['niches', 'axe', 'conseil', 'sources', 'nature'],
          'ecoutes': ['niches', 'artiste', 'titre', 'ecouter', 'sources'], 'materiel': ['niches', 'nom', 'type', 'usage', 'sources'],
          'createurs': ['niches', 'nom', 'plateforme', 'url', 'apport', 'sources']}

def controle(nom, d):
    err = []
    urls = {s.get('url') for s in d.get('sources', [])}
    for liste, champs in REQUIS.items():
        if not isinstance(d.get(liste), list):
            err.append(f'{nom}: liste {liste} absente'); continue
        for i, e in enumerate(d[liste]):
            ou = f'{nom}:{liste}[{i}]'
            err += [f'{ou} champ vide {c}' for c in champs if not e.get(c)]
            err += [f'{ou} {c} invalide: {e.get(c)}' for c, v in ENUMS.get(liste, {}).items() if e.get(c) not in v]
            if 'niches' in champs:
                err += [f'{ou} niche inconnue {n}' for n in e.get('niches', []) if n != '*' and n not in NICHES]
                err += [f'{ou} source non déclarée {u}' for u in e.get('sources', []) if u not in urls]
            if liste == 'sources' and not re.match(r'https?://[^\s]+$', e.get('url', '')):
                err.append(f'{ou} URL invalide')
    return err

if __name__ == '__main__':
    fichiers = [Path(p) for p in sys.argv[1:]] or sorted((ICI / 'lots').glob('*.json'))
    erreurs = []
    for f in fichiers:
        d = json.loads(f.read_text(encoding='utf-8'))
        e = controle(f.name, d); erreurs += e
        print(f.name, {k: len(d.get(k, [])) for k in REQUIS}, f'{len(e)} erreur(s)')
    print('\n'.join(erreurs[:60])); sys.exit(bool(erreurs))
