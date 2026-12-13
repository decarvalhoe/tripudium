# Tripudium

[Ouvrir Tripudium en ligne](https://decarvalhoe.github.io/tripudium/)

Le *tripudium* était une danse rituelle romaine où l’on frappait le sol du pied en cadence.

Tripudium réunit un instrument de live coding et une régie VJ dans un seul fichier `index.html`. Le son est synthétisé avec Web Audio et les images sont calculées avec WebGL2. Le set fonctionne hors ligne, sans compilation. Pour transmettre les visuels directement à une autre application, utilise le [pont Windows](#envoi-direct-vers-resolume-et-obs).

## Première balance

1. Ouvre `index.html` dans un navigateur récent avec l’accélération graphique active. La régie démarre sans son et sans ouvrir de sortie.
2. Baisse le **Master**, clique sur **Jouer**, puis monte progressivement le niveau en surveillant le vu-mètre stéréo. La première scène, **Impulsion**, joue en 4/4 à 134 BPM.
3. Choisis **1 mesure** sous le code, puis clique sur **Orbite**. Le numéro de la mesure de départ apparaît dans l’éditeur. **Annuler** reste disponible jusqu’à la programmation audio du changement.
4. Clique sur **Préparer**, choisis une miniature et une couleur. Le public garde l’image en cours. **Envoyer** lance la transition. **Annuler** abandonne la préparation.
5. Vérifie **Noir** pour couper l’image, puis rétablis-la. **Échap** dans la régie coupe le son, les effets et l’éventuelle entrée d’analyse. Dans un dialogue ou en plein écran, Échap quitte d’abord ce mode.

Pour travailler sur une adresse stable avec Python 3, ouvre un terminal dans le dossier qui contient `index.html` et lance le serveur local.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvre [la régie locale](http://127.0.0.1:8000/). Utilise de préférence cette adresse pour les autorisations du navigateur et les périphériques. Sauvegarde ton set avant de changer de navigateur, de port ou de passer du fichier local au serveur.

## Jouer un set

Les six emplacements contiennent des arrangements modifiables. Le numéro de scène en surbrillance indique la sélection. Un emplacement en attente est marqué en orange.

- **Code live** conserve un brouillon séparé du programme actif. **Évaluer** vérifie le code avant de le transmettre. En lecture, le changement tombe au début du prochain cycle de 1, 2, 4 ou 8 mesures. Un nouvel envoi valide remplace celui en attente. Les toutes dernières millisecondes du cycle sont déjà réservées par le moteur audio.
- **Variation** prépare une modification dans le brouillon. La flèche de retour rappelle une version précédente. Pour repartir exactement de ce que l’on entend, ouvre le menu puis **Reprendre le code en cours**.
- **Autopilote** écrit et joue ses variations. Un clic dans le code reprend la main. Les anciens morceaux Acide, Cobalt et Final restent disponibles dans le menu de session.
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
| Alt + 1 à 6 | Préparer ou déclencher une scène selon le transport |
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

Le bouton **?** décrit les voix, les motifs, les rythmes euclidiens, les notes et les effets. Le moteur vérifie les branches alternatives et limite la densité à 24 voix, 256 événements par motif et 512 notes par mesure, avant probabilités. Pour les changements lourds, teste le passage le plus dense sur la machine du concert.

## Régie VJ

Les sept générateurs sont Flux, Orbite, Tunnel, Prisme, Ondes, Moiré et Damier. Les identifiants dans le code sont `flux`, `orbite`, `tunnel`, `kaleido`, `ondes`, `moire` et `damier`. La commande `visu noir blanc` charge un fond noir. Le bouton **Noir** masque aussi les mires et le code sur toutes les sorties.

- Le menu **Aperçu VJ** permet de contrôler la toile entière ou l’une des sorties A à D avec sa correction géométrique.
- Les miniatures et les palettes agissent directement, sauf pendant **Préparer**. La préparation privée concerne le générateur et la couleur. Les curseurs de réglage restent actifs sur la diffusion.
- Le **cadenas** maintient le visuel et ses paramètres pendant les changements de scène. Les commandes VJ manuelles restent disponibles.
- **Réglages** ajuste la durée du fondu en temps musicaux, la vitesse, le détail, la luminosité, la réaction au son et la cadence maximale. L’option d’affichage du code projette le programme validé, limité aux 24 premières lignes. Le brouillon reste en régie.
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

Le pont Windows crée une source **Spout** sur la machine de régie et/ou une source **[NDI®](https://ndi.video/)** sur le réseau. Les deux protocoles partagent la même image. Aucune fenêtre de projection ni capture du bureau n’est nécessaire. L’envoi est uniquement vidéo. Pour le son, route le master séparément dans ta régie.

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

Le pont écoute uniquement sur `127.0.0.1:17843`. Il accepte une seule régie à la fois avec un code renouvelé au lancement. Il charge les shaders du fichier local et reçoit les paramètres du programme, les niveaux d’analyse audio et, si nécessaire, les pixels de la mire ou de l’incrustation. Le brouillon et le flux du microphone ne lui sont jamais transmis. Après 1,5 seconde sans mise à jour, il passe au noir. Au bout de 6 secondes, il libère les sources. Le démarrage de l’application ne déclenche aucun envoi.

La commande `Tripudium.cmd --test` vérifie les paramètres, les textures, le contrôle d’accès et la mise au noir sans ouvrir de source. Pour un poste sans pont, la capture de fenêtre **Tripudium · Sortie A** reste disponible. Syphon nécessite un outil externe.

## Contrôleur MIDI et sauvegardes

Dans **MIDI**, active l’accès, sélectionne une action puis **Apprendre**. Utilise un potentiomètre CC pour une commande continue, une note ou un bouton CC pour un déclenchement. Les pistes correspondent à leur position dans le mixeur. Les commandes MIDI couvrent notamment les scènes, le transport, le tap tempo, les gains, les mutes, les solos, le noir et l’envoi VJ. Le navigateur doit proposer Web MIDI. L’horloge MIDI externe n’est pas prise en charge.

La session est conservée dans le stockage local du navigateur quand il est disponible. Le menu **Exporter le set** produit un JSON contenant les scènes, le programme actif, le brouillon, le mixage, les affectations MIDI et les profils vidéo. **Importer** vérifie le fichier avant de remplacer la session à l’arrêt. Conserve une copie du JSON avant la représentation.

Les permissions audio et MIDI, les fenêtres publiques, les mires, l’enregistrement et la lecture ne se réactivent pas automatiquement au chargement. Rouvre les sorties et vérifie chaque liaison à la balance.
