# Base de composition

Collecte du 16 décembre 2026 pour les 53 styles de Tripudium : 1 481 conseils, 403 écoutes, 265 outils, 321 fiches de créateurs et 1 185 sources.

Ouvrir `index.html` pour chercher par niche, axe ou mot. La page fonctionne hors ligne. `base.json` contient les mêmes données pour un programme. Les champs sont décrits dans `SCHEMA.md`.

## Du catalogue au moteur

Dans **Composition → Techniques**, choisis la niche et ouvre **Fiche et sources**. La fiche liée apparaît en tête. Les 53 repères sont des reformulations courtes, choisies parmi les conseils associés à au moins une source ouverte. Tu peux préparer une consigne sans l’envoyer. Le moteur ne transmet aux modèles ni le catalogue, ni les adresses de ses sources.

Les quatre premiers changements sont intégrés. Les lignes suivantes restent des pistes de recherche. Voir aussi [les règles mélodiques](../../docs/melodie.md) et [les gestes de l’agent](../../docs/recolte.md).

| Priorité | Changement | Niches | État |
| --- | --- | --- | --- |
| 1 | Accent 303 avec attaque plus ouverte et retombée raccourcie. Seules les frappes actives chargent la suivante dans une mesure. | acid, acidTek, goaTrance, rawTrance | Intégré et testé en rendu audio |
| 2 | Swing de 0,44, soit 61 % dans la convention du moteur | house | Intégré pour la house |
| 3 | Kick 2-step sur les pas 1 et 11 (`0a`) | garage | Ajouté aux variantes |
| 4 | Cinquillo avec la rotation `x(5,8,2)` | Palette de techniques | Pas 1, 3, 4, 6 et 7 vérifiés |
| 5 | Retour du creux sous le kick réglable par voix, avec son propre motif de déclenchement | house, techno, psytrance | À tester |
| 6 | Plages de tempo plutôt qu'une valeur : psycore à 212 pour des titres entre 150 et 195, psychill à 94 pour des titres souvent entre 58 et 80 | psycore, psychill, suomiPsy, zenonPsy, breaks | À tester |
| 7 | Kicks plus courts et première note de basse environ 7 dB plus bas | hiTechPsy, darkPsy, fullOn | À tester |
| 8 | Peaux binaires en plus du ternaire : maqsum, baladi, ayyub | tribalPsy | À tester |
| 9 | Accords parallèles qui sortent de la gamme, forme sans basse | techSoul, deepTek, berlinArc | À tester |
| 10 | Shaker, kick, entrée tardive du log drum et mode mineur à revoir | gauteng | Repose surtout sur une thèse |
| 11 | Hauteurs et vélocités en boucles de longueurs différentes, balayages de durées distinctes | hypnotic, minimalTek, deepTek | À tester |

## Fiabilité

- **Accès.** 743 pages ouvertes, 204 lues en partie, 238 connues par leur titre, leur description ou un résultat de recherche. Ces dernières sont surtout des chaînes et des comptes de créateurs.
- **Lecture indirecte.** Les agents ont souvent lu un compte rendu de la page, pas son texte brut.
- **Valeurs.** 309 conseils donnent une valeur avec unité. Le contrôle automatique retrouve toutes les valeurs dans le texte brut pour 291 d'entre eux. Six pages étaient illisibles par le contrôle. Sur les douze écarts, huit viennent de l'écriture ou de l'arrondi de la source, relus un par un. Les quatre autres portent la mention « À vérifier ». Retrouver un nombre ne prouve pas son contexte.
- **Liens.** 1 194 adresses sur 1 202 répondent. Les huit autres refusent l'accès automatique ou sont en panne. Aucune n'est en 404.
- **Code.** Les 794 exemples compilent dans le moteur intégré. Le contrôle de syntaxe ne constitue pas une écoute individuelle.
- **Droits.** Les conseils sont reformulés. Aucun échantillon, MIDI, extrait audio ou transcription n'est stocké. La licence d'un outil se vérifie à sa page avant usage.

## Ce qui manque

- **Réseaux sociaux.** Les vidéos n'ont pas été transcrites. Reddit, TikTok, Instagram et Gearspace étaient fermés ou presque illisibles. L'annuaire dit qui suivre, il ne résume pas leurs contenus.
- **Recherches interrompues.** Le quota de recherche s'est épuisé avant la fin : entretiens darkpsy, hi-tech, psycore et twilight, suomisaundi en russe, Miami bass, gabber (mélodie et arrangement), hardgroove en espagnol, forums garage et jungle.
- **Niches les plus minces.** offbeatPsy, nitzhonot, brumTek, ebmTek, schranz et gabberTek. Pour pulse, presque tout est partagé avec melodicTek.

### Contrôle dans le studio

`node tests/direction-integree.cjs` vérifie les repères, ouvre la fiche Hypnotic hors ligne, compile les exemples et vérifie la priorité du DJ. Après une fusion, contrôler la correspondance entre les numéros de fiches de `studyCards` et les index de `base.json`. Les index commencent à zéro.

## Compléter

1. Écrire un fichier dans `lots/` selon `SCHEMA.md`. `CONSIGNE.md` contient la consigne de recherche donnée aux agents.
2. Contrôler et fusionner :

```bash
python3 recherche/base/fusion.py
```

3. Vérifier les liens :

```bash
python3 recherche/base/liens.py
```

`valeurs.py DOSSIER` compare les valeurs au texte des sources. `base.json` et `index.html` sont générés, ne pas les modifier à la main.
