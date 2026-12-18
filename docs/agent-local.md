# Vérifier une proposition avant de la jouer

Le DJ ou son agent écrit une partition en langage Tripudium. La commande locale lance un profil Chrome jetable et hors connexion, avec le compilateur et le moteur de la copie du studio qui se trouve dans le même dossier de projet. Elle laisse le concert, les clés, les contrôleurs et les banques personnelles à l’écart. Il faut disposer de Node.js, de Chrome et du module Node `playwright-core`, comme pour les tests du studio.

## Un premier essai

Depuis la racine du dépôt, exécuter une commande à la fois.

```sh
node outils/tripu.cjs schema
node outils/tripu.cjs check docs/fil-de-cuivre.txt --bars 4 --events
node outils/tripu.cjs preview docs/fil-de-cuivre.txt --bars 4 --wav essai.wav
```

Ouvrir le WAV à volume modéré. Les quatre mesures de **Fil de cuivre** font entendre la même basse face à une ligne acid qui ouvre et referme son filtre. Pour une variante, garder le kick et la basse, puis remplacer seulement le dernier `<3 5>` par `<3 -2>` sur la ligne acid. Enregistrer la proposition sous un autre nom et produire un second WAV. Comparer la fin des mesures 2 et 4. Le DJ décide si la réponse plus grave mérite une place dans le set.

## Ce que reçoit un agent

Chaque exécution écrit un seul objet JSON sur la sortie standard. `ok` indique le succès. Le processus retourne un code non nul à l’échec. `-` à la place du fichier lit le texte UTF-8 depuis l’entrée standard. Le format attendu est le texte des éditeurs, à distinguer du fichier de prise `.tripu`.

| Commande | Utilité et limites |
| --- | --- |
| `schema` | Liste les directives globales, les noms numériques de la grammaire, les bornes connues, les gammes, les voix, les timbres et doublures, les espaces et les niches du moteur local. Les bornes incluent aussi des paramètres spéciaux. La présence d’un nom ne garantit pas son effet sur chaque instrument. |
| `check` | Compile la partition, donne tempo, tonique, gamme, graine et révision. Pour chaque voix, indique nom, ligne, timbre, couche, état muet, paramètres, attaques par mesure et plage des hauteurs écrites. Un avertissement `no_attacks` désigne une voix active qui ne joue pas dans la fenêtre. Un silence peut être intentionnel. |
| `--events` | Ajoute les attaques de chaque voix avec mesure, temps, position en secondes, durée nominale en mesures, hauteur MIDI théorique et gain de l’attaque. La ligne et la colonne désignent la source quand elle est connue. Les quatre repères commencent à 1. Une transformation peut envoyer plusieurs événements vers le même caractère. |
| `preview` | Exécute aussi l’export du studio, master inclus, à 48 kHz stéréo, PCM 16 bits. Le chemin `--wav` doit être libre. Le rapport donne taille en trames, crête et RMS avant conversion, fin des effets, limite éventuelle et empreinte SHA-256 du fichier écrit. |

**En cas d’erreur**, lire `error.reason` et `error.message`. Pour une erreur musicale, `error.line` indique la première ligne physique du bloc concerné si le compilateur la fournit. La directive `bpm 500` en deuxième ligne doit être refusée à la ligne 2. Le texte ne passe jamais par un interpréteur JavaScript. Ni la partition entière, ni le chemin de lecture ne sont requis dans le résultat de compilation.

**Pour comparer**, garder `revision` et les paramètres du rendu. La révision est celle du texte ramené à des fins de ligne LF. La graine de rendu vaut 1 à défaut de graine non nulle. Les positions musicales excluent les 12 ms de départ du rendu. Les attaques comptées sont celles du séquenceur avec un gain positif. Écouter le WAV pour juger les enveloppes, les effets, les doublures, les couches, la hauteur perçue et la qualité musicale. L’empreinte identifie un fichier individuel. Des écarts d’arrondi du moteur audio sont possibles entre deux lancements.

## Périmètre de cette première étape

- De 1 à 16 mesures, 4 par défaut. Au-delà de 4 096 attaques, réduire le nombre de mesures pour la préécoute. Garder l’option `--events` pour une anomalie précise économise le volume de données.
- Le studio recherche les fins de sons sur les deux canaux jusqu’à douze secondes après la grille. Il conserve 150 ms après le dernier dépassement du seuil de deux unités PCM. Un fondu de 40 ms protège la sortie si cette marge atteint la limite.
- Un nom de voix, tel que `acid2`, sert à identifier la voix dans cette révision. Le numéro de ligne reste une coordonnée d’éditeur. La liaison à l’identité du titre, à la platine, aux contrôles tenus par le DJ et aux permissions temps réel reste à réaliser.
- Ce contrôle fonctionne sans abonnement et sans fournisseur de modèle. Il ne donne aucune permission d’écriture sur la session de scène.
- Les tests `tests/cli.cjs`, `tests/fin-wav.cjs` et `tests/generation.cjs` couvrent l’interface de commande, les deux canaux, l’annulation, les résonances, les intervalles silencieux, les coïncidences de notes MIDI et le rendu de l’arrangeur.
