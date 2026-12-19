# Envoyer une partition vers Ableton Live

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
