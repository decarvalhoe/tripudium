# Ce que le catalogue a donné

[Manuel](manuel.md) · [Les cinq premiers gestes](gestes-du-live.md) · [Bibliothèque du live](atelier-bucuresti.md)

Passe du 16 décembre 2026, à partir de `main` à `3498f27`. Le [catalogue](ressources-musicales.json) réunit 180 fiches : 108 publications de Deconstruct Lab, 5 leçons mesurées et 67 pages du web. Jusque-là, cinq gestes seulement en étaient tirés, et l’agent ne les jouait de lui-même qu’à București.

Cette passe relit tout le fonds, y compris les légendes d’origine gardées hors du dépôt. Elles donnent des pas, des hertz et des millisecondes. Ce document dit ce qui se joue maintenant, où, et ce qui reste dehors.

## Le bilan des 180 fiches

| État | Fiches | Sens |
| --- | ---: | --- |
| Jouée | 74 | Une commande, une idée de l’agent, un instrument ou une image en vient |
| Déjà là | 63 | Le moteur savait le faire avant cette passe |
| Repère | 37 | Annonce, entretien ou documentation d’un autre logiciel |
| Écartée | 6 | Incompatible avec le studio, avec la raison |

Chaque fiche porte un champ `emploi` avec son état, les commandes concernées et une note. La page de recherche les affiche et les filtre :

```sh
node outils/ressources.cjs /tmp/bibliotheque.html
```

Les réglages ci-dessous sont des adaptations. Aucun son, fichier MIDI ou texte des sources n’entre dans le projet.

## Ce que tu peux écrire

Sept études s’ouvrent depuis **Composition → Techniques → Deconstruct Lab · le reste du catalogue**. La platine A joue sans le procédé, B avec.

| Étude | Code | Ce qu’on entend |
| --- | --- | --- |
| 12 | `cross .5` | Écho croisé. La gauche répond au bout de trois doubles croches, la droite au bout de cinq, et chacune nourrit l’autre |
| 13 | `bloom .6` | La note reste sèche. La pièce attend 32 ms puis s’ouvre, avec un premier reflet à 19 ms à gauche et 31 ms à droite |
| 14 | `preecho 3 3/16 .6` | Un écho à l’envers : trois répétitions avant la note, de plus en plus fortes, qui arrivent au centre avec elle |
| 15 | `inhale .7` | Une réverbération inversée monte pendant six doubles croches et s’arrête sur l’attaque. Il faut un silence avant la note |
| 16 | `every 8 lock` | Sillon fermé : la mesure se bloque sur une demie, un quart, un huitième, puis deux seizièmes |
| 17 | `pli .08..0.8/9:tri` | L’onde se replie sur elle-même. Il ne reste que les harmoniques impaires |
| 18 | `hocket 1/2` et `hocket 2/2` | Une phrase partagée entre deux instruments |

`cross`, `bloom` et `inhale` acceptent une valeur de 0 à 1, un balayage ou un motif. Une voix peut nourrir plusieurs retours à la fois. Le kick et les basses en sont exclus pour garder le grave au centre.

Quatre cartes sans étude utilisent le langage existant : un filtre de sept mesures sous une boucle plus courte, un accent tous les trois pas, une seule frappe lancée dans l’écho une mesure sur deux, et un filtre réglé juste à côté de la vitesse de la boucle.

Le piano roll, l’export MIDI et les modèles connectés voient les notes de `preecho`, `lock` et `hocket`, qui sont de vraies notes. `inhale` n’en ajoute aucune : le moteur lit la prochaine attaque dans la partition et prépare le souffle.

## Cinq instruments de plus

| `sound` | Nom | Construction |
| --- | --- | --- |
| `plate` | Plaque vibrante | Un choc réveille dix modes d’une plaque ronde. Leurs rapports viennent des fonctions de Bessel |
| `lpg` | Frappe optique | Deux opérateurs FM derrière une porte qui ferme le filtre et le volume ensemble |
| `swarm` | Essaim de phases | Une voix, six ombres désaccordées, l’octave grave et deux formants mobiles |
| `pipes` | Tuyaux bouchés | Deux rangs à sept centièmes d’écart, harmoniques impaires, attaque soufflée |
| `steel` | Acier FM | Deux sinus au rapport √2. L’attaque métallique et le corps ont chacun leur durée |

La banque passe de 92 à 97 sons. Ils sont alignés au même niveau que les autres par `outils/timbres.cjs`.

## Ce que l’agent joue

Chaque titre reçoit **une idée** au premier plan et **une fin de break**. Les quinze idées et les six fins sont ouvertes aux 53 styles : les 45 niches, București, les dix villes et Peak Time compris, et les huit styles de base.

Le moteur n’applique pas une liste par genre. Il écrit le titre, lit sa partition, puis écarte les idées qu’elle ne peut pas porter. Le souffle demande un silence avant la note. La boucle impaire demande une ligne, pas un accord tenu. Chaque style garde des préférences, qui passent devant les autres dans le tirage. La graine décide du reste.

Le choix n’utilise aucun tirage du compositeur : la forme, la grille d’accords et le thème du titre ne bougent pas quand une idée change. Les prises enregistrées gardent leur code.

L’idée suit la forme : une question dans la troisième section, l’énoncé complet dans la quatrième, rien au retour du break, puis une réponse plus fournie. Elle se tait dans les entrées, les sorties et le réglage sobre. Deux titres voisins qui portent la même idée coûtent des points au moment de choisir le suivant.

| Idée | Ce qui change | Fiches |
| --- | --- | --- |
| `comet` | Boucle impaire sous un filtre dont la période n’a aucun facteur commun avec elle | DL074, DL076, DL077, DL080 |
| `odd` | Une ligne de seize pas passe à neuf, onze ou treize pas, avec ses accents et ses glissés | DL085, DL088, DL091 |
| `wheel` | L’accord tourne sur sept, onze ou treize pas et dérive pendant tout le titre | DL075, DL087 |
| `pair` | Deux accords sur la même racine. Seule la tierce monte à la quarte. Si `listen` déplace aussi une autre voix ou change le nombre de notes, la mesure garde son accord initial | DL003, DL046, DL051 |
| `lean` | Deux doubles croches de basse penchent vers la note qui nomme le mode | DL034, DL044, DL045, DL047 |
| `three` | Un accent tous les trois pas sur le charley ou la percussion. Sur des triolets, un accent toutes les quatre notes | DL024, DL029 |
| `throw` | La dernière frappe d’une mesure sur deux part dans l’écho croisé. La caisse ou la fin du thème passent en premier | DL031, DL035, DL036 |
| `cross`, `bloom`, `inhale`, `preecho` | Les retours ci-dessus, sur l’accord ou la voix qui répond | DL071, DL060, DL039, DL038 |
| `sweep`, `shuttle`, `pickup`, `dubsend` | Les gestes de București, ouverts à toutes les partitions qui les supportent | DL067 à DL070 |

| Fin de break | Ce qui change | Fiche |
| --- | --- | --- |
| `floor` | Le grave revient seul, deux mesures avant le kick | DL013 |
| `lock` | Les voix aiguës se bloquent pendant que le coupe-bas monte | DL037 |
| `inhale` | La pièce inspire vers chaque accord, puis deux pas restent vides | DL039 |
| `announce` | L’accord s’annonce de plus en plus fort | DL038 |
| `late` | Au retour, une voix seule prend le premier temps. Le groupe tombe sur le deuxième | [DJ_Dave](algorave.md#la-forme-de--fail-safe-), Solberg et Dibben |
| `ladder` | Le couvercle remonte par quatre marches pendant le break | [DJ_Dave](algorave.md#la-forme-de--fail-safe-) |

Au survol du timbre, sous le nom de la niche, le studio affiche l’idée du titre et ses fiches. Dans **Composition → Techniques**, les 53 repères donnent accès aux [fiches et sources](../recherche/base/README.md).

### Ce que le moteur refuse

Ces limites viennent des mesures, pas du genre :

- **Basse tenue.** Sur une ligne courte, le réglage de `pickup` tient compte de la durée des notes et compense la perte de niveau. À partir de 2,3 doubles croches en moyenne, la pédale garde son niveau et sa durée. Seules les réponses brèves peuvent recevoir une anticipation, avec au moins six coups répartis sur deux mesures.
- **Grave trop bas.** `lean` ne descend pas sous 41 Hz, sauf si la ligne y joue déjà.
- **Voix trop discrète.** `sweep` demande une tenue assez longue et assez forte pour que le filtre s’entende. Sur les nappes liées, le calcul compte la durée réellement couverte une seule fois, même quand plusieurs notes se superposent.
- **Ligne dense.** L’envoi de `cross` baisse au-delà de quatre frappes par mesure, sinon les échos s’empilent.
- **Nappe inversée.** Le souffle final ne la coupe pas : elle mène déjà au temps fort.
- **Recouvrement de deux titres.** Les idées qui touchent au grave attendent la fin du relais.
- **Peak Time.** Ses proportions sont mesurées sur disques. Une idée y est refusée si l’accord et la signature jouent dans la même mesure, si une note sort de la triade, si la basse entre dans le break ou si le roulement de caisse perd des coups.
- **Signatures de genre.** Le dembow, le demi-temps et les breaks gardent leur caisse claire. Elle ne se tait jamais une mesure et ne cède pas le premier temps. Peak Time garde son kick sur les quatre temps.
- **Nappe ou basse tenue au retour.** Un accord long entre un temps plus tard. Si la basse n’a qu’une note dans la mesure, la reprise retardée est refusée.
- **București.** Ses cinq gestes restent écrits par son propre directeur. Un titre reçoit soit l’un d’eux, soit une idée commune.

### Instruments et images

Les instruments de l’atelier peuvent remplacer le soliste ou une percussion dans toutes les niches, avec un tirage à part qui ne déplace pas le reste de l’ensemble. Sur 120 titres par niche, 30 % des titres en font entendre au moins un. Peak Time n’en reçoit que rarement, dans sa signature. Une graine d’avant peut donc changer de soliste.

Pour l’image, la scène principale d’une niche ne change pas. Deux titres sur trois prêtent la respiration ou la montée à une autre image, le plus souvent une de celles qui lisent la partition.

## Ce que l’image montre

Cinq générateurs lisent la partition au lieu d’écouter le son. Une attaque n’apparaît que si elle est écrite, audible et sur la platine que la salle entend. Il n’y a donc ni seuil à régler ni frappe manquée.

| `visu` | Image |
| --- | --- |
| `rebond` | Une balle par piste. La hauteur de l’arche vient de l’écart entre deux attaques : un long silence lance haut |
| `horloge` | Une roue par piste, une dent par attaque. Celle de midi est en train de sonner. Les boucles impaires glissent entre les autres |
| `phare` | Un faisceau par geste. L’attaque l’allume, la hauteur de la note l’oriente, une voix qui se tait l’éteint |
| `plaque` | Du sable sur une plaque vibrante. Deux hauteurs de la partition choisissent la figure, le kick soulève les grains |
| `fractale` | Une spirale qui s’enfonce d’un cran à chaque kick et s’ouvre en miroir quand le groupe est au complet. Ajoutée avec la [passe psytrance](psychedelie.md#la-fractale) |

Sans lecture en cours, ces images suivent un motif de démonstration. Avec une entrée audio externe, il n’y a pas de partition à lire : elles gardent ce motif et seule leur lumière suit le son.

Les numéros des anciennes images ne changent pas, donc les affectations MIDI et OSC non plus. Les nouvelles occupent les places 9 à 12, `fractale` la place 14. Vers Spout et NDI, il faut le pont de cette version. Un pont plus ancien reçoit Ondes, ou Prisme s’il connaît déjà les autres.

## Mesures

Ces mesures historiques comparent la première récolte à `3498f27`. Celles de la version ouverte à tous les styles [viennent plus bas](#ouverture-à-tous-les-styles). L’écriture des thèmes a son propre document, [Écriture mélodique](melodie.md).

| Contrôle | Avant | Après |
| --- | ---: | ---: |
| Écart moyen de niveau entre trois titres d’une niche, 45 niches | 0,66 dB | 0,64 dB |
| Plus grand écart | 1,56 dB | 1,55 dB |
| Niveau intégré, 176 mesures hypnotiques | −15,57 LUFS | −15,62 LUFS |
| Niveau intégré, 176 mesures deep | −15,73 LUFS | −15,83 LUFS |
| Perte en mono, les mêmes sets | −0,05 et −0,05 dB | −0,05 et −0,07 dB |
| Même soliste deux titres de suite, sur 945 voisinages | 2 | 1 |
| Même rythme de thème deux titres de suite | 13 | 13 |
| Frottements sur les notes exposées, 1 080 titres | 1,37 % | 1,46 % |

Le niveau d’une niche bouge de 0,39 dB au plus, en techno industrielle. Les stéréos s’élargissent un peu, surtout en deep et en bleep, à cause de l’écho croisé et de la pièce. Sur ces deux sets de quatre titres, la distance de timbre entre titres baisse, de 23,9 à 22,1 et de 35,4 à 24,0, et la distance harmonique monte. L’échantillon est trop petit pour conclure.

En lecture réelle dans Chrome, avec une nouvelle image à l’écran, 78 secondes de deep et de psycore ont joué 1 249 et 3 024 notes sans retard ni perte, à 60 images par seconde.

**Audibilité.** Au premier essai, les idées écrites dans les notes ressortaient bien et les retours se perdaient sous les autres pistes. Les dosages ont été relevés après mesure. Le relevé compte les doubles croches où la différence entre les deux versions est à moins de 10 dB du mix, entre 260 et 5 200 Hz. Il compare le même titre avec et sans l’idée, sur quatre mesures.

| Idée | Exemples, en part des doubles croches |
| --- | --- |
| `odd` | Acid 61 %, Hard 63 %, Gabber 78 % |
| `wheel` | Minimale 39 %, Broken 72 %, Deep 66 % |
| `comet` | Hypnotique 56 %, Progressive 34 % |
| `bloom` | London 59 %, Paris 45 %, Berlin 28 % |
| `cross` | Croydon 30 %, Gauteng 31 %, Bristol 11 % |
| `inhale` | Vienne 27 %, Berlin 20 %, London 3 % |
| `throw` | Croydon 22 %, San Juan 9 %, Schranz 3 % |
| `lean`, `pair` | 0 à 14 %. Une ou deux notes par phrase, la nuance est voulue |

`throw` et `inhale` restent discrets dans les niches denses. Le chiffre dit qu’un changement ressort du mix, pas qu’il plaît.

### Ouverture à tous les styles

La référence est la première récolte, `0b12527`, aux mêmes graines. La version mesurée réunit l’ouverture des idées et l’[écriture mélodique](melodie.md). Les écarts viennent donc des deux.

| Contrôle | Première récolte | Version intégrée |
| --- | ---: | ---: |
| Écart moyen de niveau entre trois titres d’une niche, 45 niches | 0,64 dB | 0,63 dB |
| Plus grand écart | 1,55 dB | 1,42 dB |
| Couples niche et soliste, 1 080 titres | 261 | 367 |
| Même soliste deux titres de suite, sur 945 voisinages | 1 | 1 |
| Frottements sur les notes exposées | 1,46 % | 0,92 % |
| Même rythme de thème deux titres de suite | 13 | 37 |

La dernière ligne recule. Goa et Raw Trance en portent 34 sur 37 : leurs lignes pivot courent en doubles croches, et deux titres voisins y partagent souvent le même rythme. Les 43 autres niches passent de 13 à 3.

Sur douze titres, une niche fait entendre de 4 à 10 idées différentes. Deux titres voisins portent la même idée dans 6 % des cas et la même fin de break dans 22 % des cas. Dans un set continu, 97 % des phrases qui annoncent une idée la gardent après la direction en direct.

Avant l’écriture mélodique, chaque idée a été comparée avec et sans, sur cinq styles. La plus lourde ajoute 0,9 dB au mix, la plupart moins de 0,2 dB.

Cinq niches jouées dans Chrome, dont Peak Time et București, ont donné 3 339 notes. Aucune n’a été perdue, une seule est partie en retard, à 60 images par seconde. Le niveau intégré des sets longs et la perte en mono n’ont pas été remesurés.

## Ce qui n’est pas repris

- **La hauteur qui baisse à chaque écho** (DL022). Il faudrait des lignes de retard instables, alors que l’écho du studio est calé sur la platine.
- **Les films générés image par image** (DL093, DL094). Le moteur dessine, il ne rejoue pas de séquence.
- **La copie granulaire du son en direct** (WEB065). Aucun traitement du studio ne relit ce qu’il vient de jouer.
- **La cloche échantillonnée sur la basse** (WEB007). Aucun échantillon tiers n’entre dans le projet.
- **Ré1 à 41 Hz** (DL081). C’est un mi1. Les autres idées de cette fiche sont reprises par ailleurs.

Trois reprises sont partielles : la plaque a dix modes au lieu de seize, `pli` n’a pas les deux coupures mobiles de l’original, et Tuyaux bouchés n’a pas d’image.

## Vérifier

```sh
node tests/recolte.cjs
node tests/ressources.cjs
node tests/gestes.cjs
```

`recolte.cjs` contrôle le langage, la montée et l’arrêt du souffle, la place des reflets et des deux têtes d’écho, le repliement, chaque idée sur chaque partition qui l’accepte, dans les 53 styles, la correspondance entre l’image et la partition pendant la lecture, le repli pour un ancien pont, les études 12 à 18 et les commandes citées par les 180 fiches.

Personne n’a encore écouté ces changements en salle. Les premières choses à juger à l’oreille : la fréquence du souffle dans un set long, le sillon fermé avant le retour, et l’écho croisé dans les niches rapides.
