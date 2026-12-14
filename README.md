# Tripudium

[Ouvrir Tripudium en ligne](https://decarvalhoe.github.io/tripudium/) · [Accéder aux platines A et B](https://decarvalhoe.github.io/tripudium/?live=1) · [Découvrir les 45 niches](docs/atelier.md)

Le *tripudium* était une danse rituelle romaine où l’on frappait le sol du pied en cadence.

Tripudium réunit un instrument de live coding et une régie VJ dans un seul fichier `index.html`. Le moteur Web Audio associe synthèse et instruments enregistrés. Les images sont calculées avec WebGL2. Le set fonctionne hors ligne, sans compilation. Pour transmettre les visuels directement à une autre application, utilise le [pont Windows](#envoi-direct-vers-resolume-et-obs).

## Premier mix

[Ouvrir le tutoriel dans une session d’entraînement](https://decarvalhoe.github.io/tripudium/?tuto=1)

À la première ouverture du studio en ligne ou du fichier téléchargé `Tripudium.html`, le guide propose cinq étapes dans Composition. Les commandes encadrées sont celles du studio. Le son reste coupé jusqu’à ton premier lancement.

1. Choisis une niche ou garde celle qui est prête sur A et B.
2. Lance l’autopilote avec le volume général limité à 32 % au départ. **Sans son** permet de continuer en silence.
3. Demande à l’agent d’**Aérer** la prochaine phrase ou explore les directions musicales à l’arrêt.
4. Clique sur **Voir le gain**, puis baisse le curseur. Le nombre dans le code de la platine change avec ton geste.
5. Utilise **Reprendre** pour suspendre l’agent en gardant la musique. **Terminer** ferme le guide. Le bouton **Arrêter** coupe le son.

**Passer** ferme le guide à tout moment. Pour le refaire, ouvre **Aide** ou le menu **☰**, puis **Tutoriel du premier mix**. Cet entraînement s’ouvre dans un autre onglet. Les liens de sets partagés ouvrent directement le set.

Pour quitter le mode temporaire, choisis **Quitter l’entraînement** au-dessus des platines, dans **☰** ou dans **Aide**.

- **Continuer ce set** conserve le son, le code et l’agent pendant le passage au studio. La sauvegarde automatique démarre et les choix du DJ rejoignent la mémoire du navigateur. La dernière session remplacée est disponible dans **☰ → Exporter le studio précédent**. Recharge cette copie avec **Importer** à l’arrêt.
- **[Ouvrir mon studio dans un autre onglet](https://decarvalhoe.github.io/tripudium/?studio=1)** retrouve la session enregistrée et laisse l’entraînement ouvert. Le nouvel onglet démarre sans son.

## Partager Tripudium

Le lien à transmettre est **[decarvalhoe.github.io/tripudium/](https://decarvalhoe.github.io/tripudium/)**. Le studio est public et fonctionne sans compte, sans installation et sans clé API. À la première visite, choisis une niche dans Composition et clique sur **Autopilote**. Le navigateur garde ta session sur ce poste.

Dans la barre du haut, clique sur **Partager**. Sur petit écran, cherche les trois points reliés.

- **Le studio** donne le lien d’accueil. Chacun retrouve sa propre session en revenant.
- **Départ du set** propose la niche, la durée par titre, la direction et la graine du générateur. Par exemple, [écouter București en mode Espace](https://decarvalhoe.github.io/tripudium/?live=roDub&set=128.deep.541). Le destinataire lance **Écouter** dans une session temporaire à 32 % du volume général. **Exporter** garde son travail en JSON sans remplacer son studio. Le lien reproduit les réglages de départ du générateur. Les interventions du DJ, les modèles distants, le tempo manuel et la suite du mix peuvent différer.
- **Copier le lien** fonctionne aussi sur ordinateur. **Envoyer** ouvre le partage du système quand il est disponible. Scanne le QR code ou clique dessus pour le télécharger en PNG.
- **Télécharger le studio pour jouer hors ligne** enregistre le fichier autonome `Tripudium.html` avec les instruments intégrés. Pour transférer ton travail, exporte aussi ta session dans le menu et importe-la sur l’autre poste.

Le partage ne joint ni code personnel, ni fichiers audio, ni mémoire DJ, ni clés. Le QR code est généré directement dans le navigateur avec [uqr](https://github.com/unjs/uqr), dont la licence est incluse dans `index.html`. Les banques locales se choisissent sur chaque poste. Les services Claude et les sorties Spout ou NDI demandent leurs ponts locaux respectifs.

## Code live en continu

[Ouvrir la scène de code](https://decarvalhoe.github.io/tripudium/?live=roDub), choisir une niche puis cliquer sur **Autopilote**. Le moteur local compose sur huit voix et assure les transitions entre A et B. Il garde un thème sur plusieurs titres, évalue les événements de chaque proposition et prépare le nouveau code avant le prochain départ. La lecture n’a pas de fin programmée.

- Choisis **Récit**, **Espace** ou **Pression** et une durée de 64, 128 ou 256 mesures par titre. **Rappel**, **Aérer** et **Relance** dirigent la prochaine phrase disponible hors transition.
- **Sons** affiche les instruments de la platine sélectionnée. À l’arrêt, écoute chaque piste seule. En autopilote, remplace son instrument à la prochaine phrase du titre. Un sample chargé à la main reste prioritaire.
- **Composition** montre A et B en parallèle. Clique sur un nom de voix pour atteindre sa ligne, sur **A + B** pour isoler un éditeur ou sur **Scène** pour agrandir l’ensemble. Sur petit écran, **Partition** ouvre les commandes de la platine choisie.
- **Ctrl + Entrée** valide les lignes modifiées au prochain cycle. L’agent les garde sur ce titre et continue sur les autres voix. Un diamant repère tes lignes. **Maj + clic** sur leur nom en rend une à l’agent. **Libérer** lui rend tous les réglages protégés de la platine.
- **−** dans la marge retire la voix en douceur. **Annuler** la rappelle. **Préciser le motif** ou **Mémoire** permet d’expliquer le retrait, immédiatement ou après le set. Les préférences musicales et les retraits se conservent par niche sur ce navigateur.
- **M** hors du code, **Reprendre** ou **BEAT SYNC** sur la FLX4 suspend l’agent en gardant le son. **Maj + M** reprend le relais. **Agent → Quitter le set continu** libère les réglages.
- **Agent → Autonome** confie la musique au moteur du navigateur. Le studio démarre dans ce mode.
- **Agent → IA locale** utilise le modèle de conversation de ton choix dans Ollama sur ce poste. Lance `node src/ollama.cjs`, puis **Voir les modèles** et **Activer en continu**. Depuis le site publié, tu peux aussi [télécharger le relais seul](https://decarvalhoe.github.io/tripudium/src/ollama.cjs).
- **Agent → Abonnements** utilise sur ton poste les clients officiels Codex avec ChatGPT ou Claude Code avec ton compte Claude. Ouvre le [guide de connexion](docs/composition.md#agents-par-abonnement). La direction à la demande attend ta consigne. La direction continue peut aussi écrire les prochains thèmes et choisir les transitions.
- **Agent → Claude API** propose 1, 4 ou 8 appels pour les thèmes, ou une direction continue sans plafond de demandes par set. Chaque génération peut être facturée. Le [guide de direction artistique](docs/composition.md#direction-artistique-du-set) explique la connexion, le mode `--live` du pont et la reprise manuelle.
- **Consigne IA** apparaît au-dessus du code une fois le set lancé avec un abonnement, Ollama ou Claude API en continu. Écris « Une respiration, puis la basse, puis une relance rythmique » et valide avec Entrée. **1 plan** guide trois phrases de huit mesures. **En continu** garde la consigne jusqu’à son remplacement, son effacement ou la fin de la direction IA.
- **Agent → Mémoire des refus** regroupe les retraits de lignes, les gestes et les thèmes rejetés. Tu peux préciser la raison, oublier un choix ou effacer les refus de cette niche.

[Guide du set continu et des commandes de scène](docs/composition.md#jouer-un-set-continu) · [Instruments et commande `sound`](docs/timbres.md) · [București : une intention par titre](docs/rominimal.md) · [Peak time : réglé sur 330 disques](docs/peaktime.md)

La banque intégrée réunit 162 prises de la [Versilian Community Sample Library](https://github.com/sgossner/VCSL) sous CC0. Les prises, regroupées en 24 sons, se combinent avec quarante timbres de synthèse et les voix d’origine.

Dans **București**, chaque titre part d’une intention : une sensibilité de la scène parmi huit, un geste de basse, une signature, une salle, une matière de fond et un événement rare. Survole la ligne des sons pour la lire. Le [document de la niche](docs/rominimal.md) réunit la recherche, les mesures et les réglages `space`, `grain`, `heat`, `drift`, `dip`, `sway`, `vary` et `crush`. Avant de jouer un titre, l’agent en écoute quatre mesures hors ligne : il règle son niveau et la place de chaque piste, et choisit parmi plusieurs candidats celui qui sonne le plus loin des titres précédents. Ce choix à l’oreille vaut pour toutes les niches.

Dans **Techno · peak time**, chaque titre part aussi d’une intention : une sensibilité parmi huit, un grave entre les kicks (levée, contretemps ou roulement), une figure de charley, une signature et une forme avec ses breaks, sa montée et ses chutes de kick. Ces choix suivent les proportions relevées sur 330 disques du commerce, mesurés sur place avec `node outils/disques.cjs`. Le [document de la niche](docs/peaktime.md) donne la recherche, les mesures, les treize instruments ajoutés et ce qui reste à faire.

## Garder les morceaux en code

**Prises** dans la barre du haut ouvre la bibliothèque de ce navigateur. Sur mobile, passe par **☰ → Prises de code**.

- **Enregistrer le live** arme A et B avant le départ ou inclut la mesure en cours. **Finir le live** ou l’arrêt du transport sauvegarde la prise.
- **Garder ce titre** isole la platine dominante en set automatique. Tu peux le décider après avoir entendu le début. Tripudium poursuit la capture jusqu’à la sortie du titre.
- À l’arrêt, choisis une prise, éventuellement un chapitre, puis **Rejouer**. Le moteur audio relit le code et les gestes du mix sans demander de génération. **M** hors du code te rend les platines. **Arrêter** pendant la relecture retrouve le studio de départ.
- Pour garder une copie ou changer de poste, utilise **Exporter .tripu** puis **Importer une prise**. **Code .txt** permet de consulter les changements dans un éditeur.

La prise concerne les platines en mode Code. Les samples personnels et les sources audio externes restent sur leur poste. [Détails et limites de la relecture](docs/composition.md#prises-de-code).

## Banques de morceaux locaux

[Ouvrir les banques](https://decarvalhoe.github.io/tripudium/?banques=1) ou cliquer sur **Banques** dans la barre des surfaces (icône dossier sur petit écran, **Alt + L**). Le lecteur utilise les platines A et B et leurs sorties habituelles. Sur chaque platine on choisit un morceau stéréo ou le code live. Les banques de huit tranches de synthèse restent disponibles en mode Code.

1. **Ajouter un dossier** donne accès en lecture au dossier choisi et à ses sous-dossiers. Pour un accès temporaire, utilise **Ouvrir un dossier pour cette session** ou **Fichiers**. Tu peux aussi déposer des morceaux dans la fenêtre. Ajoute plusieurs dossiers et choisis une banque ou toutes les banques.
2. Recherche par titre, artiste, album, style, nom de fichier ou sous-dossier. L’étoile marque un favori. Trie par BPM ou durée pour préparer la suite. Les formats dépendent du navigateur, notamment FLAC, MP3 et WAV.
3. Les boutons **A** et **B** chargent le titre en silence. Une platine en lecture refuse le remplacement du fichier. À l’arrêt, **Jouer** sur le lecteur lance le disque seul. Si une partition tourne déjà, son code reste actif jusqu’au démarrage du morceau sur cette même platine. Le mixeur conserve la position du crossfader pendant le live.
4. À l’arrêt, **Analyser** (icône onde) donne un aperçu du signal et une estimation du BPM manquant (≈) sur les fichiers de 12 minutes et 90 Mo au plus. La lecture ordinaire se fait en continu. Si le tempo est dédoublé, imprécis ou absent, saisis le BPM d’origine ou clique au moins trois fois sur **Tap**. **Caler** adapte la vitesse à l’autre morceau en lecture si son tempo est connu, sinon à l’horloge du studio, dans une plage de ±16 %. Il faut aligner les temps à l’oreille. Clique dans la forme d’onde et affine le départ par pas de 50 ms dans **Mix live**.
5. **Repère** mémorise la position. **Retour** y ramène la tête en pause. Pour préparer B, garde le fondu sur A, configure le casque dans **Studio → Sorties**, active **CUE** sur B et lance B. Le gain, l’EQ, le filtre, les faders, le master, l’enregistrement et l’analyse VJ passent par le même moteur audio.
6. **Fondu 8 s** lance le morceau opposé et déplace le crossfader. **À la fin** arme ce même relais pour les huit dernières secondes du titre. La platine sortante se met en pause. Bouge le crossfader ou appuie sur **M** hors saisie pour reprendre le fondu. Sur la FLX4, **PLAY** joue ou suspend le fichier chargé, **CUE** près de PLAY revient au repère et **BEAT SYNC** interrompt le fondu. Le CUE de tranche reste celui du casque.
7. **Retour au mix** laisse les disques tourner. La barre des morceaux reste visible sur les autres surfaces. **Code** remet la partition à l’antenne sur cette platine. Pour relancer le directeur de set génératif, réactive les deux partitions ou arrête le transport. Après un arrêt, tu peux éjecter les morceaux pour retrouver le comportement habituel de **Jouer**.

Le navigateur peut mémoriser l’accès au dossier dans son stockage local. **Reconnecter** redemande l’accès et **Actualiser** réindexe la sélection. La croix à côté de la banque l’oublie sans toucher aux originaux ni interrompre le morceau chargé. Les fichiers, leurs chemins et les autorisations restent sur l’ordinateur. L’export JSON et les requêtes de composition n’incluent pas la bibliothèque. Comme tout signal du mix, les morceaux joués sont audibles dans le master enregistré et les sorties audio activées.

## Set hybride en direct

[Préparer un set hybride](https://decarvalhoe.github.io/tripudium/?hybride=1) avec **Mix auto** sur grand écran ou **Banques → Set hybride** sur toutes les surfaces. La sélection et le mix s’exécutent sur cet appareil. Claude est facultatif.

Le [guide du mix automatique](docs/mix-automatique.md) présente les pratiques de DJs étudiées, les sept gestes disponibles, leurs conditions de déclenchement et les limites de l’analyse. Pour découvrir les techniques de mix entre disques, choisis un set de 15 min ou plus.

1. Ajoute une ou plusieurs banques. Choisis **Toutes les banques**, **Banque choisie** ou **Favoris**, puis **Analyser tout** à l’arrêt. Tu peux interrompre et reprendre le calcul. L’analyse décode un fichier à la fois, jusqu’à 12 minutes et 128 Mio. Les formats dépendent du navigateur.
2. Ouvre **Gérer les titres** pour corriger le style, la tonalité, les repères ou la grille, exclure des disques et en placer en tête de file. **Même style** est sélectionné par défaut. **Styles voisins** autorise des familles compatibles. Choisis une durée, un parcours d’énergie, une alternance et une couleur pour les créations. Laisse le tempo vide pour favoriser les disques proches du même BPM. **Plan de Set live** reprend les motifs et styles du plan préparé dans le studio, y compris un plan proposé par Claude. Tripudium ajuste la tonalité au disque voisin.
3. **Préparer le set** affiche l’ordre, les points de départ, les vitesses et les transitions. Vérifie la durée calculée. **Essai · 1 min** enchaîne une création, un disque et une création sur 32 mesures. Les formats de 15 à 120 minutes utilisent des extraits et des phrases de 8 mesures. Un même enregistrement est retenu une seule fois. Si la sélection est étroite, les créations peuvent s’allonger et la durée finale peut être plus courte.
4. **Lancer en auto** remplace les deux programmes à l’arrêt. Le prochain fichier est décodé à l’avance. Le moteur prépare aussi une composition de secours si ce fichier manque ou arrive en retard. Les platines partagent l’horloge Web Audio. L’agent pilote les trois bandes d’EQ, le filtre, le crossfader, les boucles, l’écho et le fondu final. **Retour au mix** laisse la lecture active. Avec un routage casque configuré, **CUE** écoute les huit premières mesures du disque préparé. Clique sur **Set** pour voir les transitions ou **Changer** pour remplacer un disque au moins seize mesures avant son entrée.
5. **M** ou **BEAT SYNC** rend les faders au DJ. Le fichier continue jusqu’à son terme si tu le laisses jouer. **Maj + M** ou **Maj + BEAT SYNC** relance la suite sur la prochaine phrase, en partant de la platine dominante. Les commandes restent locales, même en cas de coupure Internet.

Le style, le tempo, la grille, l’énergie et la tonalité peuvent être estimés. Le calage utilise une variation de vitesse jusqu’à ±4 % qui change aussi la hauteur. Pour les introductions libres ou les tempos fluctuants, contrôle le résultat au casque et ajuste le BPM ou le repère dans **Gérer les titres**, puis prépare le set à nouveau. Les corrections sont locales au navigateur. Les anciens index sont relus et les nouvelles mesures sont calculées lors de l’analyse.

Les mesures restent en cache local dans la limite du stockage du navigateur. **Exporter** dans **Set hybride** produit un index de mesures et d’empreintes audio sans les noms ni les fichiers. Pour le réutiliser, ajoute les mêmes fichiers, clique sur **Importer l’analyse** puis **Analyser tout**. Garde cet index privé. Le JSON de session ne contient ni ces empreintes ni les disques du set.

## Claude dans le studio

Le [panneau Agent](https://decarvalhoe.github.io/tripudium/?agent=claude) interroge un pont local facultatif. Chaque personne utilise sa propre clé API Anthropic. Le site public ne fournit aucun crédit et ne demande pas de coller la clé dans la page.

Depuis le répertoire de Tripudium avec Node.js 20 ou ultérieur, indique le chemin d’un fichier privé contenant la clé. Place ce fichier hors du dépôt.

```sh
node src/claude.cjs "/chemin/prive/cle-anthropic.txt"
```

Ouvre [le studio sur ce PC](http://127.0.0.1:17848/?agent=claude) ou le panneau Agent du site publié. Pour ce dernier, le navigateur peut demander l’accès au réseau local. **Connecter** liste les modèles renvoyés par l’API. Le pont choisit l’espace par défaut si nécessaire. La variable d’environnement `TRIPUDIUM_WORKSPACE_ID` permet d’en préciser un.

- **Tester le modèle** demande une partition d’essai et vérifie sa compilation en préservant le brouillon et la lecture.
- **Composer avec Claude** transmet la consigne musicale, les paramètres et un exemple de structure. Vérifie la réponse avant de choisir **Écouter et modifier** ou **Préparer le set**. **Annuler la proposition** restaure le brouillon précédent.
- **Faire tester par Claude** demande deux titres fictifs, teste leur plan, la compilation des phrases, l’alternance, le fondu, la sortie et la largeur de l’interface. Si le plan reçu est invalide, le moteur effectue les cinq autres contrôles avec un plan témoin local et le signale. Le second appel transmet les six indicateurs de réussite pour obtenir un bilan. Ce diagnostic se déroule hors lecture, sans évaluer le rendu audio ni le contrôleur physique.

Chaque demande de génération peut consommer des crédits API. Le diagnostic en utilise deux. Le pont écoute uniquement sur `127.0.0.1:17848` et accepte les requêtes du studio local et de l’origine `https://decarvalhoe.github.io`. La clé reste dans le processus Node et sert à l’authentification auprès d’Anthropic. Les commandes de direction continue effectuent des appels automatiques uniquement après activation explicite pour le set. Ferme le pont avec **Ctrl + C**. Il s’arrête après huit heures d’inactivité.

Pour rattacher un dossier déjà analysé au studio local, ajoute les chemins du dossier et de l’index exporté.

```sh
node src/claude.cjs "/chemin/prive/cle-anthropic.txt" "/musique" "/chemin/prive/analyse.json"
```

[Set hybride sur ce PC](http://127.0.0.1:17848/?hybride=1) retrouve les fichiers correspondant à l’index. Seule cette version locale peut lire les morceaux rattachés au pont. La version en ligne demande une sélection dans le navigateur. Aucun fichier, chemin ni index de banque n’est transmis à Claude.

Les tests `node tests/claude.cjs`, `node tests/hybride.cjs` et `node tests/djing.cjs` utilisent Chrome et `playwright-core`. Ils emploient une API simulée et des sons synthétiques, sans clé réelle ni frais.

## Direction artistique

[Essayer la direction à București](https://decarvalhoe.github.io/tripudium/?direction=story) · [Carnet, 11 comparaisons et guide de régie](https://decarvalhoe.github.io/tripudium/recherche/) · [Set de 10 min 19](https://decarvalhoe.github.io/tripudium/recherche/#set)

Le lien d’essai ouvre une session temporaire avec le master à 32 %. Dans ta session habituelle, ouvre **Direction** sur grand écran ou **Set live → Direction**. Les écoutes en ligne utilisent les MP3 du dépôt GitHub. Le ZIP contient aussi ces enregistrements pour une écoute hors ligne. La régie reste silencieuse jusqu’à une commande de lecture. Les anciens sets s’ouvrent en mode **Original**.

1. Choisis une scène, une intention et une graine. Sur **București**, laisse **Récit**, trois titres et la graine 541. Chaque barre de la frise représente huit mesures. Sa hauteur indique la densité d’attaques du titre.
2. Clique sur **Écouter**. Bascule entre **Original** et **Dirigé** sur la même phrase, puis compare la cinquième phrase du premier et du deuxième titre. Les fondus s’écoutent dans le set complet.
3. **Préparer le set** remplace la liste par la proposition et ouvre les réglages. **Lancer le set** applique la proposition et démarre. Fermer sans appliquer laisse le plan précédent intact. **Plan + conduite** exporte le plan, le suivi visuel et les intentions. Pour les restaurer, importe le fichier avec **Set live → Ouvrir**. Le moteur recalcule les phrases à partir du plan.
4. En concert, clique sur le statut de l’agent. Choisis **Retenue**, **Récit** ou **Pression** pour les prochaines phrases libres. Le directeur utilise des règles locales et préserve la transition en cours. **M** reprend le mix. **Maj + M** le rend à l’agent. Sur la FLX4, utilise **BEAT SYNC** puis **Shift + BEAT SYNC**.
5. Une intervention manuelle sur la scène visuelle suspend le suivi du thème. Pour le réactiver, bascule **Image** sur **VJ d’origine** puis **Liée au thème**. Les réglages de noir et de verrouillage restent prioritaires.

### Sortie navigateur et OSC

Pour cette option, [télécharge le projet](https://github.com/decarvalhoe/tripudium/archive/refs/heads/main.zip), extrais le ZIP et exécute l’une de ces commandes avec Node 20 ou plus récent, depuis le dossier de `index.html`. Aucune dépendance npm pour le relais.

| Commande | Sortie |
| --- | --- |
| `node src/regie.cjs index.html` | Image pour une source navigateur OBS, 16/9, WebGL2, sans son ni commandes |
| `node src/regie.cjs index.html --osc 9000` | Même image et 16 paramètres OSC vers le port UDP local 9000 |
| `node src/regie.cjs index.html --resolume 7000 3` | Même image et opacité de la couche 3 de Resolume sur le port OSC local 7000 |

Ouvre la première URL dans Chrome, coche **Sortie locale** puis lance le set. La seconde URL est la source navigateur. Le relais écoute sur `127.0.0.1` et recrée ses adresses à chaque lancement. **Ctrl+C** le termine. Adapte le port et réserve une couche dédiée à Resolume. La commande d’opacité se suspend en manuel et envoie zéro au noir ou à l’arrêt. Elle ne restaure pas la valeur antérieure.

Voir [les trajets vidéo et les adresses OSC](https://decarvalhoe.github.io/tripudium/recherche/#s7). Pour Spout et NDI, utilise le [pont Windows](#envoi-direct-vers-resolume-et-obs). Chaque lanceur ouvre sa propre régie. Choisis-en un seul par set.

### Écouter un set

| Étude | BPM | Démo | Version club | JSON |
| --- | ---: | ---: | ---: | --- |
| București · deep dub | 124 | [4 min 08](https://decarvalhoe.github.io/tripudium/?ecoute=roDub) | [58 min 50](https://decarvalhoe.github.io/tripudium/?ecoute=roDub&long=1) | [Plan](sets/Bucuresti-124.json) |
| London · 2-step soul | 132 | [4 min 51](https://decarvalhoe.github.io/tripudium/?ecoute=ldnSoul) | [28 min 07](https://decarvalhoe.github.io/tripudium/?ecoute=ldnSoul&long=1) | [Plan](sets/London-132.json) |
| Paris · disco filtrée | 126 | [5 min 05](https://decarvalhoe.github.io/tripudium/?ecoute=parisCut) | [28 min 57](https://decarvalhoe.github.io/tripudium/?ecoute=parisCut&long=1) | [Plan](sets/Paris-126.json) |
| Berlin · dub techno | 132 | [3 min 53](https://decarvalhoe.github.io/tripudium/?ecoute=berlinArc) | [55 min 16](https://decarvalhoe.github.io/tripudium/?ecoute=berlinArc&long=1) | [Plan](sets/Berlin-132.json) |
| Bristol · jazz jungle | 166 | [3 min 51](https://decarvalhoe.github.io/tripudium/?ecoute=bristolRoll) | [21 min 59](https://decarvalhoe.github.io/tripudium/?ecoute=bristolRoll&long=1) | [Plan](sets/Bristol-166.json) |
| Croydon · dubstep profond | 140 | [4 min 34](https://decarvalhoe.github.io/tripudium/?ecoute=croydon) | [26 min 03](https://decarvalhoe.github.io/tripudium/?ecoute=croydon&long=1) | [Plan](sets/Croydon-140.json) |
| Gauteng · private school | 112 | [4 min 34](https://decarvalhoe.github.io/tripudium/?ecoute=gauteng) | [65 min 09](https://decarvalhoe.github.io/tripudium/?ecoute=gauteng&long=1) | [Plan](sets/Gauteng-112.json) |
| San Juan · perreo 2004 | 94 | [7 min 29](https://decarvalhoe.github.io/tripudium/?ecoute=sanJuan) | [41 min 11](https://decarvalhoe.github.io/tripudium/?ecoute=sanJuan&long=1) | [Plan](sets/San-Juan-94.json) |
| Vienne · dub downtempo | 88 | [7 min 16](https://decarvalhoe.github.io/tripudium/?ecoute=vienna) | [41 min 27](https://decarvalhoe.github.io/tripudium/?ecoute=vienna&long=1) | [Plan](sets/Vienne-88.json) |
| Detroit · techno bass | 136 | [5 min 11](https://decarvalhoe.github.io/tripudium/?ecoute=detroit) | [28 min 28](https://decarvalhoe.github.io/tripudium/?ecoute=detroit&long=1) | [Plan](sets/Detroit-136.json) |
| New York · boogie dub | 108 | [5 min 56](https://decarvalhoe.github.io/tripudium/?ecoute=nyDub) | [33 min 47](https://decarvalhoe.github.io/tripudium/?ecoute=nyDub&long=1) | [Plan](sets/New-York-108.json) |

### Techno et psytrance

34 niches s’ajoutent aux études de ville, 16 en techno et 18 en psytrance, de 94 à 212 BPM. Choisis-les dans **Composer → Style**, **Set live → Parcours** ou **Direction → Techno / Psy**. Chaque niche a un plan court dans [`sets/niches/`](sets/niches/), à ouvrir avec **Set live → Ouvrir**. [Le guide](docs/techno-psytrance.md) donne les règles de composition et leurs sources.

Dans un lien d’écoute, **Jouer le set** en haut de la fenêtre lance le parcours affiché au tempo indiqué. **Lancer le set** fait la même chose sous la liste. Dans la session habituelle, **Jouer A/B** démarre les platines et **Lancer le set** lance le parcours.

Les liens d’écoute ouvrent une session temporaire, avec le master à 32 %. Exporte tes changements avant de fermer. [Retour à ta session habituelle](https://decarvalhoe.github.io/tripudium/).

Le [carnet d’écoute](NICHES.md) relie chaque étude aux disques, aux entretiens, aux choix de composition et aux essais audio.

## Première balance

1. Ouvre `index.html` dans un navigateur récent avec l’accélération graphique active. La régie démarre sans son et sans ouvrir de sortie.
2. Baisse le **Master**, clique sur **Jouer**, puis monte progressivement le niveau en surveillant le vu-mètre stéréo. La première scène, **Impulsion**, joue en 4/4 à 134 BPM.
3. Dans **Scènes**, choisis **A** et **1 mesure**, puis clique sur **Orbite**. Le numéro de la mesure de départ apparaît dans la platine. **Annuler** reste disponible jusqu’à la programmation audio du changement.
4. Passe à **Régie VJ**. Clique sur **Préparer**, choisis une miniature et une couleur. Le public garde l’image en cours. **Envoyer** lance la transition. **Annuler** abandonne la préparation.
5. Vérifie **Noir** pour couper l’image, puis rétablis-la. **Échap** dans la régie coupe le son, les effets et l’éventuelle entrée d’analyse. Dans un dialogue ou en plein écran, Échap quitte d’abord ce mode.

Pour travailler sur une adresse stable avec Python 3, ouvre un terminal dans le dossier qui contient `index.html` et lance le serveur local.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvre [la régie locale](http://127.0.0.1:8000/). Utilise de préférence cette adresse pour les autorisations du navigateur et les périphériques. Sauvegarde ton set avant de changer de navigateur, de port ou de passer du fichier local au serveur.

## Surfaces de contrôle

Les onglets changent la disposition de la régie pendant la lecture. Les deux platines, l’enregistrement et les projections continuent à tourner. Masquer un module ne coupe pas son signal.

| Surface | Usage |
| --- | --- |
| Mix live | Mixer deux banques de huit pistes, surveiller le master et préparer les scènes |
| Composition | Éditer A et B côte à côte, régler une tranche et tester une scène |
| Performance | Déclencher les instruments, couper et isoler les pistes, agir sur les effets audio et vidéo |
| Régie VJ | Agrandir le moniteur, préparer le prochain visuel et gérer les transitions |

### Construire une surface

1. Clique sur **+**, choisis une disposition de départ ou **Master seul**, puis donne un nom à la surface. Pour adapter une surface existante, choisis **Modifier la surface**.
2. **+ Module** ajoute une platine, le master, les scènes, l’éditeur, la vidéo, les pads, une tranche ou les effets. Choisis sa position dans le menu avant de l’ajouter. La croix d’un module le masque.
3. Déplace un titre vers le centre d’un autre module pour les échanger, vers un côté pour les juxtaposer ou vers le haut ou le bas pour créer une rangée. Un clic sur le titre ouvre aussi une liste de positions.
4. Tire une séparation pour ajuster les proportions. Tu peux aussi sélectionner la séparation au clavier et utiliser les flèches. Un double-clic équilibre les deux côtés. La flèche de retour annule le dernier changement de disposition.
5. **Terminer** verrouille la disposition et rend les commandes de mix accessibles. La double flèche d’un module l’agrandit temporairement. **Retour** restaure la vue complète. Sur téléphone, les modules s’empilent et les pistes défilent horizontalement.

Chaque surface retient l’affectation de ses potentiomètres et la platine ciblée par les scènes. Les niveaux audio restent communs. Utilise **Ctrl / ⌘ + Alt + 1 à 9** pour rappeler les premières surfaces. Dans **MIDI**, cherche « Surface » pour les associer à un contrôleur.

### Emporter uniquement sa disposition

**Modifier la surface → Surface** permet de renommer, dupliquer, supprimer ou exporter la disposition active. Utilise **+ → Importer une surface** pour l’ajouter à un autre set, sans modifier la musique ni les affectations MIDI. Les dispositions sont également incluses dans l’export du set complet.

Essaie [Régie 16](surfaces/Regie-16.json) avec le duo. Les deux platines occupent la rangée supérieure. Les potentiomètres règlent la réverbération de A et l’écho de B. La tranche sélectionnée, le master et les effets sont alignés en dessous. Pour obtenir les seize instruments, charge le duo séparément.

### Lire et ajuster le mix

- Le tracé de chaque platine représente les accents prévus sur quatre mesures à partir des motifs. Les tirages aléatoires peuvent varier. Les vu-mètres stéréo des pistes mesurent le signal sec après fader, avant le traitement de la platine. Les barres de **VOL** suivent la contribution de chaque platine après le fondu.
- Choisis **Pan**, **Coupe-bas**, **Écho** ou **Réverb.** pour les potentiomètres de chaque banque. Fais glisser un bouton rotatif vers le haut ou la droite pour augmenter sa valeur. Maintiens **Maj** dès le début du geste pour un réglage fin. Les flèches fonctionnent aussi. Un double-clic revient à la valeur de départ.
- Un clic sur le nom d’une piste affiche ses paramètres dans le module **Tranche** ou ouvre ses réglages complets. Les boutons **M**, **S** et **casque** permettent respectivement de couper, isoler et préécouter la piste.
- Le sélecteur **A/B** de **Scènes** cible la platine pour le lancement, les raccourcis et la sauvegarde. Le programme en cours de B est sauvegardé avec son mix et son tempo écrit. A conserve son propre brouillon et pilote le tempo général.

## Studio audio

Dans **Composer** ou **Studio → Composer**, choisis **Boucle manuelle**, puis **Duo A + B**. Les deux programmes en cours sont remplacés, les six emplacements de scène sont conservés. Le duo joue en la dorien à 128 BPM. Ferme le Studio pour retrouver la surface de mix.

1. Place le fondu à gauche et clique sur **Jouer**. A joue un thème deep house. La platine B, calée sur la même horloge, prépare une relance techno.
2. Baisse les graves de B puis amène progressivement le fondu au centre sur huit mesures. Au premier temps de la phrase suivante, remonte les graves de B en baissant ceux de A. Termine le fondu vers B. Les faders, le filtre et l’égaliseur restent indépendants.
3. Clique sur le nom d’un instrument pour ouvrir sa tranche. Essaie le panoramique, le coupe-bas, la réverbération et l’écho synchronisé. Les envois s’ajoutent aux effets écrits dans le motif. Le bouton **CUE** de la tranche permet d’entendre la piste avant son fader, même en mute.
4. **Code A** et **Code B** ouvrent les partitions. **Évaluer** vérifie le programme avant un changement quantifié. L’éditeur principal, les visuels de scène et le tempo restent pilotés par A. B conserve sa gamme et son swing. Son BPM écrit est ignoré pendant la synchronisation.
5. **Figer** maintient la phrase de huit mesures d’une platine. **Manuel** fige les deux et coupe aussi l’autopilote de code. Le jeu sur les faders, les effets, les mutes et les solos reste disponible pendant toute évolution automatique.

**Capacité.** Une banque expose huit pistes par platine, soit seize tranches en accès direct. Au-delà de huit pistes, utilise **Banque**. Le moteur accepte trois banques par platine. La charge dépend de la polyphonie, des effets, du navigateur et du GPU occupé par la régie VJ. Fais la balance avec les deux platines et toutes les sorties actives.

### Composition et jeu

**Pour écouter tout de suite**, ouvre **Composer → Exemples → Deep house · 218**, puis clique sur **Écouter**. Tu entends huit mesures sur la sortie système, au volume du master. Cette écoute fonctionne à l’arrêt et laisse les deux platines intactes. **Jouer** commande toujours le transport du set.

| Style | Graine de l’exemple | BPM | À écouter |
| --- | ---: | ---: | --- |
| Deep house | 218 | 124 | Piano électrique en contretemps et mélodie pincée |
| UK garage | 203 | 132 | Kick décalé, swing et réponses de basse |
| Liquid DnB | 219 | 172 | Basse tenue sur une batterie rapide |
| Afro house | 239 | 120 | Congas accordées et son de bois |
| Techno mélodique | 287 | 132 | Synthé stéréo et accords brefs |
| Acid | 224 | 138 | Résonance et doubles croches |
| Breaks | 221 | 142 | Frappes syncopées et motif FM |
| Downtempo | 335 | 94 | Piano électrique, notes longues et silences |
| București · deep dub | 413 | 124 | Une intention par titre : sensibilité, geste de basse, signature et salle |
| London · 2-step soul | 919 | 132 | Kick brisé, basse d’orgue et syllabes synthétiques |
| Paris · disco filtrée | 707 | 126 | Basse en octaves, guitare au phaser et refrain de cordes |
| Berlin · dub techno | 909 | 132 | Accord bref, échos croisés et longues basses centrées |
| Bristol · jazz jungle | 760 | 166 | Break découpé, contrebasse et cuivre en sourdine |
| Croydon · dubstep profond | 404 | 140 | Caisse claire à mi-temps, sous-grave et harmoniques séparés |
| Gauteng · private school | 217 | 112 | Shakers, accords de neuvième, guitare et log drum à hauteur variable |
| San Juan · perreo 2004 | 718 | 94 | Dembow, caisse claire changeante, réponses de synthé et coupe sur huit mesures |
| Vienne · dub downtempo | 413 | 88 | Orgue rééchantillonné à l’envers, batterie en double temps sur basse lente |
| Detroit · techno bass | 313 | 136 | Kick accordé, basse intercalée, voix robotique et accents droits |
| New York · boogie dub | 212 | 108 | Basse au pouce, neuvièmes sans fondamentale, clavinet et cuivres |

1. Choisis le style avant tes autres réglages. Il propose un tempo, une tonalité et un swing, et libère les quatre cadenas. **Suivre A** copie une fois le tempo, la tonique et le mode de A.
2. **Nouvelle idée** change la graine. Un cadenas conserve l’écriture d’une famille lors de ce tirage. Pour changer seulement la basse, clique sur **Basse** dans **Réécrire**. **Annuler** retrouve la version précédente après un tirage ou une édition de notes. Les degrés de basse et de mélodie suivent les accords même lorsque leurs rythmes sont conservés.
3. Modifie les **Accords** par blocs de deux mesures. Le moteur cherche des renversements proches entre accords voisins. Dans **Motif**, chaque case est une croche du thème de départ, en degrés relatifs à l’accord. `0` joue sa fondamentale, `+2` sa tierce dans une gamme à sept notes et `·` un silence. La grille représente les huit pistes après arrangement, avec anticipations, réponses et silences.
4. **Énergie** règle la densité et l’ouverture des filtres. **Variations** agit sur les réponses et les fins de phrase. **Swing** retarde les doubles croches alternées. **Toucher** nuance les attaques et les vélocités en gardant le kick en place.
5. Choisis une section de départ, une destination et la suite, puis **Charger**. Pour entendre le morceau depuis le début, sélectionne **Intro → A → Évolution automatique**, place le fondu à gauche et lance **Jouer**. En live, prépare B au casque. B suit toujours le tempo de A. **Garder le mix** conserve les réglages des pistes de même nom lors du chargement.

Chaque platine peut tourner en **Boucle manuelle** de huit mesures ou développer les huit sections en **Évolution automatique**. Un cycle de 64 mesures joue une phrase par section. Sur 128 ou 256 mesures, chaque section comporte deux ou quatre phrases. Les cycles suivants font varier le jeu. **Manuel** fige la phrase en cours. Le code reste modifiable.

Dans **MIDI**, cherche « Composer ». Tu peux assigner la préparation des idées, la réécriture par famille, les quatre réglages continus, l’annulation et le choix de la section suivante. Assigne séparément **Charger sur A** ou **Charger sur B** pour envoyer le résultat à la prochaine limite de quantification. Un brouillon non évalué sur A empêche son remplacement par cette commande MIDI.

### Exporter une composition

Les trois boutons de **Morceau entier** utilisent la partition du compositeur. Les exports audio et MIDI partent de l’intro, au tempo écrit, sur un cycle complet.

- **JSON** conserve la partition, les graines et les paramètres. **Ouvrir JSON** la reprend sans charger les platines. La session du navigateur mémorise aussi la section et les cadenas.
- **MIDI** produit un fichier de type 1 à 480 impulsions par noire, avec huit pistes instrumentales et une piste de tempo et de repères. Les notes incluent le swing et le toucher. Affecte les sons et les effets dans ton séquenceur.
- **WAV** calcule à l’arrêt un rendu PCM stéréo 48 kHz, 16 bits, avec les synthés internes et un mix neutre. Le bouton permet d’annuler. Lancer le live interrompt ce calcul. Pour capturer les samples, les effets de tranche, les fondus et tes gestes, utilise **REC** dans la régie.

### Sons et jeu manuel

- Les rythmes et les notes sont originaux. Les principes de construction viennent notamment des analyses de [la basse d’Oblivion](https://learningmusic.ableton.com/make-basslines/oblivion.html) et des [phrases de Ni - Ten - Ichi - Ryu](https://learningmusic.ableton.com/song-structure/ni-ten-ichi-ryu.html) par Ableton, ainsi que du [passage de basses entre deux morceaux](https://wearecrossfader.co.uk/blog/creative-trick-for-genre-transitions-128bpm-150bpm/) de Crossfader.
- **Piste → Charger un son** associe un sample au nom de la piste de cette platine. Le son suit le motif. Sur une voix mélodique, le degré zéro joue le sample à sa hauteur d’origine. Sur une percussion, `tune` règle sa transposition. **Déclencher** le joue en direct pendant la lecture. **Retirer** revient au synthétiseur. Limites par fichier de 8 Mo et 12 secondes, mono ou stéréo, avec un total de 64 Mio décodés par platine. Les samples sont conservés en mémoire seulement. Ils suivent le nom de piste lors d’un changement de scène, et sont retirés à l’import ou au rechargement. Garde les fichiers de ton kit avec le set.
- Aux voix `keys` et `pluck` s’ajoutent `tine` (piano électrique), `wood` (lame frappée), `prism` (synthé stéréo) et `conga` (percussion). De 0 à 1, `feel` nuance le jeu, `color` ajoute des harmoniques à `bass` et `swell` ajoute une montée de bruit filtré à `pad`. `tune` transpose les voix mélodiques et le kick en demi-tons. `punch` règle l’attaque du kick de 0 à 1. `width` règle l’écartement des oscillateurs stéréo de 0 à 1. `attack` s’exprime en secondes sur les sons à enveloppe réglable.

```text
bpm 128
scale a dorian
swing .22
kick "x*4" punch .72 decay .32
hat "[o ~ x o]*4" pan -.2 gain .4
bass "[~ 0]*4" cut 380 dist .12
keys "~ [0,2,4,6] ~ [3,5,7]" room .34 gain .65
pluck "4 ~ 7 9 ~ 7 ~ 2" delay .42 width .7
```

### Agent de composition

**Exemple local** permet d’essayer le parcours sans compte. Avec un abonnement à un assistant de chat, utilise **Copier la consigne**, envoie-la dans ton assistant puis colle sa réponse dans **Partition proposée**. Avec **Écouter et modifier**, tu peux l’ouvrir dans le compositeur, la retravailler et l’exporter avant de charger une platine. Tripudium ne se connecte pas à ton abonnement.

Pour une API compatible Chat Completions, ouvre **Modèle local ou API**, saisis l’adresse complète de la requête POST, le nom du modèle et la clé éventuelle. L’adresse proposée vise un serveur local sur le port 11434. Le serveur doit être démarré séparément et autoriser l’origine de la régie dans sa configuration CORS. Utilise HTTPS pour un serveur distant. Vérifie le destinataire avant de donner une clé. Privilégie un relais local pour les secrets permanents.

**Demander une partition** transmet uniquement la consigne et les paramètres musicaux au service choisi. La clé est utilisée pour une requête, puis retirée du champ. Elle ne figure jamais dans le JSON du set. Un appel distant peut être facturé. La réponse doit fournir un style, une graine, un tempo, une tonalité, un mode, une énergie, quatre degrés d’accords et huit pas de mélodie. Tripudium vérifie les valeurs, construit le code localement et attend **Charger la proposition**. Tu peux ensuite laisser tourner le moteur sans autre appel réseau.

### Set live · laisser l’agent mixer

Ouvre **Set live** dans la barre des surfaces ou dans le Studio. Le moteur local écrit les partitions pendant le jeu et alterne les platines A et B sur l’horloge audio. Le set fonctionne hors ligne avec les instruments internes. Les samples déjà associés aux pistes restent actifs.

1. Choisis un parcours, une courbe d’énergie, un tempo commun et 2 à 32 titres de 64, 128 ou 256 mesures chacun. **Depuis Composer** reprend la partition préparée pour le premier titre et son style pour la suite. **Composer le set** reconstruit le plan avec la graine affichée. La flèche à côté de la graine en tire une autre.
2. Ajuste les lignes du plan. Chaque entrée indique la façon de passer **au** titre concerné. Le tout premier démarre directement à l’arrêt. Son entrée sert lors d’un relais ou d’une nouvelle boucle. La durée affichée tient compte du chevauchement des titres.
3. **Lancer le set** remplace les programmes et initialise les tranches des deux platines. Sauvegarde ton travail avant le départ. Pendant une lecture manuelle, **Prendre le relais** conserve le tempo de A et rejoint progressivement la platine dominante avant de charger le premier titre sur l’autre. Évalue ou annule tout brouillon en attente et coupe l’autopilote de code avant le relais.
4. L’agent écrit une phrase toutes les huit mesures. Il fait varier les instruments, l’intensité, les niveaux de pistes et les envois d’effets. Il prépare l’intro suivante sur la platine silencieuse pour la préécoute. Si la vidéo est déverrouillée, le visuel suit la platine dominante, calculée à partir du fondu, du gain et du niveau de chaque platine.
5. Utilise **− / +** pour alléger ou intensifier les prochaines phrases du titre courant. Les lignes encore éditables permettent de changer la tonalité, le style, l’énergie, la graine et l’entrée des titres à venir. **Avancer** rapproche la transition de la prochaine limite de huit mesures. Les changements déjà engagés sont protégés.
6. À la fin du dernier titre, le niveau descend progressivement sur quatre mesures, puis le transport s’arrête. Active **Boucle évolutive** avant le départ pour enchaîner un nouveau cycle avec les mêmes progressions d’accords et de nouveaux motifs.

| Entrée | Durée | Jeu du mixeur |
| --- | ---: | --- |
| Fondu | 16 mesures | Fondu progressif entre les deux platines |
| Filtre | 8 mesures | Ouverture du filtre de la platine entrante et retrait des graves de la sortante |
| Basses | 8 mesures | Bascule plus rapide du fondu au centre |
| Corte | 8 mesures | Le roulement annonce le passage du grave juste avant le premier temps de la cinquième mesure |
| Duel | 8 mesures | Trois ouvertures brèves de chaque côté du centre et un passage unique du grave |
| Face B | 16 mesures | Le clavinet et les congas arrivent seuls au premier plan. La section rythmique change à mi-parcours et le clavinet sort dans l’écho |
| Bande | 16 mesures | Le clavier inversé mène au changement de basse et de batterie. Les anciens accords repartent dans l’écho |
| Réponse | 16 mesures | Le piano et les syllabes de la première platine appellent la réponse de la seconde au bout de huit mesures |
| Sillon | 16 mesures | La boucle arrive filtrée, s’ouvre sur huit mesures puis remplace l’ancienne basse et laisse partir les aigus |
| Break | 16 mesures | Les deux jeux de cymbales se croisent. Le kick et la caisse claire passent ensemble à mi-fondu |
| Chute | 16 mesures | Huit mesures d’annonce, passage rapide du grave sur le premier temps de la neuvième et retrait de l’ancien motif |
| Dub | 32 mesures | Les percussions, les accords et les graves passent le relais en quatre phrases de huit mesures |
| Piano | 32 mesures | Les shakers et les peaux entrent avant le changement de piano, de grosse caisse et de log drum |

Les entrées échangent le grave autour du milieu du fondu. Le master et le casque restent disponibles. **REC** enregistre le résultat du mix. Le WAV de **Composer** exporte seulement la composition de cet onglet.

**Reprise immédiate.** Utilise **Manuel**, **M** hors des champs de saisie ou **BEAT SYNC** sur la FLX4. Bouger le crossfader, un fader de platine, le trim, l’EQ ou le filtre suspend aussi l’agent. Les deux phrases bouclent, le fondu reste en place et les commandes physiques rattrapent les positions logicielles. Les déclenchements appris dans MIDI restent prioritaires. La préécoute, le volume du casque et le master laissent l’agent actif.

Avec **Relancer l’agent**, **Maj + M** ou **Shift + BEAT SYNC**, la régie retrouve la platine dominante. Si tu as terminé le fondu à la main, elle poursuit le titre entrant à la prochaine phrase et prépare le suivant sur l’autre platine. La barre du set suit les titres, les mesures restantes et l’avancement du fondu sur la surface en cours. **Libérer le plan** permet de rester aux commandes et de préparer un autre set. L’arrêt d’urgence reste disponible.

**Plan JSON** sauvegarde l’ordre des titres et leurs paramètres. **Ouvrir** lit ce format distinct du fichier de session. Essaie [Relais 128](sets/Relais-128.json), un set de sept minutes à 128 BPM. La deep house ouvre le set. L’afro house entre à 1 min 30, le UK garage à 3 min 15 et la techno mélodique à 5 min. Le rechargement de la session conserve le plan et les programmes, sans relancer l’agent ni la lecture.

**Avec un modèle** ouvre **Agent → Set live**. Utilise la consigne à copier ou demande un plan à l’API de ton choix. Le modèle peut écrire le style, la gamme, les accords, le motif, l’énergie et le type de transition de chaque titre. Chaque demande à l’API est explicite et peut être facturée. Tripudium valide le JSON et attend **Préparer le set** ou **Remplacer la suite**. En live, une nouvelle proposition remplace uniquement les titres à venir et conserve le tempo et la durée par titre du set en cours. Une absence de réponse laisse le plan actuel en place.

### Master, préécoute et enregistrement

**Master & FX** donne accès à l’EQ, à la largeur stéréo, au sidechain du kick, à la réverbération et à l’écho ping-pong. Le master utilise un coupe-bas à 25 Hz, un recentrage progressif du grave, une compression liée et une saturation douce de fin de chaîne. Le spectre est pris avant le volume général. La corrélation et les crêtes sont mesurées après volume. Les indicateurs affichent les crêtes des échantillons, sans mesure certifiée de crête vraie ou de LUFS.

Dans **Studio → Sorties**, à l’arrêt, choisis la carte puis applique le routage. Si les périphériques sont masqués, **Autoriser la liste des sorties** lance le sélecteur du navigateur ou demande brièvement le micro pour obtenir la liste. Le flux temporaire est refermé immédiatement. Consulte les [conditions de sélection de sortie dans Chrome](https://developer.chrome.com/blog/audiocontext-setsinkid).

| Routage | Façade | Préécoute |
| --- | --- | --- |
| Stéréo | 1–2 | Inactive |
| Carte quatre canaux, par exemple DDJ-FLX4 USB | 1–2 | 3–4 |
| Stéréo séparée avec câble de séparation | Gauche mono | Droite mono |

Le mode quatre canaux est refusé si le navigateur n’en expose que deux. La préécoute de platine est prise après EQ et filtre, avant fader et fondu. Vérifie le casque à bas niveau avec le fondu sur A et le CUE de B. Le master général et la préécoute ont des niveaux distincts. **REC** et **NDI** conservent le master stéréo après volume dans les trois modes. La préécoute n’entre dans aucun des deux.

### DDJ-FLX4 et autres contrôleurs

Connecte la FLX4 en USB puis active **MIDI**. Le profil s’applique aux entrées nommées DDJ-FLX4. Les affectations apprises ont priorité. Tu peux choisir un port précis et désactiver le profil. Les commandes continues du profil attendent que le potentiomètre physique rejoigne sa valeur dans le Studio. Cette reprise évite un saut au premier mouvement.

| Commande FLX4 | Fonction |
| --- | --- |
| BEAT SYNC, à gauche ou à droite | Rendre la main au DJ au relâchement du bouton |
| Shift + BEAT SYNC | Confier à l’agent la suite du titre dominant |
| PLAY de gauche ou droite | Démarrer la lecture puis ouvrir ou couper A ou B, en gardant la synchronisation |
| Faders, TRIM, LOW / MID / HI, CFX | Niveau, gain, EQ et filtre de la platine |
| Crossfader, MASTER LEVEL | Fondu A/B et volume général |
| CUE de tranche, HEADPHONE MIX et LEVEL | Sélection de la platine à écouter, mélange CUE/master et niveau du casque |
| CUE à côté de PLAY | Retour au repère du fichier chargé ou banque de huit pistes suivante en synthèse |
| Mode HOT CUE, pads 1 à 8 | Mute de la piste, solo avec Shift |
| Mode PAD FX1, pads 1 à 8 | Choisir une piste. TRIM règle son gain, LOW sa réverbération, MID son panoramique, HI son écho et CFX son coupe-bas |
| HOT CUE ou même pad FX1 | Revenir aux commandes de platine |
| Mode SAMPLER, pads 1 à 8 | Déclencher l’instrument ou le sample de la piste en cours de lecture |

Le profil suit la [table MIDI officielle DDJ-FLX4](https://downloads.support.alphatheta.com/software_info/dj-controllers/DDJ-FLX4/DDJ-FLX4_MIDI_message_List_E1.pdf). Il utilise les messages de notes et les octets principaux des contrôleurs continus. Les jogs et le retour des voyants ne sont pas pilotés. Pour un autre contrôleur, recherche une commande dans **MIDI** puis utilise **Apprendre**. Une affectation « Banque » suit la banque sélectionnée sur la platine concernée.

## Jouer un set

Les six emplacements contiennent des arrangements modifiables. Le numéro de scène en surbrillance indique la sélection. Un emplacement en attente est marqué en orange.

- **Code live** conserve un brouillon par platine. **Mix** suit la platine dominante et garde la cible stable pendant la saisie. Choisis **A** ou **B** pour fixer la destination. **Évaluer** vérifie le code avant de le transmettre. En lecture, le changement tombe au début du prochain cycle de 1, 2, 4 ou 8 mesures. Un nouvel envoi valide remplace celui en attente. Les toutes dernières millisecondes du cycle sont déjà réservées par le moteur audio.
- **Variation** prépare une modification dans le brouillon. La flèche de retour rappelle une version précédente. Pour repartir exactement de ce que l’on entend, ouvre le menu puis **Reprendre le code en cours**.
- **Autopilote** compose en continu dans la niche choisie. Choisis **Libre · code A** pour varier le programme de A. Tu peux intervenir pendant la lecture et rendre tes lignes à l’agent avec **Libérer**. Les anciens morceaux Acide, Cobalt et Final restent disponibles dans le menu de session.
- **Tempo** se règle avec les boutons − et +, au clavier dans le nombre, ou en cliquant au rythme sur le libellé **BPM** au moins trois fois. Le changement évalue le brouillon en entier.
- **Mixeur** agit immédiatement. M coupe une piste, S l’isole. Plusieurs solos peuvent coexister. Un double-clic sur un fader remet la piste à 0 dB. Le bouton de réinitialisation rétablit les pistes et laisse le master en place. Une voix préfixée par `_` doit être réactivée dans le code.
- **Sauvegarder** remplace l’emplacement choisi avec le code, les niveaux des pistes, les mutes, les solos et les paramètres visuels de scène. Le master, la géométrie et les réglages de diffusion sont communs au set. Le menu à trois points d’une scène permet de rétablir son original.
- **REC** enregistre le master stéréo après volume. Un deuxième clic ou l’arrêt de la lecture déclenche le téléchargement. Le format dépend du navigateur, notamment WebM/Opus. L’enregistrement reste en mémoire jusqu’à l’arrêt. Pour un concert long, privilégie un enregistreur de régie et un test préalable.

### Raccourcis

| Commande | Effet |
| --- | --- |
| Ctrl ou ⌘ + Entrée | Évaluer le brouillon |
| Ctrl ou ⌘ + . | Démarrer ou arrêter |
| Ctrl ou ⌘ + M | Couper ou rétablir la voix à la ligne du curseur |
| Alt + Maj + F | Ranger le code |
| Ctrl ou ⌘ + / | Mettre la voix en commentaire ou la rétablir |
| Alt + ↑ ou ↓ dans l’éditeur | Déplacer la voix |
| Alt + Retour arrière dans l’éditeur | En autopilote, retirer la voix jouée et mémoriser le refus |
| Tab quand une liste est ouverte | Compléter le mot |
| M ou Maj + M hors saisie | Prendre la main sur le set ou le rendre à l’agent |
| Alt + 1 à 6 | Lancer une scène sur la platine sélectionnée dans Scènes |
| Ctrl ou ⌘ + Alt + 1 à 9 | Rappeler une surface |
| ← et → hors saisie | Parcourir les visuels |
| B hors saisie | Basculer le noir général, y compris depuis une sortie |
| Double-clic ou F dans une sortie | Basculer le plein écran de cette fenêtre |
| Échap dans la régie | Arrêt d’urgence du son |

### Écrire un motif

Une voix par ligne. Chaque motif remplit une mesure. Les voix partagent la gamme, le tempo et le swing. Pour doubler une voix, ajoute un numéro à son nom, par exemple `fm2`.

```text
bpm 134
scale a phrygian
visu flux lime
swing .12
duck .6

kick  "x*4" dist .24
clap  "~ x ~ x" room .22
hat   "x(11,16)" gain "[.52 .18]*8"
bass  "[~ 0]*4" cut 460 dist .3
acid  "0 0 7 0 <3 5> 0 1 8" cut 320..1800/8 reso 12
pad   "<[0,2,4] [1,3,5]>" room .55 gain .42
```

Une ligne qui commence par `|` continue la voix du dessus. Elle peut couper les réglages ou le motif :

```text
lead "<[4 0 6 0 6 0 0 0]!4
     | [5 1 7 1 7 1 1 1]!2>"  gain .4  decay .16
     | cut 880..4800/16:sin  room .2
```

### L’éditeur graphique

**Évaluer** range le code : réglages généraux en haut, noms et motifs alignés, lignes coupées à la largeur du panneau, répétitions raccourcies. Les notes ne changent pas. Les phrases du set et de l’autopilote arrivent déjà rangées.

- Chaque voix montre ses notes à droite du texte, avec la tête de lecture. La barre de gauche s’allume quand elle joue.
- Les couleurs des noms distinguent rythme, basse, accords et mélodie.
- Clique sur une valeur pour ouvrir son curseur. Pour un balayage, il règle le départ, l’arrivée, la durée et la forme. Si le code est synchronisé, le son suit aussitôt. Sinon, la valeur part à la prochaine évaluation.
- La liste de mots s’ouvre pendant la saisie, avec leur rôle.
- Le bouton **Affichage du code** règle la largeur, la taille, la façon dont les notes s’allument et chaque élément graphique. Ces choix sont gardés dans la session.

**From Scratch · 9 min** part d’une page vide avec un décompte. Chaque envoi est gardé : **Revoir** rejoue l’évolution du code en musique et **Exporter** l’enregistre en JSON.

**Clip vidéo** enregistre le visuel, le code et le master dans un seul fichier, en vertical, carré ou paysage. La caméra est facultative et son image reste sur l’ordinateur. Le format du fichier (MP4 ou WebM) dépend du navigateur.

### Développer un motif

Le bouton **Techniques** de l’éditeur ajoute un procédé de composition à la voix choisie, sans toucher au son en cours. Les mêmes outils s’écrivent directement dans le code.

```text
bpm 124
scale d dorian
chords "<0 5 2 6>"
form   "<A!8 B!8 C!8 B!8>"

kick   "x*4" in AB
snare  "~ x ~ x" every 8 roll in B
hat    "x?.2*16" chunk 4 ply gain .4 in ABC
bass   "[~ x]*4" follow cut 400..1400/8:up in AB
pad    "x" follow strum .4 room .5 gain .45 in BC
pluck  "x" follow arp updown 16 gain .4 in B
lead   "x(7,16)" walk 0..9 loop 4 off 3/16 2 .5 gain .45 in B
```

`chords` partage une progression entre les voix qui portent `follow`. La basse joue la fondamentale et les accords gardent des notes voisines. `form` découpe le morceau en sections et `in` choisit celles où la voix joue. Une nouvelle forme commence à sa section A au moment de l’envoi. Corriger une voix conserve la position.

Les tirages au hasard dépendent du texte et de la mesure. Un motif avec `?`, `chance` ou `sometimes` se rejoue à l’identique, dans l’aperçu comme dans l’audio. `seed` en propose un autre et `loop` garde les mesures réussies. Seul le réglage `rand`, par exemple `pan rand`, change à chaque lecture.

Le guide [Composer en live coding](docs/composition.md) détaille les techniques, les sources et leurs limites.

Le bouton **?** décrit les voix, les motifs, les rythmes euclidiens, les notes et les effets. Le moteur vérifie les branches alternatives et limite chaque platine à 24 voix, 256 événements par motif et 512 notes par mesure, avant probabilités. Pour les changements lourds, teste le passage le plus dense sur la machine du concert.

## Régie VJ

Les huit générateurs sont Flux, Orbite, Tunnel, Prisme, Ondes, Moiré, Damier et Code. Les identifiants dans le code sont `flux`, `orbite`, `tunnel`, `kaleido`, `ondes`, `moire`, `damier` et `code`. La commande `visu noir blanc` charge un fond noir. Le bouton **Noir** masque aussi les mires et le code sur toutes les sorties.

### Le code comme image

Le programme en cours peut entrer dans le visuel. Chaque note jouée y allume son propre signe. La partition décide quand et comment :

```text
visu  "<tunnel!8 code!8>" "<lime!8 rouge!8>"
texte "<net!8 glitch!8>" 0..1/8:up
```

| `texte` | Effet |
| --- | --- |
| `net` | Texte lisible sur un fond assombri |
| `neon` | Halo qui respire avec le kick |
| `onde` | Les lignes ondulent avec le grave et les médiums |
| `ripple` | Chaque attaque dessine une onde à partir du signe joué |
| `glitch` | Bandes décalées et couleurs séparées |
| `pluie` | Les colonnes tombent |
| `tunnel` | Le code tapisse un tunnel |
| `miroir` | Kaléidoscope de texte |
| `zoom` | Gros plan sur la ligne qui joue |
| `pochoir` | Le visuel n’apparaît que dans les lettres |

Le second nombre règle l’intensité, fixe ou balayée. **Réglages VJ → Traitement du code** impose un choix, quelle que soit la partition. Le code affiché est celui de la platine dominante. Pendant un set automatique, l’image suit la direction du set, et `texte` reste actif.

### Réglages

- Le menu **Aperçu VJ** permet de contrôler la toile entière ou l’une des sorties A à D avec sa correction géométrique.
- Les miniatures et les palettes agissent directement, sauf pendant **Préparer**. La préparation privée concerne le générateur et la couleur. Les curseurs de réglage restent actifs sur la diffusion.
- Le **cadenas** maintient le visuel et ses paramètres pendant les changements de scène. Les commandes VJ manuelles restent disponibles.
- **Réglages** ajuste la durée du fondu en temps musicaux, la vitesse, le détail, la luminosité, la réaction au son et la cadence maximale. L’option d’affichage du code projette le programme validé, limité aux 48 premières lignes. Le brouillon reste en régie.
- Pour accompagner un autre musicien, ouvre **Réglages → Réagir à une source audio externe**. Sélectionne l’entrée de l’interface et autorise-la. Le signal pilote les visuels sans être renvoyé aux enceintes ni à REC. Pour arrêter cette analyse, clique sur **Déconnecter** ou **Entrée VJ ×**. Le tempo de référence reste celui de Tripudium.
- Certains motifs sont très contrastés. Pour une image plus calme, sélectionne **Mouvement réduit**. Vérifie la luminosité et les changements de scène sur le dispositif réel avant l’ouverture au public.

## Installer la diffusion

Toutes les sorties rendent la même toile et partagent l’horloge. Chacune possède sa propre zone source, sa résolution, son orientation, ses coins et son fondu. Chaque fenêtre publique contient uniquement un canevas. Garde la fenêtre de régie ouverte pendant toute la représentation.

### Un projecteur ou un mur LED

1. Configure le bureau en mode étendu. Ouvre **Sorties**, choisis le format de toile ou saisis le rapport largeur / hauteur dans **Sur mesure**.
2. Sélectionne **Sortie A** puis **Ouvrir A**. Autorise les fenêtres supplémentaires si le navigateur les bloque. Déplace la fenêtre sur l’écran du projecteur ou du processeur LED et double-clique pour passer en plein écran.
3. Active **Mire**. Vérifie les bords, le cercle central et l’orientation. **Image entière** préserve le cadre avec des bandes si nécessaire. **Remplir** rogne les bords. **Étirer** utilise tout l’écran.
4. Déplace les quatre points de la grille ou saisis les coordonnées X et Y en pourcentage. Les coins doivent rester dans le cadre et former un quadrilatère convexe. Utilise le bouton de redressement pour annuler la déformation.
5. Désactive la mire, vérifie le noir et surveille la cadence réelle. La résolution choisie règle le tampon de rendu. Le système et le processeur vidéo déterminent la résolution physique du signal.

### Deux à quatre projecteurs

1. Dans **Répartir la toile sur plusieurs projecteurs**, choisis une rangée de deux à quatre sorties, deux sorties verticales ou un mur 2 × 2. Indique le recouvrement mesuré, par exemple 10 % de chaque image.
2. **Répartir** calcule les rectangles source et les fondus complémentaires. La base est un projecteur 16:9 par zone. Ajuste ensuite le format global pour d’autres proportions. Sur un mur 2 × 2, A et B sont en haut, C et D en bas.
3. Ouvre chaque sortie séparément, déplace-la sur son écran et passe-la en plein écran. Utilise les mires individuelles pour identifier les projecteurs, puis la **Mire globale** pour faire coïncider le cercle et les lignes dans les recouvrements.
4. Ajuste les coins, les fondus des bords et le gamma de chaque projecteur. Vérifie les jointures sur un fond clair, une image sombre et une scène animée. Si un processeur ou un logiciel externe gère déjà le fondu, règle les bords correspondants à zéro dans Tripudium.
5. Désactive toutes les mires. Exporte le set avec la configuration validée.

Une horloge commune dans le navigateur ne garantit pas une synchronisation matérielle à l’image près. Pour des sorties verrouillées par genlock, confie la distribution à un processeur ou à une régie adaptée. Quatre rendus 4K simultanés peuvent dépasser la capacité du GPU. Commence à 720p et 30 images/s, puis monte par paliers.

### Envoi direct vers Resolume et OBS

Le pont Windows crée une source **Spout** sur la machine de régie et/ou une source **[NDI®](https://ndi.video/)** sur le réseau. Les deux protocoles partagent la même image. Aucune fenêtre de projection ni capture du bureau n’est nécessaire. Spout transporte l’image. NDI peut inclure le master stéréo sur demande dans **Studio → Sorties → Inclure le master dans NDI**. Utilise la version à jour du pont et un navigateur avec AudioWorklet. Dans OBS, active l’audio de la source NDI et évite de capturer deux fois le master. Vérifie le niveau côté réception. Tripudium utilise la [référence EBU de NDI](https://docs.ndi.video/all/developing-with-ndi/sdk/frame-types), où 1,0 en virgule flottante correspond à −14 dBFS. Vérifie aussi le décalage image/son à la balance. Le noir vidéo ne coupe pas le son.

NDI® is a registered trademark of Vizrt NDI AB.

#### Préparer le PC Windows

1. Installe [Python 3.12 x64](https://www.python.org/downloads/windows/) avec le lanceur Python. Utilise un pilote graphique qui prend en charge OpenGL 3.3.
2. [Télécharge le projet complet](https://github.com/decarvalhoe/tripudium/archive/refs/heads/main.zip) et extrais le ZIP. Garde `index.html`, `Tripudium.cmd` et le dossier `bridge` ensemble.
3. Double-clique sur **Tripudium.cmd**. Au premier lancement, le pont télécharge ses dépendances vérifiées par empreinte dans `%LOCALAPPDATA%\Tripudium`. Fais cette préparation avant le concert. Pour installer uniquement les dépendances, lance `Tripudium.cmd --prepare`.
4. Laisse le terminal ouvert. La [régie locale](http://127.0.0.1:17843/) s’ouvre avec la liaison préconfigurée. Pour retrouver le set du site, exporte son JSON puis importe-le dans cette régie. Tu peux aussi garder le site en ligne et saisir le code à 16 caractères affiché dans le terminal. Autorise alors l’accès local si ton navigateur le demande. En cas de blocage, utilise la régie locale.

#### Passer à l’antenne

1. Dans **Sorties → Spout / NDI**, coche Spout, NDI ou les deux. N’active NDI que sur un réseau de confiance. La source y sera annoncée aux récepteurs.
2. Nomme la source, par exemple **Tripudium**. Sélectionne **Toile entière** pour faire le mapping dans Resolume, ou **Sortie A à D** pour conserver la zone, les coins, les miroirs et les fondus d’un projecteur. Choisis une taille et une cadence. Commence à 1920 × 1080 et 30 images/s.
3. Clique sur **Démarrer l’envoi**. Vérifie la cadence et, pour NDI, le nombre de connexions signalées par le moteur. Ce nombre peut inclure plusieurs connexions d’un même logiciel. Fermer le panneau laisse la diffusion active. L’indicateur en bas de la régie le rouvre.
4. Dans le logiciel de réception, choisis la source qui porte le nom configuré. Pour NDI, le nom du PC peut le précéder.

| Réception | Spout sur le même PC | NDI sur le réseau |
| --- | --- | --- |
| Resolume | Dans [Sources](https://resolume.com/support/en/syphonspout), glisse la source Spout sur un emplacement du deck. | Dans [Sources](https://resolume.com/support/en/NDI_inputs_and_outputs), choisis l’entrée NDI. |
| OBS Studio | Installe [Spout2 Plugin](https://github.com/Off-World-Live/obs-spout2-plugin), redémarre OBS et ajoute **Spout2 Capture**. | Installe [DistroAV et le runtime demandé](https://github.com/DistroAV/DistroAV), redémarre OBS et ajoute **NDI Source**. |

Utilise la mire pour contrôler l’orientation, puis désactive-la. Le code validé est visible si son affichage est activé. **Préparer** laisse le programme à l’antenne jusqu’à **Envoyer**. **Noir général** agit sur les deux flux. Pour libérer les sources, clique sur **Arrêter l’envoi**. Ferme ensuite le pont avec Ctrl+C.

En cas d’image noire sous Spout, vérifie le bouton Noir, le nom de source et le GPU choisi par les deux applications, surtout sur un portable à deux cartes graphiques. Si le flux NDI est introuvable, vérifie le réseau de production et les autorisations de pare-feu de chaque poste. Si la cadence chute, baisse la résolution. Un navigateur suspendu peut interrompre les mises à jour.

#### Fonctionnement du pont

Le pont écoute uniquement sur `127.0.0.1:17843`. Il accepte une seule régie à la fois avec un code renouvelé au lancement. Il charge les shaders du fichier local et reçoit les paramètres du programme, les niveaux d’analyse audio et, si nécessaire, les pixels de la mire ou de l’incrustation. Quand le son NDI est activé, le navigateur transmet aussi des blocs stéréo de 1 024 échantillons à la fréquence de son contexte audio. Le brouillon et le flux du microphone ne lui sont jamais transmis. Après 1,5 seconde sans mise à jour, il passe au noir. Au bout de 6 secondes, il libère les sources. Le démarrage de l’application ne déclenche aucun envoi.

La commande `Tripudium.cmd --test` vérifie les paramètres, les textures, le contrôle d’accès et la mise au noir sans ouvrir de source. Pour un poste sans pont, la capture de fenêtre **Tripudium · Sortie A** reste disponible. Syphon nécessite un outil externe.

## Contrôleur MIDI et sauvegardes

Dans **MIDI**, active l’accès, sélectionne une action puis **Apprendre**. Utilise un potentiomètre CC pour une commande continue, une note ou un bouton CC pour un déclenchement. Les pistes correspondent à leur position dans le mixeur. Les commandes MIDI couvrent notamment les scènes, le transport, le tap tempo, les gains, les mutes, les solos, le noir et l’envoi VJ. Le navigateur doit proposer Web MIDI. L’horloge MIDI externe n’est pas prise en charge.

La session est conservée dans le stockage local du navigateur quand il est disponible. Le menu **Exporter le set** produit un JSON contenant les scènes, le programme actif, le brouillon, les deux platines, les réglages audio du mix, les affectations MIDI et les profils vidéo. **Importer** vérifie le fichier avant de remplacer la session à l’arrêt. Conserve une copie du JSON avant la représentation.

Si la session locale ne peut pas être relue au démarrage, Tripudium charge le set initial et garde l’ancienne telle quelle. Les trois dernières copies distinctes restent dans le navigateur. **Session → Exporter la copie de secours** télécharge la plus récente. Si la copie est impossible, la sauvegarde automatique est suspendue pour ne pas écraser l’original.

Les anciens sets sont acceptés. Un nouvel import restaure les phrases en boucle manuelle. Les samples, les clés d’API, la carte son, l’envoi audio NDI et le CUE ne sont pas enregistrés.

Les permissions audio et MIDI, les fenêtres publiques, les mires, l’enregistrement et la lecture ne se réactivent pas automatiquement au chargement. Rouvre les sorties et vérifie chaque liaison à la balance.

## Vérification du moteur

`node tests/ollama.cjs` teste le relais avec un serveur Ollama simulé. `node tests/pilotage.cjs` vérifie les modes, les veto et la continuité avec des modèles simulés.

`node tests/continu.cjs` vérifie toutes les niches, la fenêtre glissante du set, le code et ses notes, les passages A/B, l’aperçu avant le premier changement, les commandes MIDI simulées, la reprise du brouillon et les réponses Claude simulées.

`node tests/banques.cjs` vérifie deux lecteurs locaux avec des signaux synthétiques, le fondu, le retour au code, le profil MIDI simulé et la réouverture d’un dossier de test dans Chrome. Aucun accès à une bibliothèque personnelle n’est nécessaire.

Les tests de navigateur utilisent Node, Chrome et `playwright-core`. Lance `node tests/tutoriel.cjs` pour les parcours avec et sans son, la reprise du guide et la protection de la session. Son option `--online` vérifie le site publié.

Lance `node tests/partage.cjs` pour tester les liens et la reprise des sessions. L’option `--online` vérifie aussi que le téléchargement public correspond au fichier du dépôt. Lance `node tests/publication.cjs` pour vérifier les comparaisons, l’isolation des liens d’écoute, la restauration de la conduite et le retour en manuel. Lance `node tests/direction.cjs index.html audit.json --plein` pour vérifier les 132 configurations et `node tests/extraits.cjs index.html extraits` pour régénérer les 33 rendus WAV.

Les tests `node tests/regie.cjs` et `node tests/resolume.cjs` utilisent des récepteurs de test locaux. Ils vérifient le relais WebGL, les messages OSC et la perte de liaison. La réception dans les logiciels de scène et la préécoute sur le contrôleur demandent une répétition sur le matériel utilisé.

Avec `node tests/composition.cjs`, vérifie la notation, les transformations, les accords, les sections en lecture, le panneau Techniques et les exemples de la documentation.

Avec Chrome et `playwright-core`, lance `node tests/studies.cjs roDub` pour vérifier la démo, l’isolation de la session, sept largeurs d’écran et les huit titres du parcours long. Ajoute `- test.wav` pour rendre le set court à 48 kHz ou remplace le tiret par l’URL de la régie en ligne à tester. Le test utilise un master de référence à 0,795 et passe par le planificateur Web Audio. Pour Londres, utilise `node tests/studies.cjs ldnSoul - london.wav london.json`. Le dernier argument facultatif sauvegarde le plan court.

Avec `node tests/sub.cjs`, vérifie les attaques des deux tranches de basse de Croydon dans les douze tonalités, puis mesure la hauteur et la séparation sur trois notes isolées.

Avec `node tests/logdrum.cjs`, contrôle l’entrée du log drum, la pulsation des shakers, les durées de frappe et la hauteur du grave après le glissé.

Avec `node tests/dembow.cjs`, vérifie les accents, les changements de timbre de caisse claire, le registre de basse et le passage de l’image entre les deux platines, y compris en présence d’un verrouillage vidéo.

Avec `node tests/reel.cjs`, contrôle la lecture du clavier dans les deux sens, la batterie en double temps et la compensation de hauteur du kick.

Avec `node tests/motor.cjs`, contrôle la hauteur et la fin des impacts graves sur douze tonalités à 70, 136 et 190 BPM, y compris au swing maximal.

Avec `node tests/boogie.cjs`, vérifie les neuvièmes, les anticipations de la basse et du piano, le dialogue du clavinet avec les cuivres et le relâchement des cordes au swing maximal.

Pour mesurer le temps de préparation des notes dans Chrome, lance `node tests/transport.cjs vienna`. Le test démarre le vrai transport, avance vers la première transition au tempo d'origine et vérifie la programmation de chaque attaque sur les deux platines. Le test simule ensuite la reprise et la restitution du fondu avec des messages FLX4. Le son du navigateur de test reste coupé. L’argument accepte aussi les autres identifiants des liens d’écoute.

Avec `node tests/slices.cjs`, contrôle les extraits de batterie de Bristol à 106, 166 et 190 BPM, avant et après le filtre de tranche. Le test vérifie aussi la dynamique des notes fantômes.

Avec `node tests/echo.cjs`, mesure les deux lignes de délai des pistes *oxide* et *wire* à trois tempos. Le test vérifie la séparation des platines, la position des répétitions, la course complète de la réinjection et la décroissance du signal.

Avec `node tests/ensemble.cjs`, contrôle les huit pistes de chaque étude séparément. Le test rend les attaques sur huit canaux en amont des effets de retour et du master. Une crête suffit à détecter une piste muette. Pour juger la balance des instruments, écoute aussi le rendu du set.

Lance `node tests/booth.cjs` pour vérifier le fondu de 32 mesures, la reprise avec une FLX4 simulée et les brouillons de A et B.

Lance `node tests/code.cjs` pour vérifier que la mise en forme ne change aucune note, puis les traitements du code à l’image, les curseurs, la complétion et les réglages sauvegardés.

Lance `node tests/set.cjs` pour vérifier les parcours, les différents fondus, les boucles, les révisions du plan et le retour au mode manuel par MIDI simulé. Le test intervient aussi après programmation du premier temps suivant par Web Audio et vérifie que la régie ne redémarre pas après rechargement.

Lance `node tests/generation.cjs` avec Chrome et `playwright-core` pour vérifier la diversité des graines, les durées, les styles, les six gammes, le mix manuel, la restauration et les exports. Le test relit les événements MIDI de chaque exemple et vérifie un rendu WAV hors ligne.

Lance `node tests/surfaces.cjs` pour vérifier les seize tranches, le déplacement et le redimensionnement des modules en cours de lecture, l’import et l’export des dispositions, la sauvegarde de B et l’affichage sur sept largeurs d’écran.

Lance `node tests/session.cjs` pour vérifier qu’une session illisible est conservée au démarrage.

La commande `node tests/audio.cjs` demande Chrome et `playwright-core` pour le développement. Elle vérifie les arrangements, les contrôles MIDI simulés, la compatibilité des sessions et rend le master et le casque hors ligne pour vérifier leur séparation. Sous Windows, `Tripudium.cmd --test` vérifie aussi le protocole du pont, dont le format des blocs audio.
