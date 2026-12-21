# Récolte open source pour Tripudium

Étude du **18 décembre 2026**. Point de départ : [reel de @orcdev présentant Walzer](https://www.instagram.com/reel/DhCuT_jNdpm/). Référence Tripudium : commit [`73fd532acf953a8bc6b195208675b003f0c765b4`](https://github.com/decarvalhoe/tripudium/tree/73fd532acf953a8bc6b195208675b003f0c765b4). Référence Walzer : commit [`45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea`](https://github.com/DominikScholz/walzer/tree/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea).

**Actualisation avant livraison :** la branche principale a reçu le [plan de jeu à deux et son pupitre](../../docs/plan-live.md) pendant cette étude, au commit [`e3d6a8d635d0573e97da32fc251e1ea5627b710d`](https://github.com/decarvalhoe/tripudium/tree/e3d6a8d635d0573e97da32fc251e1ea5627b710d). Ces changements ont été relus : potentiomètres persistants, favoris A/B, oscillation, pads et CC fixe/suivi sont désormais des capacités existantes. Les commandes d'agent et l'enregistrement de toutes les modulations décrits comme cibles dans ce plan ne sont pas supposés déjà livrés.

## Décision proposée

**Walzer est un bon donneur de composants et de méthodes pour Tripudium. Son remplacement intégral du moteur actuel n'est pas justifié par cette étude.** Tripudium couvre déjà la composition, le mix de deux platines, l'autopilote, le jeu au contrôleur et la projection. Le gain le plus net de Walzer est la séparation entre composition, partition validée et rendu portable. Les gains les plus immédiats trouvés ailleurs sont le maintien de hauteur des disques, une session qui transporte ses samples, les échanges MIDI avec d'autres instruments et la rétroaction vidéo.

Les priorités et les efforts ci-dessous sont un jugement d'architecture, pas des performances mesurées ni des estimations contractuelles. Les bibliothèques n'ont pas toutes été exécutées. La dernière section précise les vérifications réalisées.

La priorité produit du plan live reste la coécriture avec l'agent et la conservation de la main du musicien. Cette récolte doit alimenter ce chantier : contrat de partition, identité des voix et paramètres, transitions et prises reproductibles. Les améliorations des disques forment un chantier complémentaire ; l'ordre des composants ci-dessous ne remplace pas les étapes de réception du plan live.

### Livrables

| Élément | Contenu |
| --- | --- |
| [Catalogue lisible](CATALOGUE.md) | Les projets regroupés par usage, avec apport et limites |
| [Inventaire JSON](projets.json) · [CSV](projets.csv) | Dépôts, licences, sources, fichiers pertinents, profondeur de vérification et priorité |
| [Plan d'intégration](PLAN.md) | Chantiers concrets, points du code et critères d'acceptation |
| [Récolte Walzer](walzer/README.md) | Quinze fichiers source MIT, documents, notices et manifeste de provenance |
| [Signalsmith Stretch](signalsmith/README.md) | Module Web Audio/WASM officiel, notices et laboratoire séparé |
| [Laboratoire de tempo et hauteur](signalsmith/labo.html) | Expérience avec un fichier local ou une sinusoïde, indépendante du studio principal |

Les sources sont des copies de référence et un laboratoire. La présence d'un fichier dans ce dossier ne signifie pas que le studio l'exécute. Le plan indique ce qu'il reste à raccorder.

## 1. Le projet du reel : Walzer

**Auteur et dépôt : [Dominik Scholz / Walzer](https://github.com/DominikScholz/walzer).** [Éditeur public](https://dominikscholz.github.io/walzer/). La légende du reel nomme explicitement Walzer et son moteur Rust ; l'identification ne repose pas sur une supposition à partir de la capture. Le son du reel n'a pas été transcrit.

Walzer propose un langage musical JavaScript, un éditeur et une bibliothèque de rendu. Le programme devient une partition JSON, que le moteur Rust joue soit nativement, soit sous WebAssembly dans un AudioWorklet. Le projet vise notamment les applications et les jeux : une musique courte sous forme de code peut être livrée avec son moteur, et son intensité commande l'arrivée de couches instrumentales. Cela donne une piste intéressante pour une future version embarquable de Tripudium.

Le projet annonce environ 350 Ko pour le **moteur WASM compressé** ; ce chiffre n'inclut pas l'éditeur, toutes les dépendances ni les samples. Ce n'est donc pas un poids comparable au fichier HTML complet de Tripudium. Le langage est explicitement expérimental. Les fonctions et la mini-notation peuvent changer d'une version à l'autre. [Sources : README](https://github.com/DominikScholz/walzer/blob/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea/README.md), [architecture](https://github.com/DominikScholz/walzer/blob/45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea/docs/ARCHITECTURE.md).

### Comparaison sur le périmètre réel

| Sujet | Tripudium observé | Walzer observé | Conséquence pour le projet |
| --- | --- | --- | --- |
| Usage central | Composer et mener un set audiovisuel, avec reprise manuelle | Écrire une boucle musicale et la rendre dans une application | Les objectifs se recoupent sans être identiques |
| Langage | DSL maison avec rythmes, degrés, accords, transformations et gestes de performance | JavaScript et méthodes sur des parties musicales | Le code de l'un ne s'importe pas tel quel dans l'autre |
| Rendu | Web Audio, synthèse propre, instruments enregistrés ; AudioWorklet déjà présent pour le master | Moteur Rust partagé par WASM et natif | Étudier le contrat de rendu et un benchmark optionnel |
| Partition | Programmes compilés, événements par mesure, recettes, prises `.tripu` et export MIDI | Score v2 JSON autonome avec événements, pistes, bus, assets et limites | Formaliser un contrat portable au-dessus de l'existant |
| Changements live | Application quantifiée, deux platines, transitions, voix conservées | Remplacement à la prochaine mesure et anciennes queues audio conservées | Comparer les garanties de continuité et les limites de charge |
| Autonomie | Compositeur local, sélection et enchaînement ; modèles facultatifs | API conçue pour du code écrit par un agent ; compilation et rendu inspectables | Une conception adaptée aux agents ne prouve pas un autopilote de DJ intégré |
| Sons personnels | Bibliothèque locale, rôle et hauteur proposés ; découpage et étirement de samples | Samples nommés, packs, banques et ressources explicitement décrites | Mieux transporter les fichiers et leurs métadonnées |
| Disques et mixage | Deux platines, préécoute, mix hybride, EQ et gestes de transition | Pas de régie DJ équivalente documentée | Conserver cette couche Tripudium |
| MIDI et régie | Contrôleur en entrée, pads et CC fixe/suivi, export de fichier MIDI, OSC, Spout et NDI | L'architecture indique notamment l'absence d'entrée MIDI | Horloge externe et notes MIDI en sortie restent des chantiers distincts |
| Image | WebGL2, scènes liées au son ou à la partition, sorties multiples | Édition, timeline et visualisation de la musique | Limut, Butterchurn, Hydra et ossia complètent mieux la recherche |
| Distribution | Fichier HTML jouable hors ligne ; ponts facultatifs | Application TypeScript/Vite, package et bibliothèque native | Les modules doivent pouvoir être embarqués sans imposer un serveur au set |

État Tripudium vérifié dans [README](../../README.md), [composition](../../docs/composition.md), [plan live](../../docs/plan-live.md), [matière sonore](../../docs/matiere.md), [mix hybride](../../docs/mix-automatique.md), [vérification](../../docs/verification.md) et dans `index.html` aux fonctions `samples.stretched`, `masterModule`, `prepareMaster`, `midiMessage`, `renderSong`, `makeBar` et `schedule`. Les nouveautés de `modSurface` sont prises en compte lors de l'actualisation.

### Les reprises Walzer qui valent le travail

**Une partition intermédiaire explicite.** `src/score/types.ts`, `validate.ts` et `check.ts` montrent comment séparer la sortie du langage de ce que le moteur accepte. On peut conserver le DSL et le moteur de Tripudium tout en donnant aux outils, aux exports et aux agents une représentation commune. La partition de Walzer est bornée ; reprendre cette discipline est plus utile que copier ses plafonds de 32 pistes ou 1 024 mesures, qui correspondent à ses propres choix.

**La gestion de fin de son.** `src/backends/timing.ts` calcule une durée en tenant compte des effets employés, de la release et des samples non coupés. Tripudium alloue actuellement 2,6 secondes supplémentaires dans `renderSong`. Cela ne démontre pas une coupure audible sur les morceaux actuels, mais donne un cas précis à mesurer avant de rendre cette durée adaptative. Le rendu de set par `outils/rendu.cjs` répond à un autre usage ; il faut préserver sa continuité et traiter la fin choisie du set explicitement.

**Des changements live qui laissent mourir les effets.** `public/engine/worklet.js` et `src/backends/wasm.ts` préparent le nouveau rendu, passent à la prochaine barre et conservent temporairement les anciens moteurs. Tripudium fait déjà des changements quantifiés ; l'apport est une comparaison des garanties : changement tardif, succession rapide d'éditions, notes longues, effets persistants et plafond de moteurs/voix.

**L'édition de code par manipulation graphique.** `src/ui/source-edit.ts` travaille sur la syntaxe statique : déplacer un clip ou un réglage modifie le code. Tripudium possède déjà ses curseurs et des gestes de réécriture. La piste supplémentaire est de formaliser les plages source et les opérations d'édition pour éviter de fragiliser commentaires et expressions complexes. Le parser Lezer de JavaScript ne peut pas être branché directement sur notre DSL.

**L'isolement d'une compilation JavaScript.** `web/sandbox.ts` utilise une iframe à origine opaque, un worker, une politique sans accès réseau et un délai. C'est intéressant si une extension future accepte du JavaScript libre. Le DSL actuel de Tripudium n'a pas les mêmes besoins : ajouter ce dispositif sans introduire cette capacité ne constitue pas un gain produit.

**Les invariants de fiabilité.** Le hasard sans état, l'identité des pistes et les tests de rendu sont de petits modules faciles à comparer. Tripudium a déjà des graines, du mute/solo et des mesures audio. La nouveauté utile consiste à tester l'indépendance vis-à-vis de l'ordre d'évaluation, les pistes supprimées puis réintroduites, la conservation des états de mute et les frontières d'une boucle.

Tous ces fichiers sont présents dans [la récolte Walzer](walzer/README.md), au commit annoncé et avec leurs empreintes. Trois modules autonomes sont exécutés par les tests du dossier. Le compilateur, l'éditeur et le moteur complet de Walzer ne sont pas installés par cette récolte.

## 2. Les projets les plus proches

### Langages et environnements musicaux

**[Strudel](https://strudel.cc/) et [TidalCycles](https://tidalcycles.org/)** restent les références les plus proches du vocabulaire de patterns. Une partie importante de leurs gestes est déjà étudiée et réécrite dans [le guide algorave de Tripudium](../../docs/algorave.md). Les nouvelles pistes sont les invariants du temps musical, l'isolement d'une voix fautive, la microtonalité et les transitions qui échangent des notes entre deux partitions. Leur code relève de l'AGPL ou de la GPL. Le développement a quitté les anciens dépôts GitHub pour Codeberg ; cette étude ne relance pas une exploration de ce dépôt, conformément à la consigne déjà documentée dans Tripudium.

**[Glicol](https://github.com/chaosprint/glicol)** est particulièrement pertinent : langage et moteur Rust, exécution WebAssembly et graphes audio modifiés en cours de jeu. `rs/main/src/lib.rs` et le mécanisme de différence de graphe sont des références plus proches d'un moteur de navigateur que les seuls systèmes desktop. Licence MIT pour son code. Les graphes et la gestion de leurs changements doivent être audités et mesurés avant adoption ; les commentaires du code ne permettent pas de promettre un retour arrière parfait pour toute erreur.

**[Elementary Audio](https://github.com/elemaudio/elementary)** offre des graphes DSP déclaratifs, dont le moteur réconcilie les versions. C'est un bon donneur pour les effets modulables, les bus et le changement de graphe. Son intérêt n'est pas de « découvrir AudioWorklet » : Tripudium en utilise déjà un. Un prototype limité à un effet et à ses changements à chaud est beaucoup plus facile à évaluer qu'une migration générale.

**[Gibber / Gibberish](https://github.com/gibber-cc/gibberish)** réunissent synthèse, séquencement et modulation. Les modules DSP isolés sont intéressants pour des sources de modulation à fréquence audio. L'étiquette MIT du projet ne suffit pas pour redistribuer l'ensemble : le paquet Gibberish observé dépend aussi de `@strudel.cycles/mini`. Le catalogue distingue donc licence propre et dépendances.

**[Limut](https://github.com/sdclibbery/limut)** combine déjà live coding, Web Audio et WebGL. C'est l'un des voisins les plus proches par l'expérience musicale et visuelle. Les pools de nœuds, la durée de vie des worklets, les paramètres segmentés et le feedback vidéo sont des points précis à examiner. La licence racine observée est **CC BY-SA 4.0**, avec des ressources tierces distinctes. L'étude retient les mécanismes comme références ; elle n'en importe pas le code.

**[Weft Loom](https://github.com/alaca/weft-loom)** est intéressant pour le **fichier de projet contenant la musique et ses sons**, ainsi que les exports de pistes séparées. Son format versionné, la provenance des ressources et la validation à l'import répondent au problème concret d'un `.tripu` transporté sur un autre appareil : les samples personnels de Tripudium restent actuellement dans le navigateur d'origine. Weft Loom est AGPL ; le plan propose notre propre format et notre propre implémentation.

**[VibeLive](https://github.com/VrchStudio/strudel-vibelive)** est un fork Strudel avec assistance IA. L'intérêt précis est la construction du contexte à partir de l'API, du code courant et des sons effectivement disponibles. Tripudium valide déjà des propositions et sait continuer sans modèle : il faut comparer ce contexte et les modes de proposition, pas reconstruire tout l'autopilote. Le code relève de l'AGPL.

**[Topos](https://github.com/Bubobubobubobubo/Topos), [Orca](https://github.com/hundredrabbits/Orca), [Estuary](https://github.com/dktr0/estuary), [Sardine](https://github.com/Bubobubobubobubo/sardine), [SuperCollider](https://github.com/supercollider/supercollider), [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi), [ChucK](https://github.com/ccrma/chuck) et [WebChucK](https://github.com/ccrma/webchuck)** couvrent d'autres façons de jouer : horloges, langages, réseaux, moteurs ou pédagogie. Le catalogue précise les différences de licence, de plateforme et de maintenance. Ce sont des références ciblées, pas huit moteurs à ajouter au studio.

## 3. Les briques qui amélioreraient directement Tripudium

### Tempo indépendant de la hauteur : Signalsmith Stretch

Le manque est précis : les disques de la régie varient actuellement de vitesse via `playbackRate`, ce qui change aussi leur hauteur. La documentation indique une plage de ±4 %. Les **samples** ont déjà `stretch 1` et `top @nom`, avec un étirement par grains dans `samples.stretched`. Ces deux cas ne doivent pas être confondus.

[Signalsmith Stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch) fournit un moteur polyphonique sous MIT et une version Web Audio/WASM. Le module officiel récupéré contient son WASM : il constitue un bon candidat à embarquer localement. Son API expose vitesse, transposition et latence. Le raccordement devrait intervenir à la source de chaque disque décodé, avant EQ, filtre et mixage. Ce n'est pas un effet à ajouter au master pour synchroniser deux morceaux.

La planification doit anticiper la latence de traitement. L'option `rate` concerne le mode lecture de buffers ; le mode audio entrant en continu n'offre pas la même gestion de vitesse. Le laboratoire sert à rendre cette différence observable. Il ne démontre pas encore la qualité sur un set de club : il faut écouter des kicks, des voix, du violon, des accords et des passages transitoires, à niveau comparable. [API Web officielle](https://github.com/Signalsmith-Audio/signalsmith-stretch/tree/main/web).

### Harmonie et temps exact : Tonal

[Tonal](https://github.com/tonaljs/tonal) peut enrichir les gammes, les accords nommés, les renversements et les parcours de voix. Les modules actuels `packages/voicing`, `voice-leading` et `time` sont plus intéressants que l'ajout d'un nouvel ensemble de presets. Tripudium possède déjà `chords`, `follow`, `glide`, `listen`, des règles de frottement et un accordage global : les objectifs utiles sont des voicings plus explicites, une conduite de voix contrôlable et un temps rationnel pour les fractions complexes.

Le module `beat-map` et certains formats d'événements restent expérimentaux ; les versions doivent être figées. La bibliothèque de `packages/` est MIT. **Le site de démonstration est AGPL et un fichier de figures de walking bass a un régime distinct limité à la recherche non commerciale**. Copier le site pour obtenir un moteur d'harmonie serait donc un mauvais raccourci. [Périmètre de licence](https://github.com/tonaljs/tonal/blob/main/docs/LICENSE).

### MIDI de scène : WebMidi.js et modèles de transport

[WebMidi.js](https://github.com/djipco/webmidi), Apache-2.0, expose les messages de notes, de contrôles et de transport. Les fichiers `src/Input.js` et `src/Output.js` sont des points de départ concrets. Tripudium reçoit déjà les notes/CC d'un contrôleur, et exporte des fichiers MIDI ; ces capacités sont différentes de l'envoi de notes en direct et du suivi d'une horloge externe.

Recevoir `clock`, `start`, `continue`, `stop` ou `songposition` ne suffit pas à synchroniser un moteur audio : il reste à lisser le tempo, gérer la phase, le jitter, la déconnexion et la reprise manuelle. Pour la sortie, il faut convertir les temps Web Audio vers les timestamps MIDI et garantir les note-off. [Ableton Link](https://github.com/Ableton/link) est une autre piste, par un pont local ; sa licence et son intégration native demandent une décision distincte.

### Visuels : Butterchurn, Hydra et Limut

[Butterchurn](https://github.com/jberg/butterchurn) est une implémentation WebGL de MilkDrop sous MIT. Les transitions entre presets, le feedback et le découpage du rendu sont des donneurs possibles. Les presets et autres ressources doivent être vérifiés séparément du moteur. [Hydra](https://github.com/hydra-synth/hydra-synth) est très pertinent artistiquement mais AGPL : la solution retenue ici est d'étudier les opérations ou de l'utiliser séparément, pas d'incorporer silencieusement son moteur.

Tripudium connaît les notes et les sections avant qu'elles sonnent. Il faut conserver cette capacité et alimenter les futurs visuels par les événements de la partition, en plus du spectre. Une nouvelle rétroaction implique de mémoriser des images dans la page, les sorties et les ponts. Un simple filtre ajouté à l'aperçu ne suffirait pas. Le garde-fou contre les flashs et les contrôles déjà présents doivent couvrir ces nouveaux rendus.

### Analyse des disques : détection de tempo, Meyda et comparateurs

[web-audio-beat-detector](https://github.com/chrisguttandin/web-audio-beat-detector), MIT, est une piste directe pour comparer l'estimation de tempo et de phase à celle déjà présente dans Tripudium. `guess(AudioBuffer)` produit notamment un BPM et un décalage temporel. Le décalage désigne un battement, pas nécessairement le premier temps d'une mesure. Sa plage par défaut, 90–180 BPM, doit être adaptée aux niches de Tripudium qui vont de 88 à 212 BPM, en comparant aussi les hypothèses de demi-tempo et de tempo double. Cet outil ne fournit pas une grille complète pour un morceau au tempo variable.

[Meyda](https://github.com/meyda/meyda), MIT, fournit des extracteurs spectraux réutilisables pour mesurer énergie, attaques, brillance et variation de texture. Il ne constitue pas à lui seul un détecteur fiable de tempo ou de tonalité. Son wrapper observé `src/meyda-wa.ts` utilise encore `ScriptProcessorNode` : privilégier les fonctions de calcul dans un worker de préparation, pas ce wrapper sur le chemin audio.

[Essentia.js](https://github.com/MTG/essentia.js), [aubio](https://github.com/aubio/aubio) et [Mixxx](https://github.com/mixxxdj/mixxx) donnent des références pour le tempo, les attaques, les tonalités et les grilles. Leurs licences et architectures rendent leur copie directe moins simple. Un outil séparé de comparaison permet déjà d'évaluer les résultats maison sur un corpus, sans remplacer toute la préparation des disques.

### Sessions partagées et dispositifs de scène

[Estuary](https://github.com/dktr0/estuary) et [Flok](https://github.com/munshkr/flok) sont utiles pour penser une session à plusieurs, des rôles et des langages simultanés. [Yjs](https://github.com/yjs/yjs) apporte une brique MIT de documents partagés. Synchroniser le texte ne synchronise pas le son ; il faut séparer édition, autorité de validation, horloge musicale et diffusion audio.

[ossia score](https://github.com/ossia/score) couvre des partitions interactives qui pilotent MIDI, OSC, DMX, son et vidéo. Son intérêt immédiat est une connexion externe à Tripudium, notamment pour la lumière ou des événements de scène. [norns](https://github.com/monome/norns) apporte une autre référence : de petits instruments, comportements et découpages de samples, conçus pour un dispositif dédié. Leur portage intégral serait disproportionné pour le fichier web actuel.

## 4. Comment réutiliser les projets sans accumuler les moteurs

| Mode | Quand l'employer | Exemples retenus |
| --- | --- | --- |
| Copier un module autonome avec sa notice | Contrat simple, licence explicite, peu de dépendances | Fonctions Walzer de hasard, mixer ou estimation de queues |
| Embarquer un composant versionné | Fonction DSP spécialisée difficile à refaire, API petite | Signalsmith Stretch ; éventuellement un sous-ensemble Tonal |
| Réimplémenter un comportement à partir d'une spécification | Syntaxe/architecture différente ou code sous copyleft que le projet ne choisit pas d'adopter | Projet portable de Weft Loom, gestes de Tidal, feedback de Hydra |
| Connecter un programme séparé | Fonction lourde, liée au matériel ou déjà robuste en dehors du navigateur | Link par pont, ossia/QLC+ par OSC, comparaison avec Mixxx |
| Garder comme benchmark ou référence | Gain incertain, projet ancien ou coût élevé | Plusieurs moteurs natifs et environnements pédagogiques |

La copie de code doit conserver les notices qui s'appliquent réellement aux fichiers repris. Une licence permissive à la racine ne requalifie pas les dépendances ni les sons. Dans cette récolte, les copies exécutables proviennent de Walzer et de Signalsmith ; leurs notices sont incluses. Le statut de licence général de Tripudium n'est pas changé par ce dossier.

Walzer documente notamment des banques sans licence globale vérifiée : Dirt-Samples et certains packs de boîtes à rythmes. Elles ne sont pas récupérées ici. VCSL, déjà utilisé par Tripudium, reste une source CC0 identifiée. Il est plus utile d'améliorer le choix, les articulations et la provenance des instruments que d'ajouter indistinctement des milliers de sons.

## 5. Ordre de travail proposé

1. **Comparer Signalsmith à l'étirement actuel puis équiper les platines de disques.** Le gain est directement audible : changer le tempo sans déplacer la tonalité.
2. **Rendre un projet transportable avec ses samples choisis.** Une session devrait pouvoir retrouver ses sons sur un autre poste, avec des identifiants, empreintes et limites clairs.
3. **Consolider les rendus et les transitions.** Estimation de queue, tests de déterminisme, notes tenues et changements rapides ; réutiliser les invariants Walzer.
4. **Envoyer des notes/horloges MIDI, puis suivre une horloge externe.** Deux étapes séparées pour rendre l'intégration vérifiable.
5. **Enrichir les voicings et le temps musical.** Tonal en sous-ensemble et microtonalité évaluée séparément.
6. **Ajouter feedback et transformations visuelles pilotées par la partition.** Rendu cohérent dans toutes les sorties, charge et flashs mesurés.
7. **Évaluer un moteur alternatif uniquement sur un banc comparable.** Walzer, Elementary et Glicol peuvent être comparés sur le même nombre de voix, les mêmes effets et les mêmes contraintes ; leur langage ou leur implémentation ne prouve pas une meilleure qualité sonore.

Les critères de réussite et les points d'entrée sont détaillés dans [PLAN.md](PLAN.md).

## 6. Vérification et limites de l'étude

La recherche combine les dépôts officiels, leurs README, les fichiers de licence et des lectures de code ciblées. Les faits de licence sont distingués des décisions proposées pour Tripudium. Les métadonnées d'activité constituent un instantané ; un dépôt récemment poussé n'est pas automatiquement mature ou fiable.

La veille existante [améliorations](../ameliorations/README.md) et le guide [algorave](../../docs/algorave.md) ont été relus pour éviter les doublons. Le catalogue principal identifie les mentions déjà connues. Les autres références du relevé précédent restent accessibles là-bas ; elles ne sont pas présentées comme toutes revérifiées aujourd'hui.

**Vérifié dans cette livraison :** copies Walzer comparées à leur commit, empreintes et notices conservées, tests des trois modules autonomes, syntaxe et provenance du module Signalsmith et du laboratoire. Le résultat détaillé des commandes figure dans les README des sous-dossiers.

**Pas établi par cette livraison :** qualité sonore supérieure, gain CPU, stabilité d'une heure sur sono, latence des périphériques physiques, fonctionnement de toutes les plateformes, maturité de toutes les bibliothèques, compatibilité globale Strudel/Walzer. Le navigateur de test n'était pas installé et son téléchargement a été refusé par le réseau ; le smoke test navigateur du laboratoire est fourni mais n'a pas été exécuté dans cet environnement.

Il s'agit d'une recherche large et structurée, pas d'une garantie d'avoir retrouvé chaque dépôt existant. Le classement privilégie les projets proches et les composants susceptibles de combler un manque identifié dans le code actuel.
