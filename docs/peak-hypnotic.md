# Peak Time et Hypnotic en code live

## Essayer dans Composition

Dans Hypnotic, déplacer la première note du `ping` d’une double croche, évaluer, puis placer un `_` devant `ping` et évaluer de nouveau. Le tom et la FM suivent les espaces laissés libres. Remettre le ping et retirer `avoid ping` sur une des deux lignes pour entendre la différence.

```text
bpm 130
scale f# phrygian
kick "x*4" gain .75
ping "[~ ~ 0 ~ ~ ~ 2 ~ ~ ~ 0 ~ ~ ~ ~ ~]" sound ceramique gain .54 decay .26
tom "x(5,16,3)" tune -5 snap .48 decay .16 gain .4 avoid ping
fm "{0 ~ ~ 4 ~}%16" gain "{.38 .18 .23 .32 .17 .26 .21}%16" decay .085 hpf 320 avoid ping
```

`avoid` lit les attaques écrites de l’autre voix de la même platine, après ses transformations et son masque. Une voix coupée dans le code, absente ou à gain nul ne réserve aucune place. La référence peut être numérotée, par exemple `avoid ping2`. Si les deux voix se désignent mutuellement, chacune regarde la partition initiale de l’autre, une seule fois.

La règle porte sur les cases de la grille à 16 pas avant le swing et le placement humain. Elle laisse les tenues, les résonances, les retours d’effets et les faders du mixeur indépendants. Elle ne sépare pas deux autres voix qui répondent au même ping.

## Cinq passages à comparer

| Titre | Graine du set | Mesures | À écouter |
| --- | ---: | ---: | --- |
| Impact Zone | 918 | 49–56 | Le duo de notes tenues, la réponse seule puis le vide avant la reprise |
| Mass | 319 | 49–56 | L’attaque de `sound cuivre` et l’extinction des harmoniques latérales |
| Pressure Door | 603 | 81–88 | Le filtre du riff en unisson au retour de la batterie |
| Hollow | 4242 | 41–48 | Les accents FM changent de place sous la lamelle |
| Tide Table | 918 | 89–96 | La peau remplace la goutte. Écouter le ping en céramique et la hauteur du tom |

**Peak Time.** La réponse reprend une note du geste initial et cherche la note de l’accord la plus proche dans le registre de la réponse. Quand la nappe porte le titre sans soliste, l’écho croisé ne part que sur certaines mesures. Le filtre suit la forme du titre. Les appels longs peuvent garder le cuivre ouvert `horn`. Le cuivre feutré se réserve les réponses courtes et certains stabs. Les titres percussifs gardent leurs silences.

**Hypnotic.** La boucle FM de 5, 7 ou 9 pas tourne sous les accents de 7, 5 ou 5 pas respectivement. Le filtre passe-haut de la FM laisse le bas au tom et à la basse. Sur le tom, `snap .48` raccourcit la glissade à 18 ms au maximum et fait entendre la hauteur prévue par `tune`. Les harmoniques de `sound ceramique` s’effacent les premières. La rondeur de la fondamentale reste audible sur le fond de cordes `halo`.

Ces décisions reprennent les exercices sur [l’annonce filtrée](../recherche/base/index.html#liste=conseils&niche=peakTek&fiche=1093), [le riff court](../recherche/base/index.html#liste=conseils&niche=peakTek&fiche=1103), [les cycles indépendants](../recherche/base/index.html#liste=conseils&niche=hypnotic&fiche=240) et [l’alternance des attaques](../recherche/base/index.html#liste=conseils&niche=hypnotic&fiche=1407).

## Mesures et limites

Le test parcourt les mêmes 32 graines dans chaque niche, dix positions par titre et huit mesures par position. A désigne la version publiée `58f521f`. B désigne cette révision. Les chiffres comptent des événements de partition.

| Indicateur | A | B |
| --- | ---: | ---: |
| Peak Time · attaques de la nappe sur les huit mesures choisies d’Impact Zone, notes de l’accord comptées séparément | 48 | 11 |
| Peak Time · fins de phrases du soliste sur l’accord, lorsqu’il joue | 280/280 | 280/280 |
| Hypnotic · attaques de tom ou FM tombant sur une case du ping | 2 160 | 0 |
| Hypnotic · cases jouées par le ping | 3 760 | 3 762 |
| Hypnotic · événements FM | 19 158 | 13 033 |
| Hypnotic · fins de phrases du ping sur l’accord, lorsqu’il joue | 248/273 | 252/273 |

Les 21 autres fins de phrase Hypnotic peuvent laisser une tension modale. Le contrôle porte sur la dernière note et sur les accords de la grille. Il ne permet pas de conclure que chaque rencontre sonore est consonante ou qu’un set entier fonctionne en club.

Depuis la racine du dépôt, avec Node, Chrome et `playwright-core`, on peut comparer la page de référence et la page courante. Le second argument de l’outil d’écoute désigne un fichier HTML de référence. Les prises de huit mesures sont égalisées à −20 LUFS pour la comparaison, indépendamment du niveau du master en concert.

```sh
node tests/techno-live.cjs
node tests/techno-live.cjs reference.html --mesure
node outils/ecoute-direction.cjs ecoutes reference.html peakTek:918:48 peakTek:319:48 peakTek:603:80 hypnotic:4242:40 hypnotic:918:88
node tests/transport.cjs peakTek
node tests/transport.cjs hypnotic
```

Les tests de transport vérifient le déclenchement des deux platines et simulent la reprise sur le contrôleur. Le matériel et la diffusion en salle restent à écouter.
