# La matière sonore

Une partition garde ses huit pistes. Cette page décrit ce qui s’ajoute dessous : doublures, boucles jouées, gestes de transition et samples personnels. Les réglages valent pour toutes les niches.

## Doubler une piste

`layer` joue la même partition sur un deuxième instrument, au niveau indiqué :

```
clap "~ x ~ x" sound claps layer caisse .45
bass "0 ~ 3 5" sound knot layer contrebasse .35
tine "0 2 4 7" sound ep layer sax .5
```

La doublure d’un kick ou d’une basse laisse le grave à l’instrument principal. Le nom suit les mêmes choix que `sound`.

## Poser une boucle jouée

`top` ajoute une boucle de deux mesures, assemblée à partir de frappes enregistrées, au tempo et au swing du titre. Elle s’efface sous le kick. Le niveau accepte un motif par mesure :

```
top shuffle "<0 .4 .4 .4>"
```

| Nom | Contenu |
| --- | --- |
| `shuffle` | Charleston et œuf de house |
| `sautille` | Charleston sauté de garage |
| `mains` | Djembé, bongo, tumba |
| `carnaval` | Agogo, güiro, castagnettes |
| `batteur` | Batteur de funk, sans le grave |
| `jazz` | Ride et baguettes |
| `tole` | Ride et charleston serrés |
| `atelier` | Enclume et tambour de frein |
| `doigts` | Claquements de doigts et pas |
| `orient` | Darbouka et tambour sur cadre |
| `piston` | Toms et tôle écrasés, pour Schranz |
| `rouille` | Ferraille cassée, pour la techno de Birmingham |
| `presse` | Charleston ouvert et tôle à contretemps, pour Hard Techno |
| `marteau` | Frappes de machine droites, pour EBM |
| `vitesse` | Ride et charleston lancés, pour Gabber |
| `roulis` | Doubles croches jouées, pour Raw Trance |
| `elan` | Charleston ouvert à contretemps et œuf, pour Full-On et Uplifting |
| `ronde` | Cloche, calebasse, tambour sur cadre et djembé en douze temps, pour Tribal |
| `cercle` | Castagnettes, cloche et tambour sur cadre en douze temps, pour le sommet de Tribal |
| `foret` | Bois frappé et graines, pour Forest |
| `insecte` | Crépitements secs, pour Dark, Hi-Tech et Psycore |
| `creux` | Petites percussions de minimale, pour Zenon |
| `bal` | Tambourin et cloche de fanfare, pour Suomi |
| `veille` | Tambour lent et graines, pour Psychill |

## Annoncer une charnière

`cues` place un geste dans la mesure : `vague`, `carillon`, `gong`, `laiton` ou `campane`. La cymbale `vague` monte et culmine sur la barre de mesure suivante.

```
cues "<~!7 vague>" .4
```

## Accorder le morceau et poser un bourdon

`tuning 432` règle la fréquence du la, de 415 à 466 Hz, pour tout le morceau, samples compris. `aura .4` ajoute un bourdon sur la tonique. Au casque, les deux oreilles reçoivent des sons légèrement décalés ; sur des enceintes, ils battent dans l’air. Le second nombre fixe les battements par temps, de 1 à 6, trois par défaut.

```
tuning 432
aura .4 3
```

[La page Tribal](tribal.md) donne les mesures, les sources et les limites.

## Faire écouter les pistes entre elles

`listen 1` compare toutes les pistes avant de jouer la mesure. Le motif écrit ne change pas : seules les notes entendues sont corrigées.

- Un accord trop serré s’ouvre : la note basse d’une seconde monte d’une octave.
- Un deuxième instrument d’accord garde les notes qui ne frottent pas avec le premier.
- Une seule mélodie mène. Une autre peut répondre dans ses silences.
- Une note tenue qui heurte l’accord ou la basse rejoint la note d’accord la plus proche.

En dessous de 1, les mélodies ne cèdent plus leur place. L’autopilote écrit `listen 0.5` dans les styles qui vivent de la tension (Goa, forest, dark psy, schranz) et `listen 1` ailleurs. Peak Time et București gardent leurs propres règles. Retire la ligne pour entendre les pistes telles qu’elles sont écrites.

`node outils/frottements.cjs` compte les heurts avec et sans cette écoute. `node outils/justesse.cjs` vérifie la hauteur réelle de chaque instrument. `node outils/rugosite.cjs style` cherche la piste qui trouble un mix.

## Mes samples

**Piste → Mes samples**, ou le même bouton dans **Sons**, ouvre la bibliothèque. On y dépose plusieurs fichiers à la fois, jusqu’à 24 Mo et 60 secondes chacun. Le moteur propose un rôle, la durée en mesures d’une boucle et la hauteur d’une note. Ces trois valeurs se corrigent dans la liste : l’analyse peut se tromper d’octave ou de rôle.

```
hat "0 3 2 5" sound @ma-boucle chop 8 fit 1 stretch 1
top @ma-boucle .5
lead "0 2 4" sound @guitare
clap "~ x ~ x" layer @mon-clap .4
```

- `top @nom` étire la boucle au tempo du titre sans changer sa hauteur.
- `stretch 1` fait de même pour une piste. Sans lui, `fit` change aussi la hauteur.
- `chop` cale ses tranches sur les attaques proches du son.

Les fichiers restent dans ce navigateur. Un code partagé ne contient que le nom du son. Sur un autre poste, `sound @nom` revient au timbre de la piste, et `layer`, `top` et `cues` se taisent.

La case **L’autopilote peut s’en servir** est décochée au départ. Cochée, elle laisse l’autopilote choisir parmi ces sons selon leur rôle, environ deux fois sur trois quand un son convient à la place. Vérifie les droits de tes fichiers avant de publier un enregistrement.

## Ce que fait l’autopilote

Chaque famille de styles a son armoire de sons. Le titre y choisit une fois ses doublures, sa boucle et ses gestes, puis les garde. La boucle attend le thème, sort pendant le break et revient après. Les styles sombres reçoivent moins de matière aiguë.

Jungle, drum and bass et breaks découpent maintenant une batterie enregistrée.

`node outils/matiere.cjs` compare chaque style avec et sans cette matière : niveau, grave, médium, aigu et crête.
