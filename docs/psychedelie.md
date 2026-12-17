# Huit reels psytrance

[Manuel](manuel.md) · [Gestes algorave](algorave.md) · [Ce que le catalogue a donné](recolte.md) · [Tribal](tribal.md)

Passe du 17 décembre 2026, à partir de `main` à `aca4c1d`. Huit publications courtes ont été regardées image par image : les notes, les hertz et les motifs ci-dessous sont lus à l’écran. Seuls les procédés sont repris. Aucun son, dessin, texte ou mélodie de leurs auteurs n’entre dans le projet.

**État : écrit et mesuré, pas encore validé à l’oreille.**

## Ce que montrent les sources

| Source | Ce qu’on y lit | Ce qui en reste |
| --- | --- | --- |
| [Protonix Academy, lead psytrance](https://www.instagram.com/reel/DgglSL8ShCs/) | 145 BPM, une dent de scie en doubles croches. Passe-bas, résonance, enveloppe par note, accents sur les sauts, puis un arc lent du filtre sur quatre mesures, de 480 Hz à 3,4 kHz. Écho en croches pointées. Les notes ne changent jamais | `:arc`, idée `twist` |
| [Maxim Codex, Goa et Julia](https://www.instagram.com/reel/Df4x1cXh-8w/) | 142 BPM. Le kick agrandit une fractale d’un cran, la basse fait tourner sa graine, la ligne acide pousse les couleurs, le retour ouvre un miroir | image `fractale` |
| [Maxim Codex, Goa](https://www.instagram.com/reel/DfFfpgTBwki/) | Même grille : basse sur les deux doubles croches qui suivent le kick, 303 à dix notes sur seize, lead à seize | place de la basse, 303 qui respire |
| [Maxim Codex, forest](https://www.instagram.com/reel/DfSXo8gBWy0/) | 146 BPM. Shaker en douze contre un kick droit, djembé en doubles croches, puis un solo de djembé au retour | shaker en douze, solo de peau |
| [Travel Time, cellules rythmiques](https://www.instagram.com/reel/DWE34bYxNdL/) | Le même kick sous deux basses. « Indonesia » : trois doubles croches égales. « Japan » : un fantôme au tiers du temps, une note forte aux deux tiers, positions mesurées sur l’écran | mesure en ternaire |
| [Dazeplex, six sous-genres](https://www.instagram.com/reel/Db_rwJeo8nO/) | Image signalée « contenu IA ». Full-on 138 à 150 BPM, progressive 128 à 145, Goa 135 à 145, dark et forest 140 à 150, psycore et hi-tech 150 à 200 et plus | rien à changer : seule la darkpsy du moteur, à 154, dépasse un peu |
| [Zeridium, Synplant 2](https://www.instagram.com/reel/DKt4h-WNFzt/) | Un synthétiseur qui fait pousser des variantes d’un son à partir d’une graine | à faire |
| [Perplex On, effets à la main](https://www.instagram.com/reel/DgfqAj7xb8H/) | Seize pads, un effet tant que le doigt appuie, la pression règle sa force : grain, gel, écho, filtre, lecture inverse, bande qui s’arrête | à faire |

## Ce qui n’allait pas

Relevé sur les 19 niches psytrance et trance, avant la passe :

- Dans cinq niches (full-on, progressive, offbeat, twilight, psy tek), la ligne vedette gardait un timbre fixe. C’est le défaut « dur et statique » que le premier reel corrige.
- En Goa, le lead et la 303 jouaient tous deux seize notes sur seize, alors que la fiche de la niche annonce la seconde « dans les trous de la première ». Deux titres voisins se ressemblaient donc beaucoup.
- En Goa et en Raw Trance, la basse au galop se plaçait toujours au même endroit.
- Un balayage de filtre avançait en hertz. L’oreille compte en octaves : un trajet de 480 à 3 400 Hz passait l’essentiel de son temps en haut.

## Ce que tu peux écrire

```text
bpm 145
scale e phrygian
kick "x*4"
bass "[~ 0 0 ~]*4" psy .8
acid "0 0 7 0 1 0 5 0 0 3 0 7 1 0 5 0" gain .5 reso 14 cut 480..3400/4:arc delay .3
visu fractale ambre
```

| Geste | Code |
| --- | --- |
| Un filtre compté en octaves | `cut 480..3400/4:arc` |
| La basse « Japan » | `bass "[~ 0 0]*4" gain "[.7 .35 .75]*4" psy .8` |
| Elle revient une mesure sur quatre | `bass "<[~ 0 0 0]*4!3 [~ 0 0]*4>" psy .8` |
| La basse collée au kick | `bass "[~ 0 0 ~]*4" psy .8` |
| Un shaker en douze sur un kick droit | `hat "[x x x]*4" gain "[[.6 .28 .4]*4]"` |
| La fractale | `visu fractale rose` |

`:arc` demande deux valeurs au-dessus de zéro.

## Ce que fait l’agent

| Geste | Où | Quand |
| --- | --- | --- |
| `twist`, la torsion : les notes restent, le filtre parcourt un arc de quatre mesures, les sauts prennent l’accent | Toute ligne rapide à une voix. Une chance sur trois dans les styles à ligne acide, une sur neuf ailleurs | Pendant le titre, comme les autres idées |
| Une mesure en ternaire. Basse, charleston et ligne y vont ensemble, le kick reste droit | Basses qui remplissent les trous d’un kick à quatre temps | Quatrième mesure de la marche et du sommet, trois titres sur cinq |
| Shaker en douze | Forest, darkpsy, zenonesque, psychill, suomi | Marche et sommet, un titre sur deux |
| Solo de djembé, la ligne FM se tait une mesure sur deux pour l’écouter | Les mêmes, quand une peau joue déjà | Première phrase du retour |
| La 303 respire | Goa et nitzhonot | Trois titres sur quatre |
| Basse juste derrière le kick, qui raccourcit un peu | Goa et Raw Trance | Deux titres sur cinq |

La torsion a son propre tirage. Un titre qui ne la tire pas garde l’idée qu’il avait. Le titre change en revanche là où la basse, la 303 ou les peaux ont changé.

## La Fractale

`visu fractale` dessine un ensemble de Julia vu depuis un point fixe qui repousse tout ce qui l’approche. Agrandir la vue par le multiplicateur de ce point redonne exactement la même figure. Chaque kick avance donc d’un cran, sans fin et sans perte de précision.

- Le **kick** fait tomber d’un cran. Sans kick, la chute devient régulière.
- Tant que la **basse** joue, la graine tourne sur un petit cercle. Les **voix mélodiques** poussent les couleurs vers l’extérieur.
- Quand le groupe est au complet, la spirale passe de trois à cinq bras et s’ouvre en **miroir**. Dans un break, elle se referme.

Elle occupe la place 14. Spout et NDI demandent le pont de cette version : un pont plus ancien reçoit le Prisme.

## Mesures

| Contrôle | Avant | Après |
| --- | ---: | ---: |
| Plus grand écart de niveau par niche, 16 niches, 64 rendus | | 0,14 dB |
| Écart entre titres d’une même niche, moyenne et maximum | 0,67 et 1,20 dB | 0,66 et 1,18 dB |
| Styles qui peuvent porter la torsion, et qui la tirent sur 742 titres | | 37 et 33 sur 53 |
| Mesures en ternaire où le charleston suit, sur 540 titres | | 72 sur 74 |
| Une image 1920 × 1080 de Fractale, RTX 5070 Ti portable | | 1,7 ms |

Dans le mix complet, la nouvelle place de la basse en Goa change le plus de choses : la différence avec l’ancienne version est à 3,6 dB sous le mix. Le solo de djembé est à 11 dB dessous, la torsion à 12 ou 13 dB, le shaker en douze à 19 dB. La torsion et le shaker sont donc discrets.

La Fractale calcule jusqu’à 160 étapes par pixel. Son coût n’a pas été mesuré sur une carte graphique intégrée.

## À faire

- Des effets tenus à la main sur les pads, avec la pression ou la durée pour régler leur force.
- Faire pousser des variantes d’un son à partir de celui qui joue, et garder la meilleure.

`tests/psychedelie.cjs` vérifie l’arc, les notes inchangées de la torsion, les deux places de la basse, la mesure en ternaire, les peaux, le raccord de la fractale et son miroir.
