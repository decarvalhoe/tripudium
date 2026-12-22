# Vérifier Tripudium

Pour cibler les interactions entre le moteur, la banque, le DJ, le modèle et les écrans, lance `node tests/six-axes.cjs`. Les fichiers de musique, les réponses et la panne du pont sont simulés. Voir le [protocole des six contrôles](six-axes.md).

[Présentation du projet](../README.md) · [Manuel](manuel.md)

Tripudium n’a pas d’étape de compilation. Les tests ouvrent `index.html` dans un vrai Chrome, sans fenêtre et son coupé, et contrôlent les notes, le rendu audio, l’image et les gestes du DJ. Aucun n’appelle un service payant et aucun ne lit ta bibliothèque musicale.

## Préparer le poste

Il faut Node.js 22 ou plus récent, Google Chrome et `playwright-core`.

```sh
git clone https://github.com/decarvalhoe/tripudium.git
cd tripudium
npm install --no-save playwright-core
node tests/composition.cjs
```

Chaque fichier de `tests/` se lance seul et finit par une ligne `OK`. La plupart acceptent une adresse en argument pour viser une page déjà servie. Pour en passer plusieurs à la suite :

```sh
node outils/suite.cjs set balance   # quelques tests
node outils/suite.cjs --rapide      # la suite des pull requests
node outils/suite.cjs               # tous, plus de dix minutes
```

Le script joue les tests un par un, continue après un échec et finit par un tableau : résultat, durée et premier message d’erreur. Il sort en erreur si un test a échoué. Le journal de chaque test est gardé dans le dossier indiqué en dernière ligne. `--delai 120` change le délai accordé à chaque test, dix minutes par défaut. `--journaux dossier` déplace les journaux et `--liste` affiche les tests retenus sans les jouer.

Trois tests ont besoin d’un argument, que le script fournit : `direction.cjs` et `regie.cjs` attendent la page, `extraits.cjs` attend la page et un dossier de sortie. `claude.cjs` occupe le port 17848 : ferme d’abord le pont Claude s’il tourne.

Le relais de break est couvert par `set.cjs` et `balance.cjs`, y compris lorsque les corrections de préécoute s’opposent. Sur les anciennes versions, `tutoriel.cjs` a parfois appliqué le gain avant le premier temps du set. Si ce test échoue, vérifier l’ordre des événements au démarrage.

## Intégration continue

GitHub joue les tests avec le même script, sur Node.js 22 et le Chrome stable de sa machine. Le workflow est [`.github/workflows/tests.yml`](../.github/workflows/tests.yml).

| Quand | Ce qui est joué |
| --- | --- |
| Chaque pull request | La suite rapide : `set`, `balance`, `master`, `sub`, `recolte`, `code`, `atelier` et `melodie` |
| Chaque poussée vers `main`, chaque nuit, à la demande | Tous les tests, en six lots parallèles |
| Pull request qui porte l’étiquette `suite-complete` | Tous les tests, à la place de la suite rapide |

Le tableau de chaque lot s’affiche sur la page de l’exécution. Les journaux restent trente jours dans les artefacts `journaux-…`. Un seul test rouge rend l’exécution rouge : aucun échec n’est toléré d’avance.

La suite rapide vise moins de cinq minutes. `composition` et `generation` n’en font pas partie : ils prennent six et trois minutes sur GitHub. Les lots sont équilibrés d’après les durées relevées, notées en tête de `outils/suite.cjs` pour les tests de plus d’une minute.

Un lot se rejoue en local avec `node outils/suite.cjs --lot 2/6`. La suite complète se demande par `gh workflow run tests.yml`, avec `--ref ma-branche` pour une autre branche que `main`.

L’exécution de nuit repère ce qui casse sans que le dépôt change : ni Chrome ni `playwright-core` ne sont figés. GitHub la suspend après soixante jours sans activité dans le dépôt.

## Langage et composition

| Test | Ce qu’il vérifie |
| --- | --- |
| `composition.cjs` | Notation, transformations, accords, sections en lecture, panneau Techniques. Chaque exemple de la documentation doit compiler et faire sonner toutes ses voix |
| `code.cjs` | La mise en forme ne change aucune note. Traitements du code à l’image, curseurs, complétion, réglages sauvegardés |
| `generation.cjs` | Diversité des graines, durées, styles, six gammes, mix manuel, restauration et exports. Relit les événements MIDI et un rendu WAV hors ligne |
| `duo.cjs` | Deux éditeurs indépendants, lignes protégées, retrait d’urgence, annulation, mémoire des refus |
| `session.cjs` | Une session illisible n’est jamais perdue |

## Niches et instruments

| Test | Ce qu’il vérifie |
| --- | --- |
| `atelier.cjs` | Les 45 niches en un navigateur : phrases, graines stables, intentions, passages. `--audio` ajoute une section rendue par niche |
| `continu.cjs` | Set continu sur toutes les niches : fenêtre glissante, code et notes, passages A/B, commandes MIDI et réponses de modèle simulées |
| `rominimal.cjs` | București : langage, salles, matières, intentions, partitions, équilibre, mémoire du set |
| `voix-peak.cjs` | Riff, break et retour du kick dans 96 titres en mode continu. Vérifie aussi les glissés acid et la priorité du `bend` manuel |
| `peaktime.cjs` | Peak time, instruments, forme, grave, hauteur réelle des notes, alternance des voix, breaks et mix |
| `identites.cjs` | Distribution de 360 titres, retour du thème, reprise manuelle et séparation des préécoutes live et écrites |
| `direction-integree.cjs` | 53 repères reliés à leur fiche, exemples du catalogue, accents, résolutions, consignes et saisie du DJ |
| `melodie.cjs` | Contours, phrases, tenues, propositions du modèle et conservation des motifs valides |
| `recolte.cjs` | Écho croisé, pièce, souffle, accord annoncé, sillon et repliement. Chaque idée de l’agent sur chaque partition qui l’accepte, dans les 53 styles, images comparées à la partition pendant la lecture, études 12 à 18, commandes citées par les 180 fiches |
| `algorave.cjs` | `press`, `brak`, `scram`, `fill`, `dense`, `veil` et `flood` sur les notes et sur le signal. Reprise au deuxième temps, marches de filtre, silences propres à chaque voix et vides de fin de phrase dans 270 titres. Creux sans kick, glissando, hauteur en mouvement, verrous par pas, table de degrés, passage d’un motif à l’autre, quatre couleurs comparées en niveau et en mono. En lecture : état des lignes, absence, usure et fin bégayée. Chaque exemple de [Techniques algorave](algorave.md) est compilé |
| `gestes.cjs` | Les cinq gestes 07 à 11 : signal, saisie, études et choix du directeur à București |
| `bucuresti.cjs` | 512 graines de București : registres, réponses, relais et une seule basse à la fois |
| `voyage.cjs` | Séquences de titres, héritage du motif et refus du DJ |
| `nuit.cjs` | Rendu long, export par blocs, prise de code et lecteur local |
| `harmonie.cjs` | Accords, résolutions et place des voix dans le set continu |
| `ressources.cjs` | Le catalogue de 180 fiches et sa page de recherche |
| `techno-live.cjs` | [Peak Time et Hypnotic](peak-hypnotic.md), 640 phrases, superpositions, résolutions et reprise du code |
| `timbres.cjs` | Les 99 instruments rendus un par un, répétitions entre titres voisins, changement en lecture, repli sur la synthèse |
| `ensemble.cjs` | Les huit pistes de chaque étude rendues séparément, avant effets et master. Une crête suffit à repérer une piste muette |
| `studies.cjs` | Une étude de ville : démo, isolation de la session, sept largeurs d’écran, parcours long. `node tests/studies.cjs ldnSoul - london.wav london.json` écrit aussi le rendu et le plan |
| `previews.cjs` | Les plans enregistrés correspondent aux liens d’écoute publics |
| `sub.cjs` | Croydon : attaques des deux tranches de basse dans douze tonalités, hauteur et séparation. La voix de gorge laisse la fondamentale au grave, et une note longue garde la technique écrite sur sa basse |
| `logdrum.cjs` | Gauteng : entrée du log drum, shakers, durées de frappe, hauteur après le glissé |
| `dembow.cjs` | San Juan : accents, changements de caisse claire, registre de basse, passage de l’image |
| `reel.cjs` | Vienne : clavier dans les deux sens, batterie en double temps, hauteur du kick |
| `motor.cjs` | Detroit : hauteur et fin des impacts graves à 70, 136 et 190 BPM, swing maximal compris |
| `boogie.cjs` | New York : neuvièmes, anticipations, dialogue clavinet et cuivres, relâchement des cordes |
| `slices.cjs` | Bristol : découpe de batterie à 106, 166 et 190 BPM, notes fantômes |
| `accent.cjs` | Accent 303 mesuré sur le rendu : ouverture, fermeture, montée des accents voisins. Cinquillo, kick 2-step et swing house |
| `psychedelie.cjs` | [Huit reels psytrance](psychedelie.md) : arc en octaves, torsion sans note changée, places de la basse, 303 qui respire, mesure en ternaire, peaux, raccord et miroir de la Fractale, pont plus ancien |
| `objets.cjs` | Image Objets : une forme par note, place limitée à 32, rendu identique |
| `flashs.cjs` | Flashs de toutes les images et des traitements du texte à 212 BPM, avec et sans la limite. Mesure inspirée du critère WCAG 2.3.1, sans le rouge saturé. Elle ne remplace pas un essai en salle |
| `echo.cjs` | Berlin : deux lignes de délai à trois tempos, séparation des platines, décroissance |

## Set, mix et direction

| Test | Ce qu’il vérifie |
| --- | --- |
| `set.cjs` | Parcours, fondus, boucles, révisions du plan, retour au manuel par MIDI simulé |
| `booth.cjs` | Fondu de 32 mesures, reprise avec une FLX4 simulée, brouillons de A et B |
| `transport.cjs` | Vrai transport, première transition au tempo d’origine, chaque attaque programmée sur les deux platines. Accepte un identifiant de niche |
| `balance.cjs` | Corrections par titre et par piste, niveaux des relais, continuité du grave |
| `master.cjs` | Trois profils, crêtes entre les échantillons, délai, stéréo, bascule en lecture, secours |
| `audio.cjs` | Arrangements, commandes MIDI simulées, compatibilité des sessions, séparation du master et du casque |
| `direction.cjs` | Direction artistique. `--plein` contrôle les 132 configurations et écrit un rapport |
| `extraits.cjs` | Régénère les rendus WAV de comparaison |
| `banques.cjs` | Deux lecteurs de fichiers avec des signaux synthétiques, fondu, retour au code, réouverture d’un dossier de test |
| `hybride.cjs` | Set mêlant disques et créations, avec des sons synthétiques |
| `djing.cjs` | Gestes de mix automatiques entre disques |
| `prises.cjs` | Capture et relecture du code. `--hour` accélère l’horloge sur un long set |

## Agents et relais

Tous les modèles sont simulés.

| Test | Ce qu’il vérifie |
| --- | --- |
| `pilotage.cjs` | Modes de direction, vetos, continuité du set quand un modèle répond mal |
| `consignes.cjs` | Barre de consigne et ordre des réponses |
| `ollama.cjs` | Relais Ollama face à un serveur simulé |
| `claude.cjs` | Pont Claude : accès, filtrage, clé jamais exposée |
| `abonnements.cjs` | Autorisation d’un onglet, filtrage des données, clôture du relais |
| `abonnements-clients.cjs` | Lancement des clients Codex et Claude Code, processus simulés |

## Interface, partage et diffusion

| Test | Ce qu’il vérifie |
| --- | --- |
| `surfaces.cjs` | Seize tranches, modules déplacés en lecture, import et export des dispositions, sept largeurs d’écran |
| `tutoriel.cjs` | Premier mix avec et sans son, reprise du guide, session protégée. `--online` vise le site publié |
| `sortie.cjs` | Quitter l’entraînement sans couper le son ni perdre les choix du DJ. `--online` |
| `partage.cjs` | Liens, QR code, reprise des sessions. `--online` compare le site publié au fichier du dépôt |
| `publication.cjs` | Comparaisons en ligne, isolation des liens d’écoute, restauration de la conduite |
| `regie.cjs` | Relais WebGL et messages OSC vers un récepteur de test |
| `resolume.cjs` | Opacité de couche, débrayage, noir et perte de liaison |
| `vers-live.cjs` | [Envoi vers Ableton Live](ableton-live.md) : noms des hauteurs, notes de batterie, voix écartées, appels à Producer Pal simulés |

Sous Windows, `Tripudium.cmd --test` vérifie le pont Spout et NDI : paramètres, textures, contrôle d’accès, format des blocs audio et mise au noir, sans ouvrir de source.

## Mesurer et écouter

Les outils de `outils/` rendent la musique hors ligne avec le planificateur, les platines et le master de la page.

| Outil | Usage |
| --- | --- |
| `rendu.cjs` | Rend un set continu en WAV : `node outils/rendu.cjs sortie.wav --niche peakTek --duree 128 --mesures 480` |
| `mesure.cjs` | Loudness BS.1770, crête vraie, dynamique, spectre, stéréo, empreintes rythmique et harmonique. `--titres` compare les titres d’un set |
| `ecoutes.cjs` | Monte des extraits MP3 ramenés au même niveau : avant et après, titres, set entier. Demande ffmpeg |
| `calibre.cjs` | Banc de mix : les sections pleines de nombreux titres à la suite |
| `ecoute.cjs` | Ce que l’agent entend avant de jouer, niche par niche |
| `disques.cjs` | Mesure des disques de référence sur ton poste, sans rien envoyer. Demande ffmpeg |
| `timbres.cjs` | Niveau, centre spectral et durée de chaque instrument |
| `identites.cjs` | Compare les instruments écrits, le rythme, les intervalles et les notes exposées sur [45 niches](identites.md) |
| `contraste.cjs` | Compare la variété de deux versions de la page |
| `memoire.cjs` | Confronte la mémoire du set aux distances mesurées |
| `controle-mix.cjs` | Niveau, crête et largeur d’une section par graine, dans toutes les niches |
| `ressources.cjs` | Page autonome du catalogue, avec ce que chaque fiche est devenue |
| `gestes.cjs`, `ecoutes-gestes.cjs` | Comparaisons A/B des cinq gestes et lecteur d’écoute |
| `harmonie.cjs` | Sauts et frottements dans le set continu, par niche |
| `profils.cjs` | Les trois profils de master sur dix titres |
| `banc-bucuresti.cjs`, `voyage.cjs` | Variété des titres de București et de leurs séquences |
| `partition.cjs`, `lecteur.cjs` | Prises de code d’un long rendu et lecteur local |
| `grave.cjs`, `attaques.cjs` | Relation entre kick et basse, sauts du signal |
| `scene.cjs` | Notes perdues et régularité du planificateur en lecture |
| `analyse-lecons.py` | Mesure d’un pack MIDI et WAV gardé hors du dépôt |

## Ce que les tests ne disent pas

Ils contrôlent le placement des notes, les niveaux, la continuité du set et les gestes simulés. Ils ne jugent pas la musique. La réception dans Resolume ou OBS, la préécoute au casque et le contrôleur physique demandent une répétition sur le matériel utilisé.
