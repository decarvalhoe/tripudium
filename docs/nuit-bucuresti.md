# Nuit à Bucarest

Passage de relais du 16 décembre 2026. La référence de départ est `10a2a2e` sur la branche de travail. Cette passe concerne la scène **București** de Tripudium. Le lecteur de démonstration s’ouvre dans `Ouvrir.html` à côté des deux MP3, sans serveur. On peut lancer le studio avec `Tripudium.html?live=roDub&set=128.story.18437`.

## Ce qui change à l’écoute

- Le DJ choisit toujours Récit, Espace ou Pression. À Bucarest, le directeur choisit des séquences de trois à six titres. Une entrée posée peut bifurquer vers les percussions, une réponse de chambre ou un jeu sur la basse. Le prochain titre peut conserver l’intensité. Le niveau écrit reste à un pas de celui du précédent.
- La préférence pour une couleur s’exprime dans le choix parmi douze graines et dans la réponse à la phrase. Une consigne du DJ ou du directeur connecté passe avant cette préférence. L’indication à côté du timbre et la carte du set donnent le nom de la séquence et la position du titre. La consigne des agents la reçoit quand elle tient dans les 220 caractères du guide. Aucune requête supplémentaire.
- Un titre peut laisser deux notes en héritage. Si la préécoute remplace la source, ou si le DJ accepte puis refuse une proposition de thème, la citation du troisième morceau doit suivre. Le moteur réécoute la nouvelle partition. Il préserve les rythmes et les silences du destinataire, les partitions protégées, les instruments choisis à la main et la platine déjà calée.
- Le choix du timbre tient compte de la main, du soliste, du jeu de basse, de l’événement et du dessin du motif. Un remplacement est écarté s’il crée une opposition de toniques avec une basse tenue ou une nappe incompatible pendant un long recouvrement. L’écoute ne déplace jamais un point de mix déjà posé.
- La voix synthétique de Lemn était trop proche d’un cuivre tenu. Le moteur ramenait chaque syllabe dans l’octave séparément. Un degré conjoint pouvait devenir une septième. La seconde syllabe est maintenant la cible de l’accord. La première reste juste à côté. La ligne descend d’une octave et les deux inflexions partagent le même registre. Avec `sound vox`, un `bend` non nul ouvre une voyelle mobile, avec un départ soufflé et trois résonances qui se ferment progressivement. Les voyelles changent sur cinq mesures pour éviter de retomber au même endroit d’un appel de quatre mesures. Les lignes sans inflexion gardent leur timbre.
- La mesure des frappes de mains `solo` plafonnait à 0 dB dans le WAV de test. Le banc relève maintenant la crête flottante avant conversion, ménage 6,02 dB de réserve à l’export puis compense ce gain pour les mesures. Sur 100 sons, dont 92 choix nommés, 24 instruments échantillonnés et 8 sons témoins, `solo` atteint +2,4 dB avant la réduction de sa tranche. Le plafond de la partition roumaine tient désormais compte de cette valeur. Le master ne change pas.

## Sources et hypothèses artistiques

La [bibliothèque du live](atelier-bucuresti.md) documente les 180 notices de départ, la recherche par sensibilité, les outils de composition et les analyses du pack privé. L’[étude du moteur roumain](rominimal.md) détaille les instruments et les premières mesures. Les choix suivants s’ajoutent à ce travail.

Le portrait [RA.493 de Herodot](https://ra.co/podcast/493) met le groove et le soin du son au centre de la durée. Le [reportage de RA à Sunwaves](https://ra.co/reviews/19174) et [l’enquête de XLR8R](https://xlr8r.com/features/romania-exquisitely-elusive/) donnent le contexte de longues plages d’écoute. J’en retiens la possibilité de rester plusieurs disques dans une même couleur, de modifier un seul élément et de laisser de la place au suivant. Les trajectoires et les chiffres de Tripudium sont des choix de composition originaux.

Pour la voix, les [tables de formants de Csound](https://csound.com/manual/misc/formants/) et le [modèle vocal de Faust](https://faustlibraries.grame.fr/libs/physmodels/) aident à séparer fréquence chantée, résonances de la bouche et largeur de bande. Le geste est synthétisé. Aucun extrait de voix humaine ou de disque n’est ajouté.

## Ce que l’agent écoute

Quatre mesures à énergie commune offrent une fenêtre de comparaison entre propositions. Le signal est rendu à 48 kHz. L’écoute combine timbre et variabilité du spectre, chroma comparé sur les douze transpositions, montées d’énergie autour des doubles croches et équilibre par bandes. Sur Bucarest s’ajoutent les contours de la basse, de la main et du clap, des aigus et du groupe accordé. Pour chacun, 64 valeurs décrivent deux mesures, répétées deux fois. La grosse caisse, généralement régulière, est exclue de ces quatre contours. La normalisation préserve les durées des notes sous un changement de gain. Un groupe silencieux des deux côtés ne vote pas.

Les travaux de FMP sur [l’énergie](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S1_NoveltyEnergy.html), [le changement spectral](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S1_NoveltySpectral.html) et [le chroma CENS](https://audiolabs-erlangen.de/resources/MIR/FMP/C7/C7S2_CENS.html) fournissent les points de comparaison. Le moteur utilise son propre chroma. Un lissage CENS étendu perdrait les courtes réponses qui nous intéressent. Un test hors ligne avec les [modèles d’Essentia](https://essentia.upf.edu/models.html) reste possible si un corpus humainement annoté devient disponible. Le coût de téléchargement, le temps d’inférence et la licence de chaque modèle sont à vérifier avant toute intégration.

La proximité du voisin le plus ressemblant s’ajoute au contraste moyen avec les quatre titres précédents. La mémoire du set contient au plus **36 entrées**, projections comprises. Une préécoute conserve des nombres et l’orchestration. Les échantillons audio temporaires ne sont jamais archivés par cette mémoire. Les huit mesures du prochain geste continuent d’être écrites localement même en cas de panne du réseau.

## Vérifier les biais

Le témoin repassait tous les huit titres par le même profil d’énergie. Sur 96 titres planifiés, il répétait 23 fois le même instrument de main immédiatement, avec 33 apparitions de clave. Une première correction a ramené les doublons de percussion à zéro mais porté les répétitions du même geste mélodique de 11 à 22. Le prix d’un candidat prend donc en compte aussi le geste et le soliste.

Les séries suivantes incluent les préécoutes réelles des candidats. Le banc avance dans la partition par huit mesures. Le décompte des paires porte sur les extraits de quatre mesures. Les deux graines sont 18437 et 78463. Ces séries ne constituent pas des enregistrements complets.

| Série | Paires | Distance minimale | Médiane | Très proches | Main répétée | Même dessin mélodique à la suite |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 40 titres, témoin | 780 | 0,341 | 1,020 | 21 | 7 | 6 |
| 40 titres, première mémoire | 780 | 0,372 | 0,946 | 17 | 1 | 2 |
| 40 titres, avant la correction de la voix | 780 | 0,473 | 0,972 | 10 | 1 | 3 |
| 40 titres, dernière version | 780 | 0,429 | 0,980 | 6 | 1 | 4 |
| 20 autres titres, témoin | 190 | 0,399 | 0,992 | 1 | 3 | 2 |
| 20 autres titres, dernière version | 190 | 0,543 | 0,981 | 1 | 0 | 3 |

La distance commune aux anciennes et nouvelles versions est une somme pondérée de trois rapports plafonnés à 1,65. Le timbre est divisé par 30 et pèse 42 %, le rythme par 0,27 et pèse 38 %, le chroma par 0,19 et pèse 20 %. Ces échelles arrondissent les médianes du premier témoin. Le seuil exploratoire de 0,55 a été fixé sur ce témoin. Le score de sélection interne intègre également les enveloppes à 20 %, avec une référence de 0,56 mesurée lors de la première passe. Les chiffres du tableau excluent ce nouveau descripteur pour conserver le même étalon.

Sur les 40 derniers titres, le directeur a modifié 21 décisions après écoute. Les deux titres les plus voisins du témoin, aux places 7 et 40, partageaient un timbre de main, un arpège et une sensibilité de chambre. La correction de la voix change le choix au septième morceau, puis d’autres choix par la suite. Le nombre de paires très proches a baissé, mais une paire est plus serrée qu’avant le dernier changement. Sur la seconde graine, les deux versions ont une seule paire sous le seuil. La plus faible distance est plus grande dans la nouvelle version, mais le même geste mélodique revient une fois de plus. La concentration des niveaux 3 et 4 reste forte. Le deuxième jeu n’atteint pas toujours les huit sensibilités.

## Écouter et mesurer

Le lecteur alterne les prises A et B sur une horloge commune. Le mode `--lemn` du banc isole la cellule en première position pour la rejouer indépendamment du tirage du set. Deux rendus ont produit la même partition et un écart inférieur à 0,000003 dB avant égalisation. Les échantillons ne sont pas identiques au bit près. Les six premières paires correspondent à la même place et au même décalage dans le titre, à graine de set identique. Le répertoire et la durée du recouvrement peuvent donc changer. La septième compare la même cellule de Lemn, graine 959141, dans les deux interprétations vocales. Les 14 extraits FLAC sont ramenés à −18 LUFS intégrés par un gain constant. Les crêtes après égalisation restent sous −4 dBTP. Le MP3 des comparaisons enchaîne A puis B pour chaque paire.

| Rendu réel, 48 kHz | Témoin | Nouvelle version | Session longue intermédiaire |
| --- | ---: | ---: | ---: |
| Durée | 22 min 43 s | 24 min 47 s | 2 h 00 min 47 s |
| Mesures | 704 | 768 | 3 744 |
| Titres amorcés | 7 | 8 | 35 |
| Niveau intégré, LUFS | −16,10 | −16,13 | −16,05 |
| Niveau sur 3 s maximal, LUFS | −13,82 | −13,84 | −13,36 |
| Crête vraie estimée, dBTP | −3,32 | −3,32 | −3,31 |
| Facteur de crête, dB | 12,77 | 12,73 | 12,88 |
| LRA, LU | 2,50 | 2,28 | 2,25 |
| Corrélation stéréo | 0,940 | 0,957 | 0,951 |
| Perte en mono, dB | −0,13 | −0,09 | −0,11 |
| Grave latéral, dB | −38,7 | −37,7 | −38,6 |
| Écart moyen de timbre des cœurs des titres | 24,75 | 29,14 | 26,87 |
| Écart harmonique | 0,136 | 0,119 | 0,138 |
| Écart rythmique | 0,199 | 0,183 | 0,193 |

Les mesures portent sur les WAV avant encodage. Les MP3 à 256 kbit/s finissent en fondu sur huit mesures. La session longue utilise la première mémoire étendue, avant les dernières corrections de sélection, de pondération K et de voix. Elle a été rendue en un seul contexte avec les deux platines et le master actif. Les deux rendus se recoupent sur les premiers titres. Ils ne représentent pas deux heures et demie de compositions indépendantes. Un contrôle FFmpeg EBU R128 retrouve −16,1 LUFS et −3,3 dBTP sur le long. L’écart moyen de timbre progresse sur les sept cœurs comparables du nouveau rendu. Les écarts harmoniques et rythmiques baissent. Le test de timbre ne prédit donc pas une progression sur tous les axes.

Le niveau pendant chaque relais est comparé à la moyenne des niveaux sur les huit mesures juste avant et après, à partir de la puissance pondérée K sans porte. Les 34 relais du long vont de −1,64 à +0,34 dB. Les sept de la version finale vont de −1,64 à −0,05 dB. Ces limites incluent les décisions de retrait de l’arrangement. La dispersion des bandes et les niveaux de grave par relais sont dans les rapports de mesure.

### Repères d’écoute

- **3 min 06 s, Nisip.** L’appel de balafon et de tumba contraste avec le bois très sec de Zori. Les claquements aigus restent reconnaissables.
- **6 min 43 s, Izvor.** Le relais le moins dense. Le retrait est sensible à l’oreille malgré le maintien du grave. À écouter avant toute compensation de volume.
- **18 min 20 s puis 18 min 48 s, Lemn.** La voix répond plus bas et l’écho se dégage plus vite. Elle conserve un côté nasal et électronique. Vers 18 min 54 s, une coupure de phrase descend sous le seuil de mesure pendant environ 251 ms. La pulsation retrouve sa place à la reprise.
- **23 min 19 s, Lună.** La corde pincée se distingue bien dans les intervalles laissés par la percussion. Le dernier titre commence à 23 min 29 s.
- **Dans le long, vers 1 h 24 min et 1 h 48 min 34 s.** D’abord une pulsation très dépouillée, ensuite un passage plus coloré avec des notes claires et des bruits d’eau. Le contraste est bien audible. La présence récurrente des petits impacts très courts reste le premier point de fatigue à tester en salle.

## Temps réel et reprise en main

Le coût imprévu venait de la construction de 18 filtres IIR sur le fil de la page à chaque préécoute. Deux biquads calculent maintenant la pondération K sur les canaux déjà rendus, pendant que le moteur rend la main entre groupes de pistes. La préécoute passe de 15 à 13 canaux. Sur huit rendus de contrôle, l’écart maximal de niveau est inférieur à 0,000006 dB. Le test synthétique compare aussi la sortie avec une cascade IIR de Chrome.

| Chrome isolé, mêmes commandes sur 45 s | Témoin | Première révision | Mesure déportée |
| --- | ---: | ---: | ---: |
| Notes arrivées au planificateur | 618 | 453 | 453 |
| Notes écartées pour retard supérieur à 22 ms | 19 | 4 | 0 |
| Intervalle maximal du planificateur, ms | 386,9 | 424,0 | 85,9 |
| Part du temps occupée par les tâches de la page | 26,82 % | 26,02 % | 23,17 % |

Le contrôle de 90 s de la dernière version a vu **935 événements, aucun abandon pour retard**, un intervalle maximal de 68,7 ms et aucune suspension du contexte. Les appels de reprise manuelle et de relance par messages FLX4 simulés ont pris 11,2 et 12,7 ms sur le fil de la page. La mesure de charge concerne les tâches du fil principal. Ce chiffre ne mesure pas la charge audio totale ni le délai entre la main et les enceintes.

La [latence de base](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/baseLatency) annoncée est de 10 ms et la [latence de sortie estimée](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/outputLatency) de 40 ms. [Les statistiques de lecture](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/playbackStats) de Chrome indiquent environ 20 ms de sous-alimentation au premier relevé vers 0,8 s. Un oscillateur seul donne également une dizaine de millisecondes au démarrage sur ce navigateur. La sonde en sortie du master n’a relevé ni trou numérique ni valeur non finie pendant le contrôle de 90 s. Le test ne prouve pas l’absence de décrochage au convertisseur.

Le master emploie déjà un AudioWorklet. Le [guide de conception de Chrome](https://developer.chrome.com/blog/audio-worklet-design-pattern) permet de situer un éventuel portage WebAssembly. Tant que le point chaud est l’initialisation des filtres, la priorité est d’éviter ce travail synchrone. Ne déplacer l’analyse sur le processeur temps réel qu’après un profilage spécifique. Un moteur natif aurait surtout un intérêt pour un pilote multicanal et des mesures de latence physique.

## Reproduire et poursuivre

Avec Node, `playwright-core` et Chrome installés, depuis la racine du projet, lancer ces commandes dans un dossier de travail disposant de plusieurs gigaoctets libres. Le banc isole Chrome et coupe les requêtes réseau. L’option `--plan` évite les auditions et permet de vérifier rapidement une trajectoire. Le rendu audio attend explicitement la fin des auditions avant de progresser. Une lecture lancée immédiatement peut conserver le candidat annoncé sur la platine suivante.

```sh
node outils/voyage.cjs voyage.json --titres 40 --graine 18437
node outils/voyage.cjs autre.json --titres 20 --graine 78463
node outils/scene.cjs regie.json --secondes 90
node outils/timbres.cjs timbres.json --wav sons.wav
node outils/banc-bucuresti.cjs laboratoire --lemn
node outils/rendu.cjs set.wav --mesures 768 --graine 18437 --rapport set.json
node outils/mesure.cjs set.wav --titres --long --json mesures.json
node tests/voyage.cjs
node tests/bucuresti.cjs
node tests/pilotage.cjs
```

Pour une nouvelle épreuve de deux heures, choisir 3 744 mesures. Chrome réserve le tampon stéréo complet, environ 2,8 Go, puis assemble le WAV par parties. La mesure `--long` garde les octets du fichier en mémoire et travaille par tranches de 30 s, avec une seconde de recouvrement pour les filtres. Sur le témoin, toutes les fiches de titres et toutes les distances concordent avec le calcul complet. Le compteur de sauts contrôle ici les deux canaux. Une différence supérieure à 0,55 entre échantillons consécutifs signale aussi les attaques aiguës de shaker. Les 66 alertes de la version finale et les 547 du long demandent un examen par événement avant d’être interprétées comme des clics.

Les 26 suites suivantes sont passées au cours de cette intervention. Les tests liés à la voix ont été rejoués après l’ajustement. Les contrôles musicaux incluent 512 graines, 47 paires de syllabes, 820 accords de chambre, 542 notes de réponse et 2 244 frappes de tambours. Sur 72 relais, les 1 248 mesures de recouvrement vérifiées n’ont qu’une basse écrite à la fois, hors intervention manuelle. Le test de direction vérifie la restauration de la citation après le veto.

```text
abonnements-clients atelier balance banques bucuresti code composition
continu direction djing duo generation harmonie hybride identites master
pilotage regie resolume ressources rominimal set timbres transport voix-peak voyage
```

Les contrôles ont utilisé un navigateur sans sortie physique audible. L’évaluation musicale repose sur des extraits et sur les mesures de l’intégralité des rendus. La collection personnelle examinée lors de la passe précédente ne fournissait aucune référence d’artiste attribuable avec certitude. Le niveau proche de −16 LUFS sert de repère interne au profil actuel. Une écoute sur façade, un retour casque, une FLX4 physique et un panel de DJ restent nécessaires avant d’affirmer une équivalence à un disque commercial. La prochaine priorité est d’écouter en aveugle les figures de shaker, les réponses vocales et le relais d’Izvor, avec une référence choisie par le DJ.
