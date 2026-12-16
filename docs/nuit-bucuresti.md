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

| Rendu réel, 48 kHz | Témoin | Extrait final | Essai intermédiaire | Set intégral |
| --- | ---: | ---: | ---: | ---: |
| Durée | 22 min 43 s | 24 min 47 s | 2 h 00 min 47 s | 2 h 20 min 23 s |
| Mesures | 704 | 768 | 3 744 | 4 352 |
| Titres amorcés | 7 | 8 | 35 | 41 |
| Niveau intégré, LUFS | −16,10 | −16,13 | −16,05 | −16,04 |
| Niveau sur 3 s maximal, LUFS | −13,82 | −13,84 | −13,36 | −12,99 |
| Crête vraie estimée, dBTP | −3,32 | −3,32 | −3,31 | −3,30 |
| Facteur de crête, dB | 12,77 | 12,73 | 12,88 | 12,87 |
| LRA, LU | 2,50 | 2,28 | 2,25 | 2,31 |
| Corrélation stéréo | 0,940 | 0,957 | 0,951 | 0,950 |
| Perte en mono, dB | −0,13 | −0,09 | −0,11 | −0,11 |
| Grave latéral, dB | −38,7 | −37,7 | −38,6 | −39,3 |
| Écart moyen de timbre des cœurs des titres | 24,75 | 29,14 | 26,87 | 26,51 |
| Écart harmonique | 0,136 | 0,119 | 0,138 | 0,148 |
| Écart rythmique | 0,199 | 0,183 | 0,193 | 0,205 |

Les mesures portent sur les WAV avant encodage. Les MP3 à 256 kbit/s finissent en fondu sur huit mesures. L’extrait et l’intégrale livrés reposent sur la même version du studio. L’extrait recouvre le début du set. Le rendu continu de 4 352 mesures emploie un seul contexte, les deux platines et le master actif. Les 41 entrées du rendu concordent avec les graines, positions, côtés et recouvrements de la prise de code. Le premier essai de deux heures est conservé comme point de comparaison chiffré. Il précédait les corrections de sélection, de pondération K et de voix. L’écart moyen de timbre progresse sur les sept cœurs de titres de l’extrait par rapport au témoin court. Pour cette comparaison, les écarts harmoniques et rythmiques baissent. La colonne de l’intégrale utilise 820 paires et inclut le dernier titre partiel. Le test de timbre ne prédit donc pas une progression sur tous les axes.

Le niveau pendant chaque relais est comparé à la moyenne des niveaux sur les huit mesures juste avant et après, à partir de la puissance pondérée K sans porte. Les 34 relais de l’essai intermédiaire vont de −1,64 à +0,34 dB. Les sept de l’extrait vont de −1,64 à −0,05 dB. Les 40 de l’intégrale vont de −2,43 à +0,12 dB. Ces limites incluent les décisions de retrait de l’arrangement. La dispersion des bandes et les niveaux de grave par relais sont dans les rapports de mesure.

Sur l’intégrale, FFmpeg avec le filtre `ebur128=peak=true` confirme −16,0 LUFS et −3,3 dBTP pour le WAV. Le MP3 livré redécodé mesure −16,0 LUFS et −2,1 dBTP. L’encodage augmente la crête de 1,2 dB. L’étendue de sonie reste de 2,3 LU dans les deux cas. Les niveaux intégrés des cœurs de titres du WAV vont de −16,80 à −15,27 LUFS. La plus longue plage sous le seuil de silence du banc dure 251 ms.

### Attaques et fatigue

Sur l’extrait, le seuil de 0,55 relève 66 variations dans 47 groupes. Une frappe de la famille charleston précède 56 d’entre elles de 40 ms au plus et toutes les 66 de 80 ms au plus. Le shaker synthétique `grit` figure dans 65 de ces cas.

Sur le rendu intégral, **739 variations, réparties en 479 groupes**, franchissent le seuil. Une frappe de charleston ou de shaker précède 581 variations dans les 40 ms et 692 dans les 80 ms. Le minimum est de 26 autres écarts supérieurs à 0,12 dans une fenêtre de ±3 ms. Le repérage tient compte du retard de 208 échantillons du master et réévalue le code des platines. Les groupes séparent deux alertes distantes de plus de 40 ms. La proximité temporelle suggère des textures de bruit à examiner. Elle ne prouve ni la cause exacte de chaque variation ni l’absence de clic plus discret.

### Repères d’écoute

- **3 min 06 s, Nisip.** L’appel de balafon et de tumba contraste avec le bois très sec de Zori. Les claquements aigus restent reconnaissables.
- **6 min 43 s, Izvor.** Le relais le plus en retrait dans l’extrait court. Le retrait est sensible à l’oreille malgré le maintien du grave. À écouter avant toute compensation de volume.
- **18 min 20 s puis 18 min 48 s, Lemn.** La voix répond plus bas et l’écho se dégage plus vite. Elle conserve un côté nasal et électronique. Vers 18 min 54 s, une coupure de phrase descend sous le seuil de mesure pendant environ 251 ms. La pulsation retrouve sa place à la reprise.
- **23 min 19 s, Lună.** La corde pincée se distingue bien dans les intervalles laissés par la percussion. Le huitième titre commence à 23 min 29 s.
- **37 min 41 s, Izvor 12.** Au creux le plus marqué du mix, les notes tenues laissent la place aux petits tambours. On perd 2,43 dB pendant les seize mesures du passage. La frappe sèche qui suit rétablit le relief. Vérifier sur façade si le changement de texture suffit à tenir la piste.
- **50 min 12 s, Lemn 15.** Le petit son métallique reste très en avant. Sa réponse est nette, mais les répétitions aiguës peuvent lasser. Comparer avec la voix plus discrète du premier Lemn.
- **1 h 31 min 43 s, Lac 27.** L’accord reste suspendu au-dessus du rebond de basse. On entend le creux sur la fin de la frappe. Sur cet extrait, la pulsation reste lisible.
- **2 h 04 min 20 s puis 2 h 07 min 25 s.** Le passage entre Zori et Vapori montre la limite du contraste. Les attaques courtes restent proches. C’est surtout le changement de note tenue et de bruit de fond qui les départage.
- **2 h 12 min 08 s, Mal 39, puis 2 h 17 min 44 s, dernier relais.** L’espace entre les coups fait ressortir le timbre d’anche. Dans le dernier relais, on peut suivre les petits impacts jusqu’à l’arrivée des accords dub. La fin en fondu correspond au point de coupe de la démonstration. Le directeur pourrait enchaîner un titre supplémentaire.

## Rejouer une partition et passer en manuel

Le bouton **Ouvrir le code live** lance le studio sur la graine de départ. Pour suivre les décisions enregistrées, ouvrir **Prises de code**, puis **Importer une prise** et choisir `Prises/Tripudium-Nuit.tripu`. La liste **Départ** donne accès aux 41 chapitres. Un chapitre commence au changement de platine dominante. Le lecteur MP3 permet aussi de rejoindre le début du recouvrement. Cliquer sur **Rejouer**. Pour intervenir, ouvrir de nouveau **Prises de code** et cliquer sur **Reprendre la main**. On peut éditer les deux platines pendant que le son continue.

La prise de 342 130 octets conserve 4 352 mesures, 653 états de code et 864 mesures automatisées. Le banc utilise l’enregistreur natif avec une horloge virtuelle. Le fondu, le grave et le filtre de chaque platine sont échantillonnés à 32 pas par mesure. Le lecteur de démonstration affiche la position du crossfader et les deux correcteurs de grave. Les boutons de relais lancent le MP3 deux mesures avant l’entrée. Les valeurs affichées viennent de la partition. Les niveaux de sortie se mesurent sur le WAV.

Les **40 titres complets** sont fournis aussi en prises individuelles, sans le fondu entre platines. Le code et la position de chaque mesure ont été comparés à la platine correspondante. Sticlă, graine 337166, clôt la capture après 96 de ses 128 mesures. Elle figure dans le mix. Le titre court d’un morceau peut revenir, son numéro et sa graine permettent de l’identifier.

La nuit traverse dix séquences de trois à cinq titres sur cette graine. Après le titre 36, les cinq derniers relient une nouvelle voix de microhouse à des sonorités de chambre, puis à une réponse de dub. Le moteur propose bien les huit sensibilités et 41 distributions instrumentales différentes. Il emploie cependant le dorien sur 24 entrées, choisit le niveau 3 ou 4 sur 36 et utilise `grit`, `hiss` ou `seed` sur 31 pistes d’aigus. Douze noms reviennent dans la liste. La durée des titres est volontairement fixée ici à 128 mesures. Les 40 relais durent huit mesures pour huit d’entre eux, seize pour quatorze et trente-deux pour dix-huit. Ces fréquences et la récurrence des sons courts limitent encore l’impression de surprise.

Le fichier `Extrait.tripu` partage les 768 premières mesures du long. Codes A et B, positions et gestes coïncident. Un seul réglage de tranche diffère de 0,0001 dB sur 216 mesures, à la précision d’écriture des préécoutes. Deux exports séparés de Web Audio peuvent produire de tels écarts. Une reprise en milieu de titre réinitialise aussi les queues d’effets et une partie du bruit. Le fondu final des MP3 sert uniquement à l’écoute. Ces prises de code fonctionnent sans jeton et sans banque externe.

Le studio livré a importé la prise complète dans un Chrome isolé. Le contrôle de lecture a démarré directement à la mesure d’indice 4 272, au dernier chapitre. Il a confirmé les deux codes, leurs positions, la présence d’un signal et le retour des deux éditeurs sans arrêt du transport. Même essai sur le chapitre d’indice 745 de l’extrait et sur les prises individuelles 06 et 40. L’essai en temps réel couvre des fenêtres courtes.

## Kick et basse

`outils/grave.cjs` rejoue deux passages de huit mesures dans chacun des 40 titres complets, aux indices 48 et 80. Après une mesure de préroulage, la sonde isole la grosse caisse avec sa saturation parallèle et la basse avant et après les deux atténuations synchronisées. Les trois signaux passent par les mêmes filtres de 30 à 120 Hz. Les retours d’espace, l’égalisation des platines et le master sont exclus. Les gains des tranches proviennent des prises.

Sur 2 608 frappes, l’énergie de la basse recule de **3,40 dB sur les 120 premières millisecondes** puis de 0,15 dB entre 120 et 360 ms. Le rapport basse sur kick passe de −11,80 à +2,36 dB entre ces fenêtres. Le recul laisse de la place à l’attaque. Les mesures portent sur la somme des énergies de chaque fenêtre au cours des 640 mesures observées.

Pour estimer les effets de phase, le banc divise l’énergie du signal additionné par la somme des énergies séparées. Il compare uniquement les frappes où les deux sources, une fois atténuées, sont à moins de 12 dB l’une de l’autre. La référence sans atténuation est recalculée sur les mêmes frappes. Sous −3 dB, le journal note le numéro du titre, la mesure et le rapport à la grosse caisse seule.

| Fenêtre | Cas comparables | Pertes avant atténuation | Pertes après | 5ᵉ centile après |
| --- | ---: | ---: | ---: | ---: |
| Attaque, 0 à 120 ms | 503 | 14 | 4 | −1,39 dB |
| Queue, 120 à 360 ms | 925 | 6 | 6 | −0,79 dB |

Deux frappes de Sticlă 14 et deux de Lemn 15 conservent un creux à l’attaque. La plus forte perte sur la queue se présente dans Lac 27 autour de 1 h 31 min 43 s. Elle atteint −9,10 dB par rapport à la somme des énergies et −5,83 dB par rapport au kick seul. Sur le WAV complet, le même segment descend de 6,82 dB par rapport à la médiane des huit temps de chaque côté. L’écart sur le temps entier se réduit à −1,66 dB. Le fichier `Grave-mix.json` donne les dix relevés au même emplacement sur le signal mono du master, avec la même cascade de filtres et un décalage de 208 échantillons. Le niveau de la queue et le niveau du temps entier y sont chacun comparés à leurs voisins respectifs. J’ai gardé le relâchement actuel pour conserver la réponse de basse entre les temps. Ce test de sommation ne quantifie pas le masquage perceptif par les autres instruments.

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
node outils/partition.cjs Prises --mesures 768 --graine 18437
node outils/grave.cjs Prises grave.json
node outils/attaques.cjs set.wav set.json Prises/Tripudium-Nuit.tripu attaques.json
node outils/lecteur.cjs set.wav set.json Prises
node tests/prises.cjs
node tests/nuit.cjs
node tests/voyage.cjs
node tests/bucuresti.cjs
node tests/pilotage.cjs
```

La dernière commande construit `Ecouter.html` à côté du WAV. Le lecteur accepte aussi un MP3 de même durée dans le même dossier. Le répertoire des prises doit être voisin du son. Le lecteur vérifie la concordance de la liste des titres entre le rapport et les prises. Ajouter à côté une copie du studio nommée `Tripudium.html` avant de construire le lecteur pour activer le lien vers le code live. La page légère affiche le mix et les titres. La page de démonstration `Ouvrir.html` ajoute l’extrait et les sept paires FLAC.

Pour reproduire l’intégrale, fixer `--mesures 4352` pour le rendu et la partition. Chrome réserve le tampon stéréo complet, environ 3,24 Go. Le premier téléchargement monolithique de ce rendu a été annulé par le navigateur. Le banc transfère maintenant des blocs de dix secondes et Node vérifie leur longueur avant de finaliser le fichier. Les traitements ne redémarrent pas aux raccords. Les 24 limites du contrôle de 128 mesures ont été comparées à celles du premier rendu court sur 100 ms de chaque côté. La corrélation minimale dépasse 0,99999. La mesure `--long` garde les octets du fichier en mémoire et travaille par tranches de 30 s, avec une seconde de recouvrement pour les filtres. Sur le témoin, toutes les fiches de titres et toutes les distances concordent avec le calcul complet. Le compteur de sauts contrôle ici les deux canaux. Une différence supérieure à 0,55 entre échantillons consécutifs signale aussi les attaques aiguës de shaker. La sonde `attaques.cjs` rapproche ces variations des événements du code et compte les variations voisines dans le signal. Le banc attend le fichier PCM 16 bits stéréo de `rendu.cjs` et la prise correspondante.

Les 28 suites suivantes sont passées au cours de cette intervention. Les tests liés à la voix ont été rejoués après l’ajustement. Les contrôles musicaux incluent 512 graines, 47 paires de syllabes, 820 accords de chambre, 542 notes de réponse et 2 244 frappes de tambours. Sur 72 relais, les 1 248 mesures de recouvrement vérifiées n’ont qu’une basse écrite à la fois, hors intervention manuelle. Le test de direction vérifie la restauration de la citation après le veto. `tests/nuit.cjs` vérifie le WAV, la partition, les deux sondes, la correspondance des mesures, le passage au deuxième titre sur une largeur de 390 pixels et le refus d’un rapport contenant une graine différente.

```text
abonnements-clients atelier balance banques bucuresti code composition
continu direction djing duo generation harmonie hybride identites master nuit
pilotage prises regie resolume ressources rominimal set timbres transport voix-peak voyage
```

Les contrôles ont utilisé un navigateur sans sortie physique audible. L’évaluation musicale repose sur des extraits et sur les mesures de l’intégralité des rendus. La collection personnelle examinée lors de la passe précédente ne fournissait aucune référence d’artiste attribuable avec certitude. Le niveau proche de −16 LUFS sert de repère interne au profil actuel. Une écoute sur façade, un retour casque, une FLX4 physique et un panel de DJ restent nécessaires avant d’affirmer une équivalence à un disque commercial. La prochaine priorité est d’écouter en aveugle les figures de shaker, les réponses vocales et le relais d’Izvor, avec une référence choisie par le DJ.
