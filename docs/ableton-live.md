# Tripudium et Ableton Live

## Jouer en direct

Tripudium écrit les notes et dirige le mix. Live joue les instruments, garde son tempo et lance les clips à la grille. Le studio local fonctionne même sans modèle. Le site public propose un lien vers le poste audio, sans accès direct aux commandes de Live.

### Premier départ

1. Ouvre un set Session dédié en 4/4 avec au moins deux scènes, sans clip Arrangement et sans boucle Arrangement. Arrête le transport et les clips, coupe l’enregistrement et désarme les pistes. Pour la démo, règle Live à 142 BPM.
2. Vérifie que le device [Producer Pal](https://producer-pal.org/) et son script sont actifs, avec l’API locale sur le port 3350. Active la surface LivePilot sur le port 9878. Un autre client LivePilot peut reprendre sa connexion. Le poste d’essai utilisait Live Suite 12.4.16 et Producer Pal 2.6.1.
3. Installe Node.js 22 ou ultérieur. Sous Windows, lance `Tripudium-Ableton.cmd`. Sur les autres systèmes, lance `node outils/direct-live.cjs` dans le dépôt puis ouvre [le Studio local](http://127.0.0.1:17857/?ableton=1). Garde le terminal ouvert.
4. Clique sur **Connecter Live**. Garde **Fil de cuivre** pour un premier essai ou choisis une partition déjà évaluée sur A ou B. Les brouillons restent dans l’éditeur.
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
