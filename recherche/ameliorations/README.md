# Base d'améliorations

Recherche du 16 décembre 2026 : HYPE de Joshua Davis (Praystation), 30 dépôts de création visuelle, 35 produits du marché et 49 fiches algorave. Elle donne 21 améliorations, classées ci-dessous. La composition par niche a sa propre base dans `recherche/base/`.

`base.json` contient tout : raison, travail à faire, critère de réussite, points du code, risque et sources.

## Ce qu'il faut retenir

1. **Nos images ne connaissent pas les notes.** Elles lisent trois niveaux : grave, médium, aigu. Seule la couche code reçoit chaque note. HYPE fait l'inverse : il compose avec des objets, une disposition, des couleurs et des mouvements indépendants.
2. **Notre avantage est la partition.** Les outils qui écoutent le son réagissent après coup. Tripudium connaît les notes, les voix et les sections avant qu'elles sonnent.
3. **Notre plus grand retard est la connexion.** Dix produits du panel ont Ableton Link et huit pilotent la lumière. Tripudium n'a ni l'un ni l'autre, et ne reçoit ni n'envoie d'horloge MIDI.

## HYPE

[HYPE](https://github.com/hype/HYPE_Processing) est une bibliothèque Java pour Processing (949 étoiles, BSD 3 clauses). La version 2.1.0 du 11 décembre 2026 est la première version numérotée depuis 2016 dans son [journal](https://github.com/hype/HYPE_Processing/blob/master/CHANGELOG.md). Elle contient 285 exemples. Le dépôt [HYPE_P5js](https://github.com/hype/HYPE_P5js) est vide : il n'y a pas de portage web officiel à reprendre. Nous n'avons pas trouvé d'analyse audio dans ses classes.

| Idée de HYPE | Chez nous |
| --- | --- |
| Réserve d'objets (`HDrawablePool`) | Une note audible crée un objet (I2) |
| Dispositions (`HGridLayout`, `HCircleLayout`, `HHexLayout`, `HPackingLayout`…) | Dispositions interchangeables (I3) |
| Réserve de couleurs pondérée (`HColorPool`) | Une couleur par rôle musical (I4) |
| Bruit lu sur un cercle (`HNoiseLoop`) | Dérive qui boucle sur la phrase (I5) |
| Minuteurs et déclencheurs (`HTimer`, `HRandomTrigger`) | Déjà mieux : la partition et ses sections (I6) |
| Canevas persistant (`HCanvas`) | Traînées et rétroaction (S2) |
| `run()` puis `cur()`, nouveauté de la 2.1.0 | Calcul sans scène globale, donc identique dans chaque sortie |

On reprend les idées, pas le code ni le nom : la licence interdit d'utiliser « HYPE » pour promouvoir un dérivé.

## Les 21 améliorations

Effort : petit = un endroit de `index.html` ; moyen = plusieurs, ou plusieurs rendus ; grand = le pont ou un nouveau protocole. Le classement est un jugement, rien n'a été essayé sur scène.

### 1. Gains rapides

| N° | Amélioration | Effort | Aujourd'hui |
| --- | --- | --- | --- |
| V1 | Éclairer les lignes qui viennent de changer | petit | partiel |
| V2 | Garder l'écran éveillé pendant le set | petit | absent |
| V3 | Boîte noire du set : envois, scènes, mesures | petit | partiel, From Scratch seulement |
| V4 | Sortie « code seul » en gros caractères | petit | partiel |

### 2. Des images composées avec les notes

| N° | Amélioration | Effort | Aujourd'hui |
| --- | --- | --- | --- |
| I1 | Garde-fou contre les flashs, avant les nouvelles images | moyen | fait, `tests/flashs.cjs` |
| I2 | **Une note, un objet** | moyen | fait, `visu objets` |
| I3 | Dispositions : grille, cercle, spirale, hexagones | moyen | absent |
| I4 | Couleurs par rôle musical | petit | partiel, deux couleurs |
| I5 | Mouvements qui bouclent sur la phrase | petit | partiel |
| I6 | L'image annonce la section qui arrive | moyen | partiel |

### 3. Jouer avec le reste de la scène

| N° | Amélioration | Effort | Aujourd'hui |
| --- | --- | --- | --- |
| C1 | Suivre une horloge MIDI | moyen | absent |
| C2 | Lumière depuis la partition, essai OSC vers QLC+ | moyen | absent |
| C3 | Envoyer notes et horloge MIDI | moyen | absent |
| C4 | Ableton Link par le pont | grand | absent |

### 4. Ensuite

| N° | Amélioration | Effort | Aujourd'hui |
| --- | --- | --- | --- |
| S1 | Isoler la voix fautive, garder les autres | moyen | partiel |
| S2 | Traînées et rétroaction vidéo | moyen | absent |
| S3 | Grille de temps des morceaux locaux | moyen | partiel, tempo sans phase |
| S4 | Importer un shader ISF | moyen | absent |
| S5 | Logo, image ou boucle vidéo en régie | moyen | absent |
| S6 | Agent en mode proposition | moyen | partiel |
| S7 | Carte son perdue en plein set | moyen | partiel |

## Construire « une note, un objet »

Trois chemins dessinent l'image : la page et ses sorties, le relais `src/regie.cjs` et le pont `bridge/bridge.py`. Le relais et le pont relisent tous deux les shaders de `index.html`. La couche code leur envoie déjà jusqu'à 24 notes allumées par image (`hits`). On suit ce précédent :

- l'image dépend uniquement des notes, du temps et de la graine, sans mémoire d'une image à l'autre ;
- le nombre d'objets est plafonné, les plus effacés partent en premier ;
- le nouveau mode s'ajoute à la fin de `VIS`, car le numéro d'une scène sert au shader, à l'OSC et au MIDI ;
- le pont valide ses données et refuse un mode inconnu : page et pont changent ensemble.

C'est en place depuis le 16 décembre 2026.

La limite des flashs (I1) l'est aussi. `tests/flashs.cjs` mesure toutes les images à 212 BPM, avec toutes les voix et un niveau audio simulé. La mesure donne la part du tiers d'écran le plus touché qui dépasse trois flashs par seconde, pour un repère à 25 %. En palette blanche, Flux passe de 67 à 6 %, Phare de 48 à 16 %, Rebond de 47 à 7 %, Ondes de 33 à 5 %, Tunnel de 31 à 11 % et Orbite de 28 à 2 %. Le traitement de texte `zoom` est le plus proche du repère, à 21 %. La cause était surtout le défilement des lignes fines, plus que le kick. Le rouge saturé n'est pas mesuré.

Les traînées (S2) demandent une mémoire d'image dans les trois rendus. Elles viennent donc après.

## Place sur le marché

Aucun des 35 produits examinés ne réunit code live, synthèse, deux platines et régie VJ dans un fichier web hors ligne.

| Produit | Prix relevé | Pour nous |
| --- | --- | --- |
| [Resolume](https://resolume.com/shop/) | 299 ou 799 EUR | Débouché : nos sorties y entrent déjà |
| [Synesthesia](https://synesthesia.live/pricing) | 199 ou 399 USD | Concurrent visuel le plus proche |
| [TouchDesigner](https://derivative.ca/shop) | 600 USD en usage commercial | Autre métier, ne pas imiter |
| [VirtualDJ](https://www.virtualdj.com/buy/index.html) | 18 CHF/mois en Pro | Référence DJ pour la vidéo et la lumière |
| [nw_wrld](https://github.com/aagentah/nw_wrld) | gratuit, GPL | Le plus proche de I2, sans composition musicale |
| [Infinite](https://github.com/n1m21n/Infinite) | gratuit | Son et image sur un transport unique, application native |

Nous n'avons trouvé aucune taille de marché fiable pour les logiciels VJ. Pour les logiciels DJ, les cabinets vont de 476 millions à 1,41 milliard USD : inutilisable pour décider.

## Écarté

- **Séparation de stems.** Sept produits l'ont, mais nos morceaux générés ont déjà leurs pistes.
- **Vidéo par IA.** Demande un serveur ou un gros GPU.
- **Moteur 3D, graphe de nœuds.** three.js casserait la règle sans dépendance.
- **Timecode et laser.** Spectacles préparés, loin du club et de l'algorave.

## Fiabilité

- **Lecture.** Le code et le journal de HYPE ont été lus directement. Beaucoup d'autres fiches reposent sur un README ou un extrait : le champ `acces` indique `lue` ou `resume`. La liste n'est pas exhaustive.
- **Aucun produit testé.** Les prix viennent des pages du 16 décembre 2026. Certains manquent et portent « non vérifié ».
- **Absences.** Établies en cherchant dans `index.html`, qui contient des modifications non validées. Revérifier avant de commencer un chantier.
- **Accès refusés.** HeavyM, Magic Music Visuals et Freebeat bloquent la lecture automatique. D'après son journal, Strudel décourage l'accès des agents à son dépôt Codeberg : ne pas en relancer dessus.
- **Licences.** Strudel, Hydra, Flok et nw_wrld sont en AGPL ou GPL : idées seulement. LYGIA limite l'usage commercial à un essai de 30 jours.
- **Flashs.** Le [repère WCAG](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) vise les contenus web. L'appliquer à une salle est notre interprétation.
