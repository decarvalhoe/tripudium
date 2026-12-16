# Bibliothèque du live · București

Relevé des 15 et 16 décembre 2026. La [première étude](rominimal.md) décrit les instruments et l’audition des candidats. Cette passe porte sur ce qu’on entend lorsque le motif revient, l’articulation de la basse et la prise de relais entre deux titres.

## Retrouver une technique

Le [catalogue lisible par programme](ressources-musicales.json) rassemble **180 fiches**. Un identifiant désigne une fiche, indépendamment de son rang dans les résultats de recherche. Le champ `piste` est une proposition pour Tripudium. Le champ `mesure` rapporte les observations sur les exemples fournis. Le champ `emploi` dit ce que la fiche est devenue dans le studio. Le [bilan de la récolte](recolte.md) le résume. Les identifiants DL sont internes au relevé, distincts de la numérotation des études de l’auteur.

| Origine | Fiches | Portée |
| --- | ---: | --- |
| [Profil Deconstruct Lab](https://www.instagram.com/deconstruct_lab/) | 108 | 106 reels et 2 photos accessibles. Relevé des légendes et des permaliens, dont une collaboration. |
| Techno Lessons 001 | 5 | Analyse du pack remis par l’utilisateur. Chaque mesure est reliée à la publication correspondante. |
| Ressources web | 67 | Ateliers, entretiens, critiques, documentation, discussions, pages du studio et sept descriptifs publics de cours. |

Deux parcours de la grille et la vérification de l’onglet Reels ont donné 108 liens distincts pour 109 annoncés. L’écart reste inexpliqué. DL106 et DL107 ont la même légende. Il y a donc 107 textes distincts, annonces comprises. Ces chiffres ne représentent ni 180 techniques uniques ni un visionnage des vidéos. Les programmes de cours ne documentent que les éléments visibles de leur description. Les présentations de fabricants sont classées séparément.

```sh
node outils/ressources.cjs /tmp/bibliotheque.html
node tests/ressources.cjs
```

La page autonome permet de croiser des thèmes, de filtrer les sources et de rechercher une fiche par artiste, mot ou identifiant. La consultation ne fait aucun appel réseau. Un clic sur une source ouvre le site correspondant. Les textes originaux et les médias du pack restent hors du dépôt. Pour chaque nouvelle notice, conserver l’URL directe, préciser si la page décrit un produit ou un cours et séparer les faits de l’essai proposé.

## Profils à collecter

Profils à récupérer pour enrichir le catalogue de Tripudium lors d’une prochaine collecte.

| Profil | Statut | Ajouté le |
| --- | --- | --- |
| [@synthesisbuddy](https://www.instagram.com/synthesisbuddy/) | À fetch | 2026-12-16 |

## Ce que l’agent utilise

L’agent local applique les règles musicales ci-dessous sans charger le catalogue en concert. Le guide envoyé aux modèles facultatifs inclut une direction choisie parmi les huit sensibilités de la niche. Les 220 caractères disponibles privilégient le contexte harmonique, le geste du morceau et, quand il reste de la place, le timbre de la voix et de son accompagnement. Les légendes, les textes des guides et les fichiers personnels ne sont jamais injectés dans les requêtes par cette fonction. Aucun modèle n’a été réentraîné.

### Cinq expériences contrôlées

[Les cinq gestes dans le studio](gestes-du-live.md) décrit les réglages, les conditions de jeu et le banc d’écoute. Dans **Composition → Techniques → Deconstruct Lab**, les liens numérotés ouvrent chaque étude sur les deux platines.

L’archive Techno Lessons 001 contient 34 séquences MIDI, cinq WAV et onze documents. Les cinq arrangements comportent chacun 50 mesures à quatre temps avec 960 ticks par noire. Les WAV sont en virgule flottante à 48 kHz. Les guides décrivent des gestes d’effets à reconstruire. Les notes MIDI seules permettent d’étudier les attaques, durées et vélocités.

| Étude | Fait vérifiable | Application et limite |
| --- | --- | --- |
| [07 · Pocket](https://www.instagram.com/deconstruct_lab/reel/Df7cckmDK7w/) | À 132 BPM, le A contient huit notes sur deux mesures. Le B en compte dix, dont deux courtes de 45,93 ms. La durée médiane passe de 154,83 à 85,23 ms. | `pickup` articule les contretemps et la levée. Le directeur ménage une réponse glissée une mesure sur deux sur les basses courtes. |
| [08 · Afterimage](https://www.instagram.com/deconstruct_lab/reel/Df7yci6j0EN/) | Deux frappes de rim sur deux mesures. Trois doubles croches valent 340,91 ms à ce tempo. | `dubsend` crée six répétitions filtrées, alternées en stéréo et atténuées au kick. Le directeur espace les attaques avant de les envoyer. |
| [09 · Escapement](https://www.instagram.com/deconstruct_lab/reel/Df7zCPGj6vg/) | À 133 BPM, les seize frappes intermédiaires se déplacent de 48 ticks chacune. Les seize ancrages, hauteurs et vélocités restent identiques entre les deux clips. | `shuttle` règle ensemble placement, accents et durée. Le test de la grille retrouve les 22,56 ms à pleine profondeur, y compris avec un swing global. |
| [10 · Isobar](https://www.instagram.com/deconstruct_lab/reel/Df75E1LCYTu/) | Cinq notes tenues 14,328 s à 134 BPM, soit huit mesures. Le déplacement du filtre est décrit dans le guide. | `sweep` ouvre les deux canaux avec un décalage de 36°. Le filtre suit huit mesures, même si l’accord change toutes les deux mesures. |
| [11 · Undertow](https://www.instagram.com/deconstruct_lab/reel/Df88S9oDHQf/) | Le maximum spectral est à 52,78 Hz pour le kick et 52,40 Hz pour le retour traité. Une fenêtre de Hann sur le retour donne 99,8 % de l’énergie entre 35 et 190 Hz. | `undertow` construit une pièce mono à partir du kick de la platine. Le directeur la réserve aux suspensions sans basse et ferme l’envoi deux temps avant la reprise. La réponse impulsionnelle est synthétique. |

Deux légendes, DL081 et DL091, associent environ 41 Hz à ré1. Avec la4 à 440 Hz et do4 au MIDI 60, ré1 vaut 36,71 Hz et mi1 vaut 41,20 Hz. Le rapport s’appuie sur le numéro MIDI et la formule `440 × 2^((m − 69) / 12)`. Un maximum spectral de kick décrit l’énergie de l’échantillon, sans garantir une note perçue.

## Références de travail et différences de sensibilité

- **Construire le temps long.** Le [reportage sur RPR et la scène roumaine](https://xlr8r.com/features/romania-exquisitely-elusive/) relie Rhadoo, Raresh et Petre Inspirescu à une culture de club où la projection participe au déroulé. [Cezar](https://trommelmusic.com/featured/trommel-on-site/cezar-djing-as-storytelling/) donne le point de vue du DJ et le contexte d’Understand et de Sunwaves. [Nu Zau](https://meoko.net/interviews/nu-zau-growing-up-in-bucharest-music-production-and-2014-exclusive-music) relie la longueur des productions à leur superposition. Dans le moteur, la place disponible et le changement de centre tonal orientent la durée du relais.
- **Répondre à deux.** [Raresh à propos de Praslea](https://www.soundwall.it/raresh-qualcosa-di-ma-non-troppo/) et le [duo SIT](https://www.fabriclondon.com/posts/introducing-sit-cristi-cons-and-vlad-caiai) donnent deux angles sur la conversation musicale. Les entretiens avec [Cristi Cons](https://xlr8r.com/features/cristi-cons-a-man-of-two-worlds/) et [Vlad Caia](https://xlr8r.com/features/studio-essentials-vlad-caia/) invitent à distinguer la conduite des voix et l’interprétation des textures. Laisser le second motif terminer le premier peut apporter davantage qu’une couche jouée en continu.
- **Changer de couleur.** L’approche de [Petre Inspirescu](https://www.fabriclondon.com/posts/in-conversation-petre-inspirescu-speaks) nourrit les arrangements de chambre. La [sélection de Barac chez fabric](https://www.fabriclondon.com/posts/crate-diggin-our-favourite-tracks-from-baracs-back-catalogue) illustre des climats contrastés. Les textes sur [Arapu chez Atipic](https://trommelmusic.com/music/review-arapu-atipic-lab-001/) et [Margaret Dygas chez Perlon](https://exclaim.ca/music/article/margaret_dygas-margaret_dygas) suggèrent d’autres équilibres entre attaque, percussion et harmonie. [Le mix de Priku](https://xlr8r.com/podcasts/podcast-477-priku/) constitue une référence d’écoute à annoter. Les fenêtres de mix choisies ici sont des décisions de conception.
- **Conserver une trace du geste.** [Ricardo Villalobos](https://xlr8r.com/features/ricardo-villalobos-sacred-art/) parle de la prise de son et de l’espace. Les descriptifs de [Mihai Pol](https://minimalimprovements.com/posts/track-breakdown-100379829), [Silat Beksi](https://minimalimprovements.com/posts/silat-beksi-bass-130091937) et [Okain](https://minimalimprovements.com/posts/okain-melodies-113078646) donnent des pistes complémentaires sur les percussions d’arrière-plan, la basse générée et la sélection après enregistrement. Tripudium garde sa préécoute locale et le droit de maintenir le motif en place.
- **Écouter le renvoi.** [Le mix microhouse chez Attack](https://www.attackmagazine.com/technique/tutorials/mixing-microhouse/), [la construction d’un rythme dub](https://www.attackmagazine.com/technique/beat-dissected/basic-channel-style-dub-techno/), [El Choop et Pizza Hotline](https://www.ableton.com/en/blog/designing-dub-chords-in-ableton-live-with-el-chooppizza-hotline/) et les [chaînes de traitements de Studio Brootle](https://www.studiobrootle.com/dub-techno-effects-chains/) permettent de comparer son direct, renvoi, filtre et espace. Le nombre de taps et les niveaux des guides ne constituent pas des cibles de mastering.

### Transposer les techniques du live coding

Les [pas de Strudel](https://strudel.cc/learn/stepwise/), [boucles asynchrones chez Ableton](https://makingmusic.ableton.com/asynchronous-or-polyrhythmic-loops), [grilles de FlowSwing](https://cycling74.com/packages/flowswing) et [récurrences des Operators](https://www.bitwig.com/userguide/latest/operators/) ont servi à poser quatre questions. Quelle est l’unité du geste, que reste-t-il fixe, quand la phrase revient-elle, quand se tait-elle ? Le module aquatique utilise treize doubles croches et la microhouse quinze pour certains ostinatos. Le retour sur seize pas se fait alors après treize ou quinze mesures. Les autres figures ont leur propre durée. Les décalages sont calculés sur la position du titre sans état d’horloge externe.

Les entrées WEB036 à WEB046 permettent d’approfondir SuperDirt, les motifs de SuperCollider, MSP, Bitwig, le verrouillage par pas du Digitakt et les modules de VCV Rack. La piste VJ regroupe les références du studio, [le spectre de TouchDesigner](https://derivative.ca/UserGuide/Audio_Spectrum_CHOP), [l’animation de paramètres dans Resolume](https://resolume.com/support/en/parameter-animation) et [l’analyse audio de Hydra](https://hydra.ojack.xyz/docs/docs/learning/sequencing-and-interactivity/audio/). Cette passe n’a pas touché au moteur VJ. [La suivante](recolte.md#ce-que-limage-montre) fait apparaître chaque élément par la présence de sa piste.

## Modifications audibles

- **Swing.** Avant cette passe, le test d’alignement sur la double croche se faisait après le décalage de piste. À 124 BPM et avec `swing .4`, une piste avec `pocket 1` passait de +25,19 ms à +2,00 ms en portant son retard de 1 à 2 ms. Elle passe désormais de +25,19 à +26,19 ms. Les triolets et les rotations de pas entiers ont leurs propres tests. La correction vaut aussi pour les autres niches et le code manuel qui associent explicitement `pocket` et `late`.
- **Registre.** La ligne `wood` se trouve une octave au-dessus de `dub`. La réponse de fin de phrase ajoutait parfois une autre octave. Une réponse courte rejoint maintenant le registre du clavier et peut résoudre sur un son de l’accord. Une seconde transposition vers le bas doublonnait aussi le réglage `oct -1` des tambours. La fin de cellule utilise désormais la quinte dans leur tessiture.
- **Orchestration.** Les sons disponibles dans la bibliothèque servent des fonctions plus précises. On retrouve le piano et le feutre dans les phrases de chambre, les cordes et l’orgue dans les soutiens, les attaques de bois ou de corde dans les ponctuations. Au premier essai de set, le verre résonnait longtemps sur des frappes rapprochées. Il a quitté la sélection automatique de la main de Bucarest. Il reste accessible en manuel. Le nombre d’instruments installés reste inchangé.
- **Continu.** La tonique, la place du grave, les entrées tardives, l’énergie et le relais précédent interviennent dans le choix entre passage de basses, filtre, fondu et relais dub. Sur 64 mesures, les relais sont plafonnés à 16 pour préserver la suspension centrale. Les plans de set fixes gardent leurs durées. L’autopilote fixe le créneau avant la préécoute des candidats. Il préserve ainsi le décompte de la platine suivante si le candidat change. Une simple ponctuation de basse prend le relais quand le véritable motif entre tard. Les gestes manuels s’appliquent ensuite.

## Comparaison reproductible

Référence locale `2c6093d`, graine de set 18437, 124 BPM, intention `story`, titres de 128 mesures. Le banc inspecte les 72 premiers titres sans demander la préécoute audio. Les instruments et les longueurs de relais résultent de la sélection initiale. Les figures sont relevées dans la partie commune des mesures 33 à 88 de chaque titre. Chaque intervalle relie deux attaques consécutives de la piste principale distantes d’au plus une mesure. Les octaves de piste sont prises en compte.

| Mesure | Avant | Après |
| --- | ---: | ---: |
| Orchestrations distinctes | 72 | 72 |
| Instruments solistes représentés | 15 | 19 |
| Motifs initiaux distincts | 70 | 72 |
| Grilles d’accords distinctes | 19 | 21 |
| Sauts de plus de sept demi-tons | 1 107 / 6 815 · 16,2 % | 441 / 6 917 · 6,4 % |
| Intervalle absolu médian | 3 | 3 |
| Intervalle absolu au 95ᵉ centile | 12 | 8 |
| Plus grand saut | 22 | 14 |
| Note MIDI la plus haute de la piste | 89 | 72 |
| Retard médian du charley sur les doubles croches impaires | 12,31 ms | 21,53 ms |
| Relais de 8 / 16 / 32 mesures | 0 / 0 / 71 | 25 / 17 / 29 |
| Temps de préparation d’une phrase au 95ᵉ centile | 4,7 ms | 4,6 ms |

Les quatre scénarios internes du relais dub existaient déjà. Le passage de 71 à 29 indique la fréquence du format de 32 mesures. Les 25 autres passages courts comprennent seize filtres et neuf échanges de basse. L’évolution du nombre de phrases planifiées, de 864 à 973, résulte des durées de superposition. L’échantillon a conservé les huit sensibilités. Les deux modes les plus fréquents restent dorien et mineur, avec 30 et 26 titres. Une diminution des grands sauts n’établit pas la qualité du thème.

Les durées de calcul ont été relevées avec Chrome isolé sous Windows pendant d’autres opérations de rendu. Elles décrivent le calcul de la partition, sans inclure le tampon du périphérique, la latence de conversion ou le trajet MIDI.

```sh
git show 2c6093d:index.html > /tmp/tripu-avant.html
node outils/banc-bucuresti.cjs /tmp/avant /tmp/tripu-avant.html --extraits
node outils/banc-bucuresti.cjs /tmp/apres index.html --extraits
node outils/rendu.cjs /tmp/nuit.wav --mesures 704 --rapport /tmp/nuit.json
node outils/mesure.cjs /tmp/nuit.wav --titres --json /tmp/mesures.json
node tests/bucuresti.cjs
node tests/rominimal.cjs
```

Le banc et les tests utilisent Chrome et `playwright-core`. L’option `--extraits` rend les mesures 49 à 56 séparément pour chaque graine, en stéréo à 44,1 kHz. La préécoute est attendue. La réverbération démarre à vide à l’entrée de l’extrait. Une rampe de 7 ms protège les extrémités. Un gain constant aligne les prises à −18 LUFS avec le mesureur du projet. Une contre-mesure sur les fichiers FLAC avec pyloudnorm donne moins de 0,01 LU d’écart entre les deux versions de chaque paire. Le MP3 de consultation peut légèrement modifier ces chiffres.

| Graine | Sensibilité | Première écoute suggérée |
| ---: | --- | --- |
| 18437 | Chambre électronique | Zori, comparer le détaché du premier arpège sur les cordes. |
| 18544 | Élastique | Lună, écouter le retour de la réponse et sa dernière note. |
| 18651 | Chambre | Lemn, vérifier la présence du piano dans les vides du kick. |
| 18972 | Réduction | Calcar, suivre la deuxième hauteur quand le rythme se raréfie. |
| 19186 | Dub | Sticlă, écouter le petit mouvement de l’accord et l’espace après le souffle. |
| 19293 | Microhouse | Nisip, comparer l’emplacement des attaques de la basse et du bois. |
| 19400 | Aquatique | Calcar, reconnaître le même kalimba sur une relation métrique différente. |
| 20256 | Percussions | Lemn, vérifier si deux gestes courts dessinent une même phrase. |

L’analyse du pack est facultative. L’outil lit l’archive localement et produit un rapport qui contient les événements MIDI. Il faut conserver ce rapport en dehors de l’arbre public. Les bibliothèques Python requises sont `mido`, `numpy` et `soundfile`.

```sh
python outils/analyse-lecons.py DECONSTRUCT_Techno_Lessons_001.zip /tmp/mesures-privees.json
```

## Set de démonstration et écoute critique

Le rendu continu de 704 mesures dure 22 min 43 s. Il inclut le master de la page à 48 kHz et les deux platines. La préécoute a changé trois des six propositions dont la décision est consignée. La démonstration coupe le flux après 72 mesures du septième titre. Le MP3 ajoute seulement une sortie progressive sur les huit dernières mesures.

| Début | Titre | Couleur | Durée du relais |
| --- | --- | --- | ---: |
| 00:00 | Zori | Chambre électronique | Ouverture |
| 03:37 | Ploaie | Percussions longues | 16 |
| 06:43 | Izvor | Dub profond | 32 |
| 10:35 | Sticlă | Musique de chambre | 8 |
| 13:41 | Calcar | Réduction hypnotique | 32 |
| 17:18 | Lemn | Groove élastique | 16 |
| 20:23 | Lună | Musique de chambre | 32 |

Le WAV mesure −16,10 LUFS intégrés, −13,82 LUFS au maximum court terme, −3,32 dBTP et 2,50 LU de plage de sonie. Le facteur de crête est de 12,77 dB. La corrélation globale atteint 0,94, la perte mono moyenne 0,13 dB et le grave latéral −38,7 dB selon le mesureur du projet. Les sept extraits centraux vont de −16,28 à −15,36 LUFS. Ces mesures décrivent ce rendu à la position de volume du banc. La dynamique reste serrée.

Sur le premier essai de Ploaie, les pointes apparaissaient aux contretemps du shaker. Son centre spectral mesuré est à 12,66 kHz et l’ouverture du filtre passait par cette bande. En limitant la fréquence de coupure de `seed` à environ 7,4–10 kHz dans cette niche, le nombre d’écarts de plus de 0,55 entre deux échantillons du canal gauche est passé de 643 à 46 sur le même set, et de 525 à 29 sur l’extrait central de Ploaie. Ce compteur inclut des transitoires musicaux. Le plus long creux mesuré, 184 ms sous 0,0003 sur les deux canaux, coïncide avec les mesures de retrait du kick. Ces contrôles hors ligne ne permettent pas d’exclure les décrochages sur une machine de scène.

À l’écoute des extraits et des relais, le clavier de Lună se détache mieux du grave, le retour de Calcar est moins monodique et la partie de Lemn laisse davantage d’espace sans le verre. Les ponctuations courtes de percussion restent très présentes. Les deux noms Calcar et Lemn reviennent dans les essais individuels sur des partitions différentes. La graine identifie le titre plus sûrement que son nom.

## Vérifications et suite

Le test `bucuresti.cjs` parcourt 512 graines, 820 accords, 542 notes de réponse et 2 244 notes de tambours. Il contrôle également 72 transitions sur trois longueurs de titre, soit 1 264 mesures de recouvrement dans cette sélection. Une seule platine porte des notes de basse à chaque mesure testée, hors interventions du DJ. Cette vérification porte sur les événements écrits. Une queue d’effet peut encore être audible sur l’autre platine.

Les 25 suites exercées au cours de la passe ont abouti après correction de la consigne qui avait perdu le caractère du motif. Les suites concernées par les dernières retouches de timbre ont été rejouées.

```text
abonnements-clients atelier balance banques bucuresti code composition continu
direction djing duo generation harmonie hybride identites master
pilotage regie resolume ressources rominimal set timbres transport voix-peak
```

Le contrôle du matériel est simulé. Aucun essai sur une FLX4 physique ou sur une façade de club n’a été réalisé pour cette passe. La recherche par noms et métadonnées dans 370 fichiers locaux n’a pas trouvé de référence clairement attribuable aux artistes ciblés ni de genre explicitement microhouse, roumain ou dub techno. Une comparaison directe à un corpus commercial authentifié reste à faire.

Pour poursuivre, relever les inflexions de charley sur plusieurs systèmes d’écoute, évaluer les réponses après la préécoute qui change un candidat et noter les refus du DJ par rôle et par intention. Refaire les paires au même niveau avant de modifier le master. Le prochain essai long doit inclure des reprises en main et des mesures de latence sur le poste de scène.
