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
- Un nom de voix, tel que `acid2`, sert à identifier la voix dans cette révision. Le numéro de ligne reste une coordonnée d’éditeur. Pour le concert, la page ajoute l’identité du titre, la platine, les gestes tenus par le DJ et les autorisations décrites ci-dessous.
- Ce contrôle fonctionne sans abonnement et sans fournisseur de modèle. Il ne donne aucune permission d’écriture sur la session de scène.
- Les tests `tests/cli.cjs`, `tests/fin-wav.cjs` et `tests/generation.cjs` couvrent l’interface de commande, les deux canaux, l’annulation, les résonances, les intervalles silencieux, les coïncidences de notes MIDI et le rendu de l’arrangeur.

## Jeu à deux dans la session du studio

Ouvrir **Agent → Jeu à deux · modulation par platine**. Chaque platine commence en **Observer**. Ce choix concerne les gestes de modulation. La direction de la composition conserve son réglage habituel. **Proposer** laisse le DJ confirmer avec **Jouer** ou refuser avec **Écarter**. **Diriger** programme le réglage directement. **Idée locale** teste la séquence sur la platine en lecture sans appeler de modèle. Pour tester avec une IA, choisir ce mode avant la demande du prochain plan et utiliser les relais mis à jour. Un ancien relais peut continuer à fournir un plan sans modulation.

Le [jeu sur plusieurs potentiomètres](dialogue-niches.md) permet au modèle de préparer des courbes simultanées avec `duet.knobs`. Le client appairé peut envoyer `knobs.read` et `knobs.play` et le DJ peut activer **Jeu continu** sur chaque platine.

### Compatibilité avec les relais à geste unique

Le premier geste possible accompagne la première phrase disponible du même titre. Le studio envoie au plus huit choix de coupure, déclin, réverbération ou délai, plus les noms de paramètres déjà tenus et un comptage récent des attaques par voix sur cette platine. Le comptage du modèle porte sur les quatre dernières mesures, avec au plus 64 attaques et huit voix. Il exclut les voix uniquement en préécoute. Le modèle renvoie un indice, zéro pour s’abstenir. La position initiale et la cible guident un écart relatif à la partition de la nouvelle phrase. Le mouvement rejoint progressivement le code sur quatre mesures. L’agent ne reçoit ni brouillon, ni fichier sonore via cette modulation.

Le moteur vérifie de nouveau la cible au départ. Il refuse les commandes tardives ou remplacées, un autre titre, une ligne gardée ou en cours d’édition, un réglage repris ou un droit révoqué. Toucher le potentiomètre concerné suffit à le reprendre. Les autres réglages continuent. Les autorisations sont réinitialisées à l’arrêt. Les gestes appliqués sont rejouables avec la prise v2.

Les outils locaux peuvent consulter deux opérations en lecture seule dans la page chargée.

```js
const a = TripudiumLive.inspect('A', 2)
const phrase = TripudiumLive.check('bpm 124\nkick "x*4"', 2)
```

La CLI et la page utilisent `scoreWindow`. Les positions des attaques sont relatives au début de la fenêtre écrite, avec la mesure locale du titre et la mesure du concert dans l’enveloppe. `inspect` distingue la valeur écrite, la valeur effective projetée au pupitre et la main active. Il décrit la proposition en attente et garde les 32 dernières décisions de chaque platine en mémoire. La liste `recent` conserve localement les 64 dernières attaques du titre passées par le même filtre que la projection publique. Les valeurs par attaque renseignent la modulation au déclenchement. Ces événements ne sont pas des mesures acoustiques. La progression de ce titre et ses modifications futures peuvent changer la fenêtre. Le [guide d’écriture musicale](ecriture-musicale.md) décrit le remplacement complet, les lots de lignes, la préécoute et le client local de l’[issue nº 24](https://github.com/decarvalhoe/tripudium/issues/24).
