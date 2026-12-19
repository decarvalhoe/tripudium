# Six contrôles pour une répétition

[Manuel](manuel.md) · [Suivi du live](suivi-live.md) · [Essai automatisé](../tests/six-axes.cjs)

## 1. Repérer les retards

Lance un set et ouvre **Studio → Sorties → Charge du live**. Observe les compteurs avant et après avoir activé le casque, une préécoute ou un écran. L’horloge prépare les notes à l’avance. Une mesure longue à préparer peut rester dans cette réserve.

Le diagnostic reste consultable après l’arrêt et repart à zéro au lancement. Dans la console du navigateur, `TripudiumLive.performance()` donne la même lecture que le champ `timing` de `score.read`. Les deux platines partagent cette horloge. Le diagnostic ne contient ni noms de fichiers ni consignes.

| Champ | Interprétation |
|---|---|
| `schedulerMs`, `intervalMs`, `prepareBarMs` | Temps d’exécution du réveil, intervalle entre réveils, préparation de la mesure en JavaScript |
| `midiDispatchMs` | Temps entre l’horodatage MIDI du navigateur et le début du traitement dans la page |
| `lateMs`, `missed`, `skippedBars`, `errors` | Retards positifs, attaques écartées au-delà de 22 ms, mesures sautées et exceptions lors d’une attaque |
| `voices`, `peakVoices` | Groupes de synthèse programmés jusqu’à la fin de leur source de référence, doublures comprises |
| `queued`, `peakQueued` | Attaques programmées qui attendent leur instant de restitution visuelle |
| `underPressure`, `delayedPreviews` | Fenêtre de récupération de l’horloge et préécoutes différées |
| `skippedFrames`, `videoErrors` | Images écartées pour congestion du pont et erreurs de dessin ou d’envoi isolées |

Les séries gardent les 256 dernières observations pour la médiane et le 99ᵉ centile. Le maximum et le nombre d’observations couvrent la prise. Une série vide donne des durées nulles. Le nombre de voix inclut les départs préparés en avance et exclut le lecteur de disques. Pour mesurer le délai physique de la carte son ou constater une interruption audible, il faut aussi enregistrer la sortie.

Un réveil de plus de 40 ms, un intervalle de plus de 100 ms au premier plan ou 1 s à l’arrière-plan, une attaque abandonnée ou des mesures sautées déclenchent 500 ms de récupération. La préécoute d’une proposition vérifie à nouveau l’autorisation, le titre et l’échéance pendant l’attente. Après environ 1,1 s de surcharge continue elle rend la main. Le master et les départs CUE en cours restent ouverts.

## 2. Préparer le prochain disque

Dans **Banques**, essaie `été bpm:122,5-126`, filtre les favoris puis change de page. Une recherche numérique simple continue à trouver un numéro dans un nom de fichier. Les deux bornes de tempo sont incluses. Une plage inversée donne une liste vide.

La première consultation crée la liste ordonnée nécessaire. Deux recherches binaires isolent les tempos. La banque garde au plus trois ordres pour le périmètre actif et le dernier résultat filtré. Une modification de tempo ou du contenu invalide les ordres. Les étoiles invalident le résultat. Les fichiers restent sur le poste.

## 3. Écouter le transfert du grave

En mix hybride, surveille la première grosse caisse après le passage du grave. Ce contrôle vaut aussi pour un titre remplacé à la main. Chaque disque vote pour les seuls tempos jouables. La préparation garde les seize meilleurs chemins en préservant l’ordre à coût égal. Des sommes cumulées calculent les moyennes de niveau et de timbre sur les phrases.

Un recouvrement de 32 mesures peut être sain tandis qu’un recouvrement de 16 tombe sur un break. Le moteur vérifie le disque qui porte le bas à chaque bloc de huit mesures. Il compare aussi les deux appuis autour du relais. Un écart de grille supérieur à 26 ms ou une chute simultanée de plus de 0,28 en énergie et 0,22 en grave écarte cette fenêtre. Ce sont des seuils de travail sur les profils normalisés. Un passage plus court peut alors être choisi. Si le nouveau recouvrement ne convient plus, la bascule rythmique remplace le fondu. Les repères manuels sont conservés.

## 4. Reprendre un potentiomètre

Sur une phrase automatique avec droit de direction, tourne la coupure avant le départ d’un mouvement du modèle. Le DJ garde la coupure. Les gestes indépendants valables, par exemple la résonance, peuvent démarrer. Le champ `yielded` de l’historique indique les réglages laissés au DJ. Un groupe de pistes reste indivisible. Les cibles explicites de la consigne, les propositions à confirmer et les lots `knobs.play` restent atomiques. Une révocation, un changement de titre ou un brouillon invalide le lot.

Avec le relais local qui annonce `pulseMix`, remplacer une consigne coupe l’appel obsolète et laisse 180 ms pour une correction. Si le relais se libère encore, deux nouvelles tentatives sont possibles après 150 puis 350 ms, uniquement sur un refus local HTTP 429 avant inférence. Les réponses perdues, appels facturables et abonnements gardent le fonctionnement antérieur.

## 5. Tester la réponse musicale

Garde une ligne, refuse un motif, puis demande une autre réponse sur une voix libre. Le moteur vérifie la disponibilité de la ligne et chaque veto avant de simuler la proposition. Pendant une recherche, il traite chaque motif distinct une fois, y compris les motifs éliminés. Les préférences de phrasé et les accords de chaque niche restent en place. La mémoire de rotation conserve 64 clés récentes par platine. La mémoire durable des refus est indépendante.

## 6. Vérifier l’image

Projette Ripple, fais passer le son de A vers B, puis ferme et rouvre une sortie. Les deux platines écartent les flashes vieux de 180 ms ou plus. Les caractères prennent l’âge de l’attaque. Le pont ignore un instantané si plus de 32 Kio attendent déjà le départ. Il reconstruit l’état courant à la reprise. Le noir manuel passe en priorité. Une erreur de dessin ferme la sortie fautive. Une erreur d’envoi libère le pont pour une reconnexion manuelle.

## Reproduire

```sh
node tests/six-axes.cjs
node tests/transport.cjs vienna
node tests/dialogue-niches.cjs
node tests/lecture-relais.cjs
```

Le premier essai compare le filtrage de 20 000 titres synthétiques à un tri de référence et les seize retenus à un tri de 31 000 candidats. Il contrôle les fenêtres raccourcies, les refus, le geste repris en cours de route, le report annulé d’une préécoute, une correction de consigne et la continuité de la lecture pendant une panne vidéo simulée. Les durées dépendent de la machine.

Avec un modèle local installé, `node tests/ollama-live.cjs qwen3.5:9b` utilise réellement Ollama. Refaire l’essai après démarrage à froid et après chargement. Vérifier ensuite sur le contrôleur, les sorties audio et les écrans physiques. Une programmation réussie de trois mouvements ne préjuge ni du timbre ni du résultat en salle.

## Repères de conception

Les [schémas de coût](https://algomaster.io/learn/dsa/time-complexity-patterns) et les [animations AlgoMaster](https://algomaster.io/animations) ont guidé le choix des mesures, des recherches bornées et des caches. Les décisions musicales et les seuils ci-dessus relèvent de Tripudium.
