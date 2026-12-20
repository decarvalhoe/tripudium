# Tripudium et Ableton Live

## Morceaux entiers et graines

Dans [Studio → Ableton](https://decarvalhoe.github.io/tripudium/?ableton=1), **Morceaux → Live** propose les 139 titres des 46 plans du dossier `sets` et les 53 exemples du compositeur. Le menu accepte aussi les titres du plan en cours, la recette ouverte dans **Composer** et les graines que tu as enregistrées dans ce navigateur. Les variantes procédurales se génèrent à la demande.

1. Choisis la niche puis le titre. Chaque couleur suit une voix de l’introduction à la sortie. La luminosité indique le nombre d’attaques dans la section.
2. **MIDI multipiste** télécharge un fichier MIDI de type 1 à 960 impulsions par noire. Dans la vue Arrangement de Live, dépose le fichier à la mesure 1 sur des pistes séparées. Charge les sons de ton choix. Vérifie le tempo du Set. Le fichier contient le tempo et les repères de section.
3. **Modifier dans Tripudium** reprend la recette dans **Composer**. **Vers Live** prépare la composition courante pour l’export. **Graine JSON** conserve les réglages, l’harmonie et le motif sans les sons.

### Envoyer directement dans Live

Dans le [studio local](http://127.0.0.1:17857/?ableton=1) avec le module LivePilot à jour, **Ajouter dans Arrangement** écrit 64, 128 ou 256 mesures en clips de huit mesures. L’envoi ajoute des pistes à la mesure 1 et conserve les pistes existantes. Utilise de préférence un Set vide. Les envois successifs se superposent. Le tempo global reste inchangé sauf choix explicite. **Équiper les pistes** recherche des instruments dans la bibliothèque de Live et signale les voix à compléter. Aucune lecture ne démarre. Chaque passage dispose de ses propres notes dans le piano roll. Les effets du moteur audio de Tripudium ne sont pas transférés.

### Transformer une retouche en nouvelle composition

1. Clique sur **Live → Graine**. Choisis **Arrangement** ou **Scène Session** puis ouvre un fichier `.als` ou `.mid`. Dans le studio local, **Lire le Set ouvert** récupère aussi des pistes MIDI qui n’ont jamais été créées par Tripudium.
2. Choisis la niche d’arrivée, la piste et son rôle. **Trouver un motif** propose un passage de 1, 2, 4 ou 8 mesures. Corrige la mesure de départ et la tonique estimée à l’oreille. Le tempo de la niche s’applique par défaut.
3. **Conserver dans cette niche** garde une copie locale. **Créer la graine et composer** ouvre le compositeur sur le thème, avec la famille du motif verrouillée. Les platines ne changent pas. Utilise **Écouter**, puis varie les autres familles. Pour partager une graine, exporte son JSON et ouvre-le avec **Composer → Ouvrir JSON**.

Le numéro de graine dépend des notes, de leurs positions, des durées, des vélocités et de la sélection. La basse oriente les fondamentales et la mélodie alimente les huit pas du motif. L’exposition conserve le passage sélectionné sur une voix. Les réponses mélodiques sont rapprochées des notes de la gamme. Sur des accords, la voix haute sert de motif et le rôle Basse retient la voix basse. Les percussions deviennent un rythme sur une voix de percussion. Pour conserver **toute** la polyphonie d’une retouche de Session, utilise la comparaison de clips ci-dessous.

Le traitement des fichiers est local. La graine ne contient ni le fichier source complet, ni de piste audio, ni de plug-in. L’import utilise une grille 4/4, un tempo unique et au maximum 128 attaques pour le motif. Il laisse de côté le rendu des effets, les prises alternatives et les automatismes audio. Une piste audio doit être convertie en MIDI dans Live au préalable. Les fichiers Live étant dépendants de version, l’export MIDI reste disponible pour les Sets incompatibles.

### Préparer une bibliothèque hors ligne

- Après une modification des plans, régénère le catalogue avec `node outils/catalogue-live.cjs --write`. Sans option, cette commande en vérifie la cohérence.
- `node outils/editions-live.cjs DossierNeuf` génère les MIDI, les recettes et les partitions dans un nouveau dossier. Chrome et playwright-core sont requis. Chaque MIDI est relu et comparé à sa source.
- **Expérimental, Live 12 Suite** · `python outils/projets-live.py DossierNeuf/Partitions DossierNeuf/Live --core "chemin de la Core Library"` construit des Sets locaux à partir des modèles et préréglages de ta propre installation. Conserve ces fichiers pour ton usage local. Les timbres sont des propositions modifiables. La relecture des données ne garantit pas l’ouverture dans une version particulière de Live ni le rendu sonore.
- `node tests/compositions-live.cjs` contrôle le navigateur et un pont simulé. `python -B tests/arrangement.py` vérifie l’adaptateur sur des pistes simulées.

## Atelier de composition partagé

**Live héberge les instruments, les racks, les effets et leurs modulations.** Tripudium garde le code de chaque voix et peut recevoir les retouches MIDI et les courbes du Set. Le son sort de l’interface audio choisie dans Live. Sur GitHub Pages, le bouton du studio ouvre le poste local. Les deux origines ont des espaces de sauvegarde séparés. Pour reprendre un code du site, copie-le dans A ou B du studio local.

### Installer le lien une fois

1. Active la surface LivePilot dans Live. L’atelier a été testé avec Live Suite 12.4.16 et LivePilot 1.31.1 sur le port local 9878. Libère ce port de tout autre client. L’atelier fonctionne sans Producer Pal.
2. Dans Tripudium, lance `node outils/installer-atelier.cjs` avec Node 22 ou plus récent. Si la Bibliothèque utilisateur se trouve ailleurs, passe en argument le dossier `Remote Scripts/LivePilot` entre guillemets. Le script installe uniquement `tripudium_studio.py` et sauvegarde son ancienne version en cas de mise à jour. Il laisse les fichiers de LivePilot intacts. Pour retirer le module, supprime ce fichier dans la surface et redémarre Live.
3. Lance `Tripudium-Ableton.cmd` sous Windows ou `node outils/direct-live.cjs --agents` puis [ouvre l’atelier](http://127.0.0.1:17857/?ableton=1). Dans **Studio → Ableton → Atelier**, clique sur **Relier le Set**. Au premier appel après un redémarrage, si le module manque en mémoire, le pont demande à LivePilot de recharger ses modules à l’arrêt. Après une mise à jour du module déjà chargé, redémarre Live.
4. Pour créer des pistes, ajouter des appareils ou produire une nouvelle version, utilise un Set en 4/4, transport et enregistrement arrêtés, pistes désarmées. La lecture en direct à cinq groupes et l’atelier sont deux modes séparés.

### Connexion des modèles

Le lanceur Windows fournit aussi la connexion IA. L’option `--agents` réutilise le lanceur du poste sur le port 17856 ou en ouvre un avec le studio pour les relais Ollama et abonnements. Dans **Composition → Agent**, utilise **Relancer les relais**, puis **IA locale** pour vérifier le modèle. Le studio Ableton propose au premier départ de mix de connecter les agents sans leur confier la direction. Il respecte ensuite ton choix, y compris la désactivation. Le site public, le studio IA et le studio Ableton ont des autorisations distinctes. Pour ajouter une API privée, démarre le [lanceur configuré](relais-portable.md) en premier.

### De la niche au clip

- Génère une phrase dans **Composition** et choisis son éditeur A ou B, ou utilise la démo. L’atelier lit le texte visible, y compris les modifications en attente. Donne un nom à la liaison, choisis la première mesure, la durée (jusqu’à 16 mesures) et une voix ou toutes. **Créer les pistes** ajoute une piste MIDI par voix et une première scène de clips en boucle. Les pistes précédentes sont conservées. Une voix précédée de `_` crée une piste muette.
- Clique sur **Équiper les pistes vides** pour essayer les préréglages proposés. Pour choisir toi-même, sélectionne une voix puis cherche dans les instruments, les effets MIDI ou audio, les batteries, les sons, Max for Live, les plug-ins ou la bibliothèque utilisateur. Les résultats dépendent du navigateur que Live expose. Si un résultat manque ou si la piste a déjà un instrument, charge-le directement dans Live puis clique sur **Actualiser**. Un avertissement signale les notes sans pad dans les Drum Racks. **Pad → code** propose la note du pad choisi pour les frappes générées.
- **▶ Clips** lance les clips de la version en suivant le transport de Live. **■ Clips** ne commande que ces clips. Le tempo de Live est conservé. Le bouton **Régler Live à … BPM** applique le tempo du code à l’ensemble du Set à l’arrêt.
- Pour conserver le projet, enregistre le Set dans Live et garde le dossier local `~/.tripudium/partitions`. Il contient le code et les références MIDI de chaque version. Les deux sont utiles pour retrouver les liaisons sur un autre poste. Garde les noms Tripu des pistes et des clips. Leur ordre et leur emplacement en Session peuvent changer. Les doublons et les boucles redimensionnées bloquent la lecture de la liaison.

### De Live au code, puis retour dans une nouvelle scène

1. Édite les notes dans le piano roll de Live. **Comparer avec Live** indique les mesures modifiées, voix par voix. Le point de comparaison est le clip réellement écrit. Live peut réunir des unissons ou raccourcir des notes qui se chevauchent.
2. Pour garder A intact, clique sur **Copie sur B…**. Ce raccourci sélectionne B et prévisualise le retour depuis le code lié. L’autre option, **Fusionner avec l’éditeur**, conserve les changements sur les mesures indépendantes et refuse une réécriture concurrente. **Remplacer le brouillon B** dépose le texte. Évalue-le dans Composition pour le jouer. Le transfert ne lance pas le son.
3. **Code → nouvelle version** duplique les clips dans une scène libre des mêmes pistes. Seules les mesures touchées sont réécrites. Les enveloppes natives sont conservées avec le clip. Les instruments et le mix de piste sont partagés entre versions. Si les notes ont changé après la comparaison, relis-les. **Priorité au code** permet de retenir le code pour la copie en cas de conflit connu. Pour ajouter des voix, crée une autre liaison.
4. Pour revenir sur une mesure générative, supprime sa ligne `// @live`. Le texte de la voix originale reste en place. Exemple pour modifier la troisième mesure d’un cycle de huit qui commence à la mesure 1.

```text
// @live bass 1 8 3 24:43:300:85 960:46:240:94
// @live bass 1 8 4 -
// @pad conga 40
```

Chaque note est décrite par son départ en ticks dans la mesure (960 par noire), son numéro MIDI, sa durée et sa vélocité. Quatre champs facultatifs conservent le mute, la probabilité en millièmes, la variation de vélocité et la vélocité de relâchement. Le tiret impose une mesure silencieuse. Les retouches se répètent à partir de la mesure de départ. Le moteur web conserve son propre timbre et ses enveloppes. Une probabilité ne garantit pas les mêmes tirages aléatoires dans les deux logiciels.

### Instruments, macros et modulateurs

Sélectionne un appareil, une chaîne de rack, ou **Mix · piste**. Les curseurs agissent dans Live. Les paramètres verrouillés, automatisés ou en cours d’enregistrement sont protégés. Clique sur le **nom** d’un paramètre pour le relier à une commande du langage, par exemple Frequency à `cut`. **Live → code** lit la valeur fixe ou l’enveloppe du clip et propose une ligne `// @courbe` dans le brouillon. **Code → enveloppe** échantillonne le paramètre de la voix et écrit une enveloppe sur une nouvelle version du clip. Si un appareil est déplacé, actualise la sélection.

Les courbes sont prises tous les quarts de temps, soit seize valeurs par mesure. Les valeurs normalisées sont converties dans l’intervalle de la commande choisie, avec une échelle logarithmique pour `cut` et `hpf`. C’est une traduction du mouvement. Les unités et la réponse sonore varient selon l’appareil. Les affectations internes des LFO, les interfaces de plug-ins, les routages complexes et les effets non exposés restent éditables dans Live. Le canal de retour porte sur les clips MIDI Session liés et les paramètres exposés. Il ne reconstruit pas un fichier ALS, une piste Arrangement, un signal audio, le MPE ou la forme exacte d’une courbe native dans le navigateur.

Références techniques utiles pour approfondir le [modèle des clips MIDI](https://docs.cycling74.com/apiref/lom/clip/), les [paramètres d’appareils](https://docs.cycling74.com/apiref/lom/deviceparameter/) et les [enveloppes de clip de Live](https://www.ableton.com/en/live-manual/12/clip-envelopes/).

Pour vérifier le parcours hors ligne, lance `node tests/atelier-live.cjs`. Les essais utilisent Chrome isolé et un adaptateur simulé, sans écrire dans ton Set.

## Jouer en direct

Tripudium écrit les notes et dirige le mix. Live joue les instruments, garde son tempo et lance les clips à la grille. Le studio local fonctionne même sans modèle. Le site public propose un lien vers le poste audio, sans accès direct aux commandes de Live.

### Premier départ

1. Ouvre un set Session dédié en 4/4 avec au moins deux scènes, sans clip Arrangement et sans boucle Arrangement. Arrête le transport et les clips, coupe l’enregistrement et désarme les pistes. Pour la démo, règle Live à 142 BPM.
2. Vérifie que le device [Producer Pal](https://producer-pal.org/) et son script sont actifs, avec l’API locale sur le port 3350. Active la surface LivePilot sur le port 9878. Un autre client LivePilot peut reprendre sa connexion. Le poste d’essai utilisait Live Suite 12.4.16 et Producer Pal 2.6.1.
3. Installe Node.js 22 ou ultérieur. Sous Windows, lance `Tripudium-Ableton.cmd`. Sur les autres systèmes, lance `node outils/direct-live.cjs` dans le dépôt puis ouvre [le Studio local](http://127.0.0.1:17857/?ableton=1). Garde le terminal ouvert.
4. Ouvre **Set dirigé · 5 groupes** puis clique sur **Connecter Live**. Garde **Fil de cuivre** pour un premier essai ou choisis une partition déjà évaluée sur A ou B. Les brouillons restent dans l’éditeur.
5. Utilise les menus par groupe pour choisir un instrument ou un plug-in. Avec un modèle Ollama local, **Proposer les timbres** remplit les menus à partir du registre, de la densité et de la durée des notes. Les choix restent modifiables. Une sélection de racks et de préréglages natifs est vérifiée sur le poste. Les instruments VST, VST3 ou AU dépendent du catalogue de Live. Un plug-in doit déjà être installé, autorisé et reconnu par Live.
6. Clique sur **Préparer les pistes**, puis **Jouer dans Live**. Garde l’onglet ouvert. La lecture commence au premier temps. **Arrêter Live** coupe les clips du groupe. Lorsque le pont a toujours la main et qu’aucun autre clip ne joue, il arrête le transport et retrouve la position initiale. Si le pont se déconnecte, vérifie directement les clips TRP et le transport dans Live.

### Diriger le morceau

- La partition active alimente cinq groupes au maximum, selon ses voix. Le kick et la basse gardent le centre. Les percussions, le motif et les accords peuvent bouger dans l’espace. Le choix des sons, le traitement et les sorties audio appartiennent à Live. Les samples, couches et effets Web Audio ne traversent pas le pont.
- Chaque piste de travail `TRP.<groupe>.<rôle>` possède deux clips de quatre mesures. Le pont remplit le clip libre. LivePilot lance uniquement les emplacements des pistes identifiées. Le DJ peut passer de la partition A à B pendant la lecture. Ces deux partitions sont indépendantes des deux emplacements par piste. Une phrase déjà mise en attente dans Live ira à son terme. L’ajout d’un rôle absent nécessite une nouvelle préparation.
- **Guider** transmet une intention à Ollama. Le modèle reçoit des compteurs de notes, le tempo, les niveaux des pistes et du master, les niveaux gauche et droit et le dernier geste. Les niveaux du mixeur sont des indications, sans mesure de LUFS, du spectre ou de la justesse. Le modèle ne reçoit ni le son brut ni le texte des partitions. Les réponses tardives ou invalides cèdent la place aux règles locales. En cas de retard du pont, le clip courant continue sa boucle.
- **Imposer** réserve une piste et un geste pour la prochaine phrase libre. La correction d’un niveau excessif reste prioritaire. **Mute** agit sur la piste Live. Le DJ peut laisser les faders et le panoramique à la main en décochant l’automation avant le départ.
- Les propositions font varier les notes de réponse, les silences et les enveloppes du mix. Elles ne chargent pas de plug-in en pleine lecture. Le suivi de l’agent et les gestes effectivement joués sont disponibles dans `TripudiumLive.ableton()` et dans le champ `ableton` de l’inspection de platine.

### Conserver ce qui te plaît

Les deux clips de travail par piste sont réécrits au fil du jeu. Pour conserver une prise, arrête puis copie les clips à garder sur une autre piste. Le pont vérifie les identifiants et noms des pistes, les instruments et les emplacements. Une retouche des notes dans les clips de travail eux-mêmes peut être remplacée. Coche **Créer un nouveau groupe** pour repartir sur des pistes vierges. Un changement d’instrument crée également de nouvelles pistes. Tripudium ne sauvegarde pas le set.

Le serveur écoute sur `127.0.0.1:17857` et n’accepte les commandes que depuis le studio de cette origine. Les identifiants du groupe sont conservés dans `~/.tripudium/ableton.json`. Ollama est facultatif, sur `127.0.0.1:11434`. Le pont n’utilise aucune clé et ne lance aucun abonnement. L’API du device dans Live reste distincte du serveur Tripudium.

### Vérifications

- `node tests/direct-live.cjs` simule les deux interfaces, les instruments externes, le modèle lent, les contrôles du DJ, un changement de set et les requêtes d’une autre origine.
- Essai en session réelle avec le 909 Core Kit, le 808 Core Kit, Operator et Wavetable. Quatre relais successifs observés après les temps 16, 32, 48 et 64 à 142 BPM. La commutation A vers B a changé le motif de 36 à 16 notes. L’enveloppe de panoramique des percussions imposée par le DJ a été relue dans Live. Aucun instrument VST n’était indexé sur le poste de test.

## Exporter une partition une seule fois

`outils/vers-live.cjs` place une partition Tripudium dans le set ouvert d’Ableton Live, avec une piste MIDI et un clip par voix. Il passe par l’API locale de [Producer Pal](https://producer-pal.org/), un device Max for Live. Le studio, le concert et les platines ne sont pas concernés.

## Préparer le poste

- Ableton Live 12.3 ou plus récent avec Max for Live.
- Le device Producer Pal dans le set ouvert. Son API écoute sur `http://127.0.0.1:3350`.
- Node.js 22, Chrome et `playwright-core`, comme pour [vérifier une proposition](agent-local.md). La partition est compilée par `outils/tripu.cjs check`.

## Envoyer un titre

Depuis la racine du dépôt, exécuter une commande à la fois.

```sh
node outils/vers-live.cjs docs/fil-de-cuivre.txt --bars 4 --plan
node outils/vers-live.cjs docs/fil-de-cuivre.txt --bars 4 --name "Fil de cuivre"
```

La première commande montre les clips sans contacter Live. La seconde règle le tempo du set et ajoute une piste par voix.

| Option | Effet |
| --- | --- |
| `--bars N` | De 1 à 16 mesures, 4 par défaut. C’est aussi la longueur des clips |
| `--name NOM` | Nom des clips. Par défaut, le nom du fichier. Les virgules deviennent des espaces |
| `--keep-tempo` | Garde le tempo du set au lieu de prendre celui de la partition |
| `--plan` | Calcule les clips sans écrire dans Live |
| `--url` | Autre adresse locale de Producer Pal |

`-` à la place du fichier lit la partition sur l’entrée standard.

## Ce que reçoit Live

- **Une piste MIDI par voix qui joue.** Elle est ajoutée après les pistes existantes et porte le nom de la voix. Son clip occupe la première scène et tourne en boucle.
- **Les hauteurs gardent leur numéro MIDI.** Live nomme le 60 « C3 », alors que les documents de Tripudium l’appellent do4. Une note s’affiche donc une octave plus bas dans Live.
- **La batterie suit l’export MIDI du studio.** Les notes General MIDI tombent sur les pads d’un kit de Drum Rack : kick C1, rim C#1, snare D1, clap D#1, hat F#1, tom A1, open A#1, cow G#2. La conga joue E3, ou D3 à partir de la frappe 3, au-delà des seize premiers pads.
- **La vélocité vaut 113 × √gain de l’attaque**, comme l’export MIDI pour une attaque simple. Une note dure 90 % de sa valeur écrite, sans dépasser la barre de mesure. Le swing et le toucher restent dans les positions.
- **Deux attaques de même hauteur au même instant n’en font qu’une**, avec la durée la plus longue et la vélocité la plus forte.

## Limites

- **Seules les notes passent.** Les pistes arrivent sans instrument : charger un instrument ou un kit sur chaque piste pour entendre les clips. Le filtre, les effets, les modulations, le mixage et les échantillons restent dans Tripudium.
- **La fenêtre va de 1 à 16 mesures.** Une partition qui évolue au-delà n’est pas suivie.
- **Les voix sans hauteur ni note de batterie sont écartées**, comme `riser`. Elles figurent dans `skipped` avec les voix muettes et silencieuses.
- **Chaque envoi ajoute des pistes et ne remplace rien.** Travailler sur une copie du set.
- **L’API de Producer Pal n’a pas de mot de passe.** Tout programme du poste peut écrire dans le set tant que le device est chargé.

## Ce que renvoie l’outil

Chaque exécution écrit un objet JSON sur la sortie standard et retourne un code non nul à l’échec. `tracks` donne pour chaque voix la piste créée, l’identifiant du clip, le nombre de notes prévues et celui que Live a confirmé. Un écart produit un avertissement `count`. En cas d’erreur, lire `error.reason` : par exemple `usage`, `input`, `compile` pour une partition refusée, ou `live`. Une erreur `live` survient avant toute écriture quand Producer Pal ne répond pas.

## Vérifier

`node tests/vers-live.cjs` simule Producer Pal : aucun Live n’est nécessaire.

Essai réel du 19 décembre 2026, avec Live 12.4.16 et Producer Pal 2.6.1 : les 4 mesures de **Fil de cuivre** ont donné 96 notes réparties sur cinq pistes. Relues dans Live, elles ont les hauteurs, vélocités et durées prévues, et leurs positions concordent à 0,0005 temps près. L’écoute n’a pas été évaluée.
