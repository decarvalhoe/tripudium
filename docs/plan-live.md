# Tripudium · Jouer et composer à deux

[Liste de suivi nº 36](https://github.com/decarvalhoe/tripudium/issues/36) · [Correspondance entre les décisions, les 60 pistes de l’audit et les 12 pistes de recherche](suivi-live.md)

**Plan de projet et critères de réception · 18 décembre 2026 · version de travail 2**

**Décision produit.** Le code live est le cœur de Tripudium. Une seule session doit permettre de confier un set entier au directeur artistique, d’improviser à ses côtés et de jouer seul. Le DJ peut passer de l’un à l’autre sans réinitialiser la musique. L’écran, le contrôleur MIDI, le code et l’agent manipulent la même œuvre.

**Premier résultat attendu.** « J’ouvre deux réglages sur A et un sur B. J’en tiens un pendant que l’agent réécrit la phrase et passe sur B. Je termine mon geste, j’écoute, puis je lui rends uniquement ce réglage. » Le premier chantier part de ce geste, avant l’ajout de banques ou de niveaux d’interface.

**Lecture rapide.** Le chapitre 2 consigne les constats avant modification. Le chapitre 8 indique ce qui est jouable dans cette livraison locale. Les autres chapitres fixent la cible, les étapes et les seuils de réception proposés. Le chapitre 5 sépare la première commande hors connexion du futur pilotage de la session.

## 1 · Ce que le musicien doit pouvoir faire

| Usage confirmé | Ce que fait le DJ | Ce que fait le moteur ou l’agent | Preuve qui compte |
| --- | --- | --- | --- |
| Direction autonome | Choisir une niche, une intention, une durée ou le mode infini. Écouter et intervenir à volonté. | Écrire les titres complets, les écouter, les enchaîner et adapter la suite. Continuer localement en cas de panne. | Un set de 45 minutes qu’Eric choisirait de jouer, avec plusieurs titres qu’il garderait séparément. |
| Musicien augmenté | Épingler plusieurs commandes, improviser, garder un motif, refuser une ligne et diriger la tension. | Reconnaître ce que le DJ tient, faire évoluer le reste, proposer une réponse audible, expliquer son choix sur demande. | Un passage coécrit dont le DJ reconnaît son idée et la contribution de l’agent. |
| Instrument de live coding | Écrire les deux platines, moduler les instruments, les effets, les couches et les images, avec ou sans contrôleur. | Exécuter le langage, préserver les brouillons, montrer la portée et le moment des modifications. Le modèle est facultatif. | Le même geste est réalisable à l’écran, au clavier et en MIDI. Le set reste jouable hors connexion. |

### Une répétition qui tranche les décisions

1. **Départ.** Lancer un set continu. Sur A, ouvrir la coupure du filtre du motif et le délai de sa voix. Sur B, ouvrir le niveau de la basse. Épingler les trois ensemble sans quitter les éditeurs.
2. **Dialogue.** Faire descendre le filtre à la main et demander « garde ce motif, réponds-lui plus bas et laisse la basse respirer ». Le motif est explicitement conservé. L’agent peut modifier la réponse et une percussion, jamais la coupure tenue.
3. **Relais.** Passer sur B. Le suivi visuel peut montrer le nouveau code sans déloger les contrôles de A. Le DJ retire le motif en conservant la queue du délai. L’agent allège l’image sans exposer les consignes au public.
4. **Retour.** Rendre le filtre en quatre mesures, reprendre au milieu du fondu, puis couper la connexion au modèle. La musique et le contrôle local continuent. Rappeler le passage depuis la prise de code, sans solliciter le fournisseur.

Le jeu à la souris ou au clavier est le scénario de référence. Répéter ensuite avec la DDJ-FLX4 et avec un contrôleur MIDI générique sans profil d’usine. Ne jamais imposer huit faders physiques pour accéder à la fonction.

## 2 · Ce que nous savons déjà

Les repères suivants concernent `index.html` à la révision indiquée. Les essais Chrome se sont faits dans un profil isolé, sur un set `roDub`, avec sortie muette. Les messages MIDI sont simulés. Il n’y a eu ni essai matériel sur la FLX4, ni validation artistique pendant cette étude.

| Observation reproductible | Repère | Conséquence pour la conception |
| --- | --- | --- |
| Sur `dd9d9e5`, le gain du kick de A était ouvert, suivi désactivé. Un défilement de A, un défilement de B et une bascule vers B ont chacun fermé le panneau. | `duo.sync` 18879, `openKnob` 19715, événements 20000–20021, `jump` 48847 | Détacher la durée de vie des commandes de celle du texte, du défilement et du choix de platine. |
| Le panneau est unique. Il repère une valeur par un décalage dans le texte. Une réécriture peut invalider ce repère. La protection de tranche existe par champ, mais modifier une valeur dans le texte peut épingler la ligne entière. | `duo.knob` 18514, `duo.strip` 18524, `turnKnob` 19793 | Préserver l’identité d’un paramètre à travers les réécritures. Distinguer garder une ligne et tenir un réglage. |
| Sur `73fd532`, un message de graves `176,15,0` et un mouvement du crossfader `182,31,105` ont suspendu la direction avant que la valeur change. Un mute de piste a laissé la direction active. | `pick` 25411, `flxMessage` 25431, `takeControl` 37095 | Attendre le rattrapage physique avant tout transfert de contrôle. Réserver la reprise globale à un geste délibéré. |
| Sur cette même révision, Échap dans l’éditeur sans panneau ouvert a arrêté la lecture. | `hotkey` 22537 | Fermer d’abord le contexte local. Garantir un arrêt d’urgence indépendant et accessible. |
| Le relevé sur `dd9d9e5` trouve 71 noms dans `NUM`, 76 entrées dans `LIM`, 316 actions MIDI inscrites, 15 noms de visuels et 45 niches. Ces ensembles comptent des objets différents. | `NUM` 12842, `readRows` 19459, `midiAction` 25139 et `midiMessage` 25187 | Mesurer la couverture par capacité, par rôle et par type de commande. Le nombre d’actions seul ne prouve rien. |
| Le directeur externe peut déjà suggérer des gestes et des thèmes. Le contrat des abonnements propose sept gestes et trois intentions. Le moteur interne auditionne aussi des candidats. | `src/abonnements.cjs` 22–64, `auditionTitle`, `choose` et `conduct` | Conserver le moteur et les relais existants. Donner au modèle un accès validé au langage entier et au résultat de ses actions. |

### Arbitrages par rapport à l’audit

- La qualité musicale se juge dès la première livraison. Peak Time est un **cas de régression à résoudre**. Sa valeur de référence dépend de l’écoute d’Eric.
- Les quatre familles existantes aident à trier. Une ligne acide peut jouer le grave ou le motif. Les groupes de scène doivent donc être éditables et le rôle musical doit rester distinct du timbre.
- Mesurer les notes tardives, les trous et la marge de planification dans Chrome pendant le recouvrement A/B et la préécoute. Le temps d’un rendu hors ligne ne donne pas le taux de charge en salle. Aucun vol systématique de la note la plus ancienne sans preuve d’écoute.
- Comparer les masters à niveau perçu égal. Un chiffre de sonie ne suffit pas à accepter un morceau. Tester une meilleure articulation et un arrangement plus clair avant un changement massif de banque.
- Conserver une version de scène figée et une sauvegarde de référence. Les migrations accompagnent la première modification persistée. Licence, monétisation, changement de plateforme et refonte générale restent des décisions séparées.


## 3 · Le poste de jeu

### Un contrôle reste là où on le pose

Deux éditeurs A/B restent visibles ou repliables indépendamment. La tête de lecture et les lignes réécrites sont signalées sans voler le focus. **Suivre** agit par éditeur et déplace seulement la vue du code. Un défilement volontaire suspend le suivi de cet éditeur jusqu’à **Recentrer**. Ni minuterie, ni changement de phrase ne réactive le suivi pendant un geste.

- **Ouvrir.** Cliquer un nombre, naviguer au clavier vers son nom ou ouvrir un instrument depuis sa tranche. Le réglage apparaît dans une zone stable à côté du code, accessible même si l’écran est trop étroit pour afficher les deux éditeurs. Le petit menu actuel peut rester un raccourci.
- **Épingler.** Ajouter plusieurs réglages dans une surface librement ordonnable. Épingler une commande à l’écran ne verrouille pas sa valeur. Afficher la platine, le titre, la voix, la couche, le nom et l’unité, la valeur jouée, la prochaine cible et la main active. Prévoir réduction, agrandissement, déplacement, touches fines et saisie numérique.
- **Jouer.** Maintenir un contrôle pendant que d’autres bougent. Deux pointeurs, une touche et un CC simultanés ne se dérobent pas mutuellement le focus. La navigation A/B, la mise à jour d’un menu d’instruments et le retour de l’agent ne recréent pas l’élément utilisé.
- **Comprendre.** Montrer directement la plage, l’unité, la valeur par défaut, la courbe, les possibilités de modulation et la date d’effet. Localiser une erreur à la bonne ligne, afficher la dernière valeur valide et proposer une correction. Le son garde la dernière partition valide. Les paramètres absents ou inactifs expliquent pourquoi.
- **Entendre.** Solo au casque, comparaison avant/après à niveau compensé, refus de la dernière proposition, mute adouci et retour. Un veto retire une proposition. Un mute temporaire ne devient jamais à lui seul une préférence négative.
- **Retrouver.** Un clic sur une commande remonte à sa ligne à la demande. Une commande d’un titre terminé passe en veille en conservant son nom. La relier au titre suivant exige un choix explicite, sauf si le DJ avait créé une commande de rôle réutilisable.

### Ce que signifie « tous les paramètres »

Le catalogue est produit depuis la grammaire, les moteurs de synthèse, les instruments enregistrés, les effets, les surfaces et la sortie vidéo. Chaque entrée déclare ses conditions d’activation et les destinations qui la prennent réellement en charge. Chaque omission reçoit une raison visible. La présence d’un potentiomètre inopérant constitue une anomalie.

| Classe | Exemples | Exécution attendue |
| --- | --- | --- |
| Continu | Gain, filtre, résonance, largeur, envois, vitesse VJ | Lissage local, courbe, commande absolue ou relative, possibilité d’enregistrer le geste. |
| À la prochaine attaque | Accordage d’une frappe, enveloppe calculée à la création, nuance d’un échantillon | Montrer « prochaine note ». Ne pas faire croire qu’une source déjà lancée change si son graphe ne le permet pas. |
| Structurel | Pattern, harmonie, instrument, doublure, durée, routage, algorithme visuel | Valider et préparer une variante, préécouter, commuter sur un repère musical puis laisser finir la queue si nécessaire. |
| Commun ou sensible | Tempo commun, niveau de sortie, routage physique, arrêt général, image noire | Montrer portée et droits. Pas de modulation aveugle. Une commande réservée au DJ reste disponible localement. |
| Lecture seule | Niveau mesuré, retard, voix réellement actives, image produite, rejet de compilation | Retour horodaté et explication. Aucune écriture fictive. |

Sur chaque commande modulable, proposer valeur fixe, balayage, enveloppe ou oscillation synchronisée, profondeur, phase, bornes et forme. Le DJ peut combiner plusieurs réglages dans une macro, par exemple ouvrir le filtre de A, réduire sa réverbération et éclaircir les visuels. Une macro respecte les protections de chaque destination et affiche celles qu’elle n’a pas atteintes. Prévoir **Momentané**, **Maintenir**, **Écrire dans le code** et **Enregistrer dans la prise**. Un geste de scène ne réécrit jamais un brouillon en cours sans accord.

### Qui tient quoi

| Événement | Décision proposée | Ce que voit le DJ |
| --- | --- | --- |
| L’agent prépare une action | Dater sa cible et sa durée, vérifier les droits une première fois. | Cible fantôme et prochain repère, préécoute si activée. |
| Un fader physique est loin de la valeur jouée | Indiquer le sens de rattrapage. Ne rien acquérir avant la jonction. | Flèche, valeur matérielle et valeur actuelle. |
| Le DJ touche une destination valide | Capturer uniquement cette adresse, annuler sa future automation incompatible et partir de la valeur effective courante. | Badge DJ et valeur tenue. Les autres commandes continuent. |
| Le modèle réécrit la voix | Fusionner les champs libres. Si le motif ou le timbre demandé supprime la destination tenue, garder la version jouable et présenter le conflit. | Comparaison ciblée, choix de conserver, relier ou rendre. |
| Le DJ relâche le contrôle | Par défaut, conserver jusqu’à restitution ou fin du titre. Le mode momentané peut rendre au lâcher. | Bouton **Rendre** avec durée proposée de quatre mesures, ajustable. |
| Le DJ rend ou retouche pendant le retour | Rejoindre la trajectoire actuelle de l’agent sans saut. Une retouche interrompt le retour à la valeur réellement atteinte. | Progression, auteur suivant, annulation possible. |
| Une proposition vieille, refusée ou tardive arrive | Vérifier à nouveau au moment d’appliquer. Ne pas rejouer une commande périmée. | Motif précis et dernière valeur valide. |
| Reprise globale | Le raccourci hors saisie et BEAT SYNC suspendent le directeur et invalident sa file. Une reprise volontaire ne réactive pas un service payant à l’insu du DJ. | Mode manuel, lecture conservée, accès direct à l’arrêt d’urgence. |

**Apprentissage artistique.** Distinguer garder pour cette phrase, réutiliser dans ce titre, inspirer cette niche et oublier. Un choix explicitement aimé peut servir de point de départ à une réponse. Une modulation expressive reste un événement de jeu. Un refus peut être annoté plus tard avec le contexte musical, sa cause et sa portée. Les notes privées restent locales. L’artiste peut corriger ou effacer la mémoire.

### MIDI universel et surfaces

1. Depuis tout contrôle compatible, sélectionner **Apprendre**, toucher le matériel, vérifier le signal reçu et confirmer. Pendant l’apprentissage, la commande capturée ne doit produire aucun effet sonore ou visuel.
2. Identifier appareil, profil, port logique, canal, message, mode et plage. Couvrir d’abord les notes, boutons CC, potentiomètres absolus, encodeurs relatifs et pédales. Ajouter ensuite les commandes haute résolution et les retours lumineux quand le matériel le permet.
3. Prévisualiser les conflits entre profil natif et apprentissage. Proposer remplacer, conserver ou partager intentionnellement via une macro. Distinguer deux appareils envoyant le même CC et deux exemplaires identiques. En cas d’ambiguïté, demander à les identifier par un geste.
4. **FLX4.** Garder les deux tranches de platine. Offrir une couche de commandes assignées par le DJ, avec sélection explicite par pad et affichage permanent de sa destination. Rattrapage lors d’un changement de page, de cible ou de reconnexion. Pas de déclenchement double entre profil natif et profil appris.
5. Exporter et rappeler séparément profil matériel et surface de jeu. Rebrancher sans transférer une commande au mauvais instrument. Tout reste pilotable sans MIDI. Le mot « universel » oblige à publier le détail des messages et appareils testés, sans promettre le support d’un protocole propriétaire inconnu.

### Couches, timbres et espace de jeu

Chaque source audible doit avoir une destination identifiable, y compris `top`, `aura`, `cues` musicaux, les doublures `layer`, les fichiers et les retours d’effets. Distinguer les gestes musicaux nommés `cues` de la préécoute casque. Tracer la sortie de chaque source vers la couche, le groupe éventuel, la platine et le master. Contrôler solo, mute, envois, sidechain et queue d’effet sans doubler le signal.

Proposer quatre groupes initiaux modifiables par niche. Autoriser les fondus sur 1, 4, 8 ou 16 mesures, l’échange des graves, le maintien d’un fragment de A pendant B et les scènes rappelables. Séparer les micros ou les composantes d’un kick uniquement lorsque cela donne un geste musical utile. L’agent annonce ses mouvements dans la même vue que les commandes manuelles.

Pour les instruments, partir d’un même motif entendu avec plusieurs articulations. Comparer timbre, jeu, registre et orchestration séparément. Si le matériau est le facteur limitant, ouvrir un chantier de banques avec nuances, alternance de prises, relâchements, boucles, chargement anticipé, contrôle du cache, provenance et solution de repli. Pour la synthèse, exposer les paramètres audibles de chaque corps sonore et leurs plages musicales. Garder un petit assortiment cohérent par titre.


## 4 · Priorité scène et surface graphique

**Décision prise après la première revue.** Le musicien doit pouvoir consacrer presque toute la hauteur au code. La modulation fait partie de la composition. Elle est dépliable, jouable directement au contrôleur une fois les affectations faites et facultative à l’écran.

| Situation | Geste demandé | Résultat observable |
| --- | --- | --- |
| Solo | Entrer en scène, isoler A ou B, replier les outils | Une seule zone de code. Aucun changement de platine automatique. Le rappel des commandes reste accessible. |
| Relais | Afficher A et B, puis revenir au solo | Le code, les brouillons, le transport et les contrôles tenus restent identiques. |
| Première voix | Masquer les réglages généraux puis les rappeler | La vue commence sur la première voix de chaque partition. Tempo, gamme et commentaires restent modifiables. Le VJ reste cadré sur la musique. |
| Ligne 16 | Cliquer le numéro de la basse ou son nom | Le pupitre montre la bonne voix même quand les lignes se replient. Le numéro sert à sélectionner, jamais à identifier durablement la basse. |
| Acid | Afficher un instrument `acid` | Potentiomètres de coupure, résonance, déclin, accent, saturation, puis paramètres de la voix. Les angles, le nom et la valeur suivent le jeu. |
| Choix sonore | Appeler le son depuis la ligne | Liste filtrable, changement de timbre quantifié en set continu, brouillon explicite en manuel. L’animation de l’autopilote peut rester masquée. |
| Multi-contrôle | Étoiler des réglages de plusieurs voix | Les mêmes commandes sont réunies dans Favoris et restent indépendantes du suivi. La fermeture du pupitre conserve le son. |
| Sans souris | Appuyer sur un pad pour viser la basse, tourner un potentiomètre, viser la ligne acide | Le CC fixe conserve sa destination. Le CC suivi contrôle le même paramètre sur la nouvelle voix après rattrapage. Si le paramètre manque, aucun remplacement arbitraire. |
| Régie visuelle | Réduire l’interface du DJ pendant une projection | La sortie publique conserve son propre cadrage, son mode et ses mouvements. Les menus de l’opérateur n’y apparaissent pas. |

**Cible d’ergonomie proposée.** À 1 360 × 800, réserver au moins 95 % de la hauteur au code, outils réduits et modulation fermée, et au moins 99 % en mode dépouillé. Avec la surface ouverte, garder au moins 70 % de hauteur pour le code. Refaire la vérification sur le poste de scène réel, à son facteur de zoom. Sur un écran étroit, mesurer le débordement des commandes et préserver la sélection à une main.

## 5 · Ouvrir le langage complet aux agents

### Déjà utilisable hors connexion

La commande locale `node outils/tripu.cjs` expose trois opérations du lot 5. `schema` décrit les capacités de composition. `check` localise une erreur, recense les voix et détaille au besoin les attaques. `preview` rend la proposition en WAV sur le chemin audio de l’arrangeur. Un agent peut donc corriger sa réponse avant de la soumettre au DJ. La session expose maintenant la lecture et les droits de modulation décrits dans [le guide](agent-local.md). Le [client appairé et l’API d’écriture](ecriture-musicale.md) ajoutent la lecture, la vérification et la modification du programme de chaque platine pendant un concert. Les opérations de composition sont décrites dans ce guide. Le tableau qui suit conserve la cible des autres domaines.

```sh
node outils/tripu.cjs check docs/fil-de-cuivre.txt --bars 4 --events
node outils/tripu.cjs preview docs/fil-de-cuivre.txt --bars 4 --wav essai.wav
```

### Une seule autorité musicale

Le moteur de la session applique les commandes. Le code, la vue rotative, MIDI, l’API et le CLI traduisent leurs gestes dans les mêmes opérations typées. L’agent peut proposer une composition entière en langage Tripudium, inspecter chaque élément et préparer une réécriture locale. Il dispose d’un retour pour comparer la proposition, l’exécution et l’effet audible.

La **boucle rapide** tourne dans le moteur local. Elle lit les commandes physiques, lisse les paramètres, maintient l’horloge et exécute les courbes préparées. La **boucle artistique** travaille en avance sur les événements, notes, mesures et phrases à venir. Le modèle peut transmettre une trajectoire complète sans émettre un ordre réseau par échantillon. Une réponse absente laisse la trajectoire sûre se terminer. Aucune promesse de temps de réponse du fournisseur n’entre dans l’horloge audio.

### Identité et version

Chaque cible associe session, instance de titre, platine, voix, couche et paramètre. Chaque voix reçoit un identifiant conservé pendant la réécriture et indépendant de sa ligne. Deux occurrences de `acid`, deux platines et deux titres ne partagent pas la même adresse. Un lien réutilisable par rôle se résout à nouveau avec contrôle de compatibilité. Un champ supprimé devient indisponible et conserve son historique. L’agent reçoit les droits, le propriétaire, les bornes et la date d’application possible avant de proposer un geste.

Chaque opération porte un identifiant unique, la révision lue, l’auteur authentifié par le moteur et une échéance sur l’horloge du projet. Un doublon retrouve le premier résultat. Une nouvelle révision indépendante peut fusionner si aucun des champs visés n’a changé. Un conflit réel retourne la différence et la version jouée. Un lot de changements interdépendants est accepté ou écarté ensemble.

### Contrat proposé pour la version 1

Le catalogue vivant fait foi. Toute nouvelle capacité musicale ou visuelle reçoit une entrée, son schéma d’entrée et de sortie, ses permissions, son comportement en cas de panne et un test de parité. Les exemples ci-dessous sont des spécifications de travail.

| Domaine | Opérations envisagées | Résultat attendu |
| --- | --- | --- |
| Découverte | `capabilities.list`, `language.schema`, `device.list` | Noms, types, unités, courbes, limites, paramètres conditionnels, droits et disponibilité. |
| Lecture | `session.snapshot`, `project.graph`, `state.diff`, `event.subscribe` | État révisé, vue A/B, partition, graphe de routage et changements depuis la dernière lecture. |
| Composition | `score.read`, `score.compile`, `score.diff`, `score.patch`, `score.replace` | Texte et structure de tout programme valide, numéros d’erreur, brouillon distinct, aucune exécution de code système. |
| Instruments et banques | `instrument.list`, `instrument.assign`, `layer.add`, `layer.remove`, `sample.select` | Capacités, articulations, références au catalogue autorisé, préchargement et repli. |
| Jeu | `param.describe`, `param.set`, `param.curve`, `param.release`, `mix.route`, `scene.recall` | Contrôle indépendant de chaque champ, macro, rampe, routage, date musicale et confirmation. |
| Direction | `set.plan`, `set.revise`, `transition.preview`, `transition.schedule` | Contexte de niche, fonction du titre, motif, compatibilité, relais et alternative préparée. |
| Écoute | `render.preview`, `cue.route`, `meters.read`, `analysis.compare` | Préécoute isolée, niveaux, crêtes, densité, grave, spectre, recouvrement et écarts avant/après. |
| Collaboration | `proposal.prepare`, `proposal.accept`, `proposal.reject`, `history.undo`, `memory.explain` | Proposition audible, modifications, motif du refus, mémoire révocable et restauration ciblée. |
| Vidéo | `visual.scene`, `visual.param`, `visual.cue`, `visual.preview`, `visual.metrics` | État vidéo structuré, aperçu optionnel de la sortie, apparitions musicales actives, synchronisation et qualité de diffusion. |
| Prises | `take.start`, `take.stop`, `take.replay`, `project.export` | Journal compact rejouable, version du moteur, graines, ressources, gestes et événements A/V. |

**CLI proposé.** Un client local traduit les commandes en opérations du même catalogue, avec sortie JSON et lecture de flux. Le navigateur se connecte à un relais local explicitement appairé. Le mode hors connexion conserve le catalogue et le contrôle local. Les accès modèle par abonnement, API ou serveur local restent des adaptateurs indépendants.

```sh
tripu inspect --deck A --json
tripu describe --voice v17 --param cut
tripu score compile --deck B --file reponse.tripu --dry-run
tripu preview --deck B --bars 8 --to cue
tripu watch --events transport,meter,ownership,proposal --jsonl
```

**Exemple de requête et de retour.** La mesure et le temps sont numérotés à partir de 1. Une durée est exprimée en mesures. Les droits de l’émetteur sont déterminés côté session.

```json
{
  "op": "param.curve", "id": "geste-87", "revision": 336,
  "target": {"session":"concert","title":"titre-9","deck":"A","voice":"v17","layer":"main","param":"cut"},
  "start": {"bar":65,"beat":1}, "durationBars":4, "units":"Hz",
  "curve":{"shape":"exponential","from":"current","to":2400},
  "expires":{"bar":65,"beat":1}
}
```

```json
{"id":"geste-87","status":"rejected","reason":"held_by_dj","revision":337,"effective":860,"units":"Hz"}
```

Si la commande est acceptée, les événements distinguent préparation, programmation, début, fin et éventuelle interruption. L’agent reçoit l’état **réellement joué** à la suite d’une interruption, même si la cible prévue était différente. Une commande tardive n’est déplacée à la phrase suivante que si cette politique figurait dans la proposition.

### Droits et coûts

- **Observer**, **proposer**, **diriger** sont accordés par session, domaine et platine. L’artiste peut laisser l’agent composer B en gardant le grave de A et la lumière sous contrôle humain. La reprise locale et l’arrêt d’urgence sont toujours prioritaires.
- L’accès au langage couvre la grammaire musicale, les objets et les fonctions exposées par l’application. Il exclut les commandes arbitraires de la machine, les jetons, les fichiers privés et l’activation silencieuse de services facturés.
- Le modèle reçoit par défaut les descripteurs locaux, les différences et les événements retenus. Écoute audio distante, images du projet et accès aux bibliothèques se règlent distinctement. Une image éventuelle provient du rendu public ou d’une vue synthétique du projet. Aucun accès implicite au bureau.
- Préserver les modes à la demande et continu. Afficher modèle actif, activité, demandes, refus, source et coût connu. Une panne ne déclenche ni bascule payante, ni répétition automatique d’une commande déjà facturée.

## 6 · Donner une direction musicale au set

Le critère décisif est le contrôle d’une idée à l’écoute. Il faut pouvoir identifier ce qui reste d’un titre, ce qui change, et ce que le partenaire a compris du geste du DJ.

### Une fiche d’écoute par niche

Chaque fiche relie des exemples précis à une décision de génération. Archiver les références autorisées, passages minutés, contexte de club, versions des instruments, limites du corpus et hypothèses à vérifier. Conserver un contre-exemple utile. Aucune bibliothèque privée ne part chez le fournisseur par défaut.

| Premier terrain | Décision à éprouver | Motif de refus à enregistrer |
| --- | --- | --- |
| Peak Time | Donner un rôle principal au motif. Essayer la même phrase avec deux articulations, puis retirer la doublure. Tester l’entrée du second titre avec une seule assise grave. | Nouveau son sans fonction, ligne qui contredit la basse, tension sans résolution, motif masqué. La version jugée inaudible reste le témoin négatif. |
| Hypnotic | Installer un cycle reconnaissable. Déplacer un accent, une durée ou une réponse en gardant une référence rythmique. Vérifier ce qui évolue sur 32 mesures. | Huit mesures indiscernables en boucle ou changements simultanés qui font perdre le motif. |
| București, deep et dub | Préserver les silences, l’articulation du grave et la profondeur des réponses. Écouter ce qui reste du délai de A après l’arrivée de B. | Accords uniformes, réverbération qui dérobe une attaque ou transition qui comble tous les vides. |
| Dalston et acid | Une montée du filtre peut tenir lieu de développement. Réserver une réponse à B, comparer accent, déclin et saturation séparément. | Deux lignes acides de même registre qui rivalisent, mouvement de filtre calqué sur chaque phrase. |

Ces décisions sont des essais de direction artistique. Les valider à l’oreille avant de les transformer en contraintes de style. Partager l’analyse des registres, durées, recouvrements et tensions entre les 43 niches. Conserver pour chacune ses limites, instruments, contre-exemples et recettes de transition. Un intervalle inhabituel peut être la raison de garder une phrase.

### Du geste à la réponse

1. **Écouter.** Relever tonalité et confiance, notes tenues sous les changements d’accord, accents, silences, transitoires et énergie par groupe. Comparer au son réellement rendu, y compris effets et sons de la banque. Distinguer ce qui est planifié de ce qui est audible.
2. **Choisir.** Conserver une caractéristique d’identité sur le titre. Préparer trois propositions de huit mesures, dont une qui laisse jouer. Refuser les collisions avérées et les doublons récents. Si les signaux se contredisent, écouter au casque ou conserver la phrase en cours.
3. **Mixer.** Nommer le point de relais. Par exemple, garder la ligne acide du DJ sur A, introduire les percussions de B dans les vides, échanger la basse au premier temps d’une phrase, laisser décroître l’écho et rendre le motif à B. Vérifier le chevauchement réel des notes et les queues d’effets. Prévoir une sortie courte si le DJ refuse B.
4. **Apprendre.** Un réglage tenu et réutilisé fournit un exemple positif à proposer. Un retrait immédiat arrête la ligne en douceur. Le motif du retrait se renseigne maintenant ou après. Relier la mémoire à la niche, au rôle, au registre, au timbre et au contexte harmonique. Afficher les choix influencés, permettre de contredire ou d’oublier. Un rejet ponctuel ne bannit pas un instrument partout.
5. **Projeter.** Les actions visibles suivent les attaques et les gestes audibles. Montrer le fragment joué, sa réponse puis son effacement. Aucune fenêtre d’agent, note de refus, clé ni nom de fichier sur la sortie salle. La régie peut figer la scène ou reprendre la main indépendamment du son.

### Départager deux versions

Pour chaque niche pilote, conserver trois graines de travail et trois inédites. Partir du même tempo, de la même graine et d’un niveau perçu comparable. Masquer et permuter A/B. Écouter d’abord un passage de 32 mesures, puis la sortie et l’entrée complètes. Autoriser « aucune des deux ». Relever le premier instant gênant, le geste qui l’aurait corrigé et la possibilité d’imaginer ce passage en club. Conserver dans le dossier de validation la version du moteur, la partition, les gestes, les références des sons, les mesures et la décision musicale.

**Seuil pilote proposé.** Au moins quatre choix favorables sur six, dont deux sur les graines inédites, et aucun défaut jugé éliminatoire par le DJ. Un échec relance le seul chantier en cause, par exemple réorchestrer le motif avant de toucher au master. Ce petit contrôle guide une décision de production. Il ne démontre pas une préférence générale du public.

## 7 · Ordre de réalisation et définition de fini

La priorité de la première répétition est de pouvoir poser la main sur un son et la garder pendant un changement de phrase. Les rôles indiquent qui produit la preuve. La validation de l’écoute appartient au musicien. Un lot ouvert reste ouvert tant que sa preuve manque.

| Lot et responsable | Dépend de | Critère de réception proposé | Preuve attendue |
| --- | --- | --- | --- |
| 0 · Référence et retour arrière · intégration | Version retenue | Deux partitions, une prise et les profils s’ouvrent avant et après changement. Restauration locale essayée. Mesures de référence avec et sans vidéo. | Révision, export de test, journal de restauration, machine et configuration audio. |
| 1 · Écran de scène · interface | 0 | Solo A ou B, double vue, rappel des menus et des généraux par un seul geste. La première voix peut être un kick, une basse numérotée ou un synthé, avec ou sans en-tête. Les numéros, la projection et le bouton de retrait restent alignés. | Captures 1 360 × 800 et mobile, test de brouillon, mesure de hauteur en lecture. |
| 2 · Potentiomètres · interface et moteur | 1 | Deux commandes A et une B bougent sans perdre leur cible pendant 16 changements de phrase. Un même réglage répond à la souris, au clavier et sur écran tactile. Valeur tenue audible et restitution isolée, y compris pendant une transition. | Scénario enregistré et comparaison du signal rendu avant, pendant et après. |
| 3 · Contrôleur sans écran · MIDI | 2 | Sur FLX4 puis sur un autre appareil, retrouver la basse par pad et jouer sa coupure à l’aveugle. Aucun saut avant rattrapage, aucune double action, aucune attribution silencieuse à la reconnexion. Deux ports avec un même numéro de CC restent indépendants. | Journal de deux ports simulés, puis relevé des messages réels et profils exportés. |
| 4 · État commun et prises · moteur | 2 | Tester conflit entre modèle, code, MIDI et geste tenu, suppression d’une voix, changement d’instance et retour progressif interrompu. Rejouer deux fois un set avec automation sans appeler le modèle et comparer événements, instants et valeurs. | Journal ordonné, comparaison automatique, taille par heure et liste de ressources manquantes. |
| 5 · Composer par agent · intégration | 4 | Toutes les familles de la grammaire sont déclarées. Un client local prépare un titre B entier, écoute, corrige puis joue à la mesure prévue. Tester proposition périmée, commande répétée, refus et révocation en cours de titre. | Catalogue comparé au compilateur, exemple CLI exécutable, état avant/après, aucun effet sur une cible refusée. |
| 6 · Écoute et identité · direction musicale | Commence avec 0, se raccorde à 5 | Comparaison aveugle du chapitre 6 sur les quatre terrains pilotes. Garder le grave lisible et un motif identifiable au-delà de la transition. Disposer de deux chemins de sortie pour chaque paire testée. | Fiches d’écoute, extraits locaux, motif du choix humain et seuil atteint par niche. |
| 7 · Mix étendu et vidéo · son et VJ | 4 et 5 | Groupes et couches séparables au casque, visuel piloté par les notes entendues, régie indépendante. VJ désactivable sans couper l’audio. Valider le parcours écran externe et, avec le pont correspondant, les sorties de diffusion retenues. | Capture salle, écoute casque, rendu de transition, déconnexion et reprise du pont. |
| 8 · Répétition générale · exploitation | 1 à 7 | Une heure avec deux platines, quatre relais, changement de niche, prise, MIDI, projection, perte volontaire de l’agent puis retour. Aucune interruption audible, commande perdue ou disparition de brouillon. Pouvoir finir le set hors ligne. | Journal audio et commandes, incidents datés, prise rejouée, décision du DJ et version de secours. |
| 9 · Extension aux 43 niches · direction musicale | 6 et 8 | Comparer par famille puis vérifier chaque exception dans son style. Toutes les niches compilent et rendent du son. Une ligne de suivi distingue rendu vérifié, écoute validée et réserve artistique. | Matrice des 43 niches, version du moteur, échantillon de graines inédites, corrections et décision par niche. |

### Règles de réception communes

- **Fonctionnement.** Tester le chemin nominal, un cas limite et l’annulation. Refaire un test de mise à jour avec un set existant. Rechercher les effets sur A pendant une modification de B, et inversement.
- **Musique.** Dès le premier lot, écouter un passage fixe, trois interactions et une transition. Toute correction annoncée comme musicale dispose d’un avant/après. Un test de compilation ou un niveau de sortie suffisent uniquement à établir un fonctionnement technique.
- **Temps réel.** Relever délai de la commande à l’affichage, délai jusqu’au premier événement audible prévu, échéances de planification manquées, charge audio, pertes d’images et mémoire. Publier médiane, 95e centile, maximum et environnement. Séparer l’attente musicale volontaire du retard subi. Toute coupure reproductible bloque la version de scène.
- **Projet portable.** Tester profil neuf et profil existant. Le projet partagé exclut identifiants, clés et chemins privés. Lister les dépendances externes et les moyens locaux de continuer si elles manquent.
- **Livraison.** Chaque changement indique son périmètre, son mode d’emploi, ses limites, la version à restaurer et les résultats des tests. Lancer les tests ciblés à chaque modification et la suite longue sur une version candidate stable. Publier après décision explicite.

### Prochaine répétition

1. Garder les doigts sur coupure de l’acide et déclin du kick de A. Étoiler un réglage de B. Retirer une ligne, annuler, changer de phrase et revenir sur A. Vérifier où sont les trois commandes.
2. Fermer le pupitre. Sur la FLX4, appeler la basse puis l’acide avec deux pads et utiliser le même CC en suivi. Couper, rebrancher, rejouer. Consigner le premier geste ambigu, le message brut et l’effet entendu.
3. Enregistrer les réglages tenus puis rendus dans une prise reproductible. La restitution progressive et la préparation d’une variante par l’agent s’appuieront sur ces mêmes événements. Cette étape précède l’ouverture de la commande complète à un client externe.

## 8 · Ce qui est jouable dans la version locale

### Essai en une minute

1. Ouvrir **Composition** puis **Scène**, ou appuyer sur **F2**. Dans un studio vierge, choisir la niche et la durée avant d’entrer en scène. L’exemple **Dalston Lane** ouvre une session temporaire acid avec un titre de 128 mesures. Son lien ajoute `?live=acidTek&set=128.peak.141425&vue=A&mod=acid` à l’adresse de cette version. **Auto** lance la musique. Commencer à faible niveau d’écoute.
2. Dans l’exemple, la ligne **13 · kick** est en haut. Ouvrir **Généraux** puis le replier. Le texte conserve son tempo et sa gamme. La première vraie voix dépend de la partition. Les deux platines calculent chacune leur cadrage. La sortie vidéo de code utilise le cadrage musical même si le DJ a ouvert ses réglages.
3. Cliquer **16** pour la basse, puis choisir **acid**. Faire glisser **Coupure** vers le haut, utiliser **Maj** pour affiner. Étoiler le réglage. Sur B, étoiler un autre réglage, puis ouvrir **Favoris**. Les réglages de plusieurs voix sont réunis sur la même rangée.
4. Activer **Oscillation**, choisir la période en mesures et la profondeur. **Rendre au code** libère le paramètre de l’instrument. **Tranche** propose le niveau, le panoramique, le coupe-bas et les deux envois. Sa remise à zéro se fait par **Réinitialiser**.
5. Faire un clic droit sur un numéro ou utiliser **Maj + clic** pour choisir un son. En autopilote, le changement est préparé pour la prochaine phrase. Un sample manuel prioritaire reste protégé. Revenir à **Menus** pour retrouver la niche, la partition et la mémoire des refus.

| Geste | Effet |
| --- | --- |
| **F2** | Entrer en scène ou retrouver les menus. |
| **A**, **B**, **A + B**, **F4** | Boutons pour isoler une platine. F4 alterne entre la platine active et la double vue. |
| **F3** ou **Knobs** | Déplier ou masquer les potentiomètres. La modulation continue. |
| **F6** ou **⌃** | Replier la barre en scène. Les trois points la rappellent. Pour le code seul, fermer aussi les potentiomètres. |
| **F8** ou **● Prise** | Armer ou arrêter une prise du live. Maj + F8 ouvre la bibliothèque. |
| **F7** ou **Généraux** | Afficher ou replier tout ce qui précède la première voix. En édition, remonter dans l’en-tête au clavier le rouvre. |
| **Voix** puis un nom | Aller explicitement à la voix et ouvrir ses paramètres. Le numéro de ligne reste utilisable sans cette barre. |
| **Flèches**, **Maj**, **Entrée** sur un potentiomètre | Ajuster, affiner, restituer. Le double-clic restitue également. |
| **Échap** dans le code | Fermer l’outil courant ou annuler l’apprentissage. |
| **Maj + Échap** dans Composition | Arrêter immédiatement le son et les effets. |

### Jouer au contrôleur

Dans le studio habituel, ouvrir la basse. Utiliser **Pad MIDI… → Cette voix** puis frapper un pad. Faire de même sur l’acide avec un second pad. Sélectionner **Coupure**, choisir **CC suivi**, cliquer **MIDI** et tourner le potentiomètre physique. Sur un contrôle déjà affecté, vérifier la cible avant de choisir **Remplacer**. Rejoindre la valeur indiquée avant d’agir. Fermer le pupitre, alterner entre les pads et reprendre la même commande après rattrapage.

**CC fixe** garde le paramètre de la voix choisie. Un raccourci peut aussi ouvrir les généraux, changer la vue, sélectionner la voix suivante, parcourir les timbres ou rendre le dernier réglage d’instrument joué quand le pupitre est fermé. L’apprentissage accepte les notes de pads et les CC absolus. Une association garde le port, le canal et le numéro. Les profils appris restent dans le navigateur ordinaire. La démo temporaire isole ces associations. À un changement de titre, une cible absente passe en veille. Rappeler sa voix pour la réarmer.

### Suite sur la branche de travail

Le retour au code rejoint la trajectoire du paramètre actif sur 1, 2, 4 ou 8 mesures, ou immédiatement en mode Direct. Le second appui termine le retour. Une nouvelle intervention garde la main. Enregistrer avec **F8** conserve les modulations du pupitre entendues par le moteur. Les prises v2 sont à rejouer avec cette version. Les anciennes prises v1 restent compatibles.

Le test `tests/gestes-prise.cjs` a comparé les douze attaques de kick des trois premières mesures avec deux relectures sans réseau. Les valeurs du gain et du déclin concordent. Le test couvre aussi deux entrées MIDI simulées portant le même nom, la reconnexion et la reprise manuelle en cours de modulation. Trois potentiomètres de A et B ont gardé leurs cibles et leurs positions pendant seize changements de phrase accélérés. Ces contrôles ne valident ni une identité audio à l’échantillon près ni le comportement tactile d’un appareil physique.

Le menu **Pad MIDI… → Profils MIDI…** ouvre le transfert des affectations de modulation. **Identifier** sélectionne le périphérique par un geste. Le test `tests/profil-modulation.cjs` vérifie le transfert entre deux entrées virtuelles, la validation du fichier, le rattrapage et l’annulation si le port disparaît. Le profil par défaut de la console reste indépendant.

### Rendu de la proposition

La commande et l’export de l’arrangeur mesurent ensemble la fin du WAV sur les deux canaux. Un test avec une nappe longue et un délai a révélé une coupure au-delà de la marge fixe de 2,6 secondes. Le dernier passage au-dessus du seuil arrive vers 6,55 secondes dans cet essai. La sortie garde environ 6,70 secondes, contre 0,15 seconde pour le charleston sec. Une limite de douze secondes avec fondu protège les effets extrêmes.

Une coïncidence de deux notes à l’export MIDI de Tribal Psy, graine 257, mesure 65, entraînait une fin de note prématurée. Une touche attaquée deux fois au même instant produit maintenant une seule attaque et une seule fin. Deux frappes à un tick d’écart restent séparées. Le test de génération a balayé 40 704 mesures et contrôlé les fichiers MIDI des exemples. Le succès technique de ces tests ne qualifie pas la musique à l’oreille.

### Vérification et limites

La première vérification locale a couvert neuf suites Chrome ou Node. Les scripts figurent dans `tests/` avec l’extension `.cjs`. Un chargement de `surfaces` a dépassé ses 5,2 secondes pendant des essais simultanés. L’exécution isolée est passée sans modifier ce délai. Le défaut intermittent de collage complet a été reproduit, corrigé et testé dans `modulation` et `duo`.

| Essais réussis | Portée |
| --- | --- |
| `modulation`, `duo`, `code` | Première voix, simulation MIDI, geste sonore, repli et édition, automatisation sur deux platines. |
| `tutoriel`, `surfaces` | Première connexion, disposition, manipulation et restauration des surfaces. |
| `transport`, `continu` | Lecture, enchaînement, modification des voix durant un set et régression du mode continu. |
| `resolume`, `demarrage` | Commandes OSC locales et scénarios simulés de liaison. La projection sur une installation réelle reste à valider. |

- À 1 360 × 800, l’espace de code mesuré atteint 760 px avec la barre de scène, 792 px après repli et 565 px sur la double vue en lecture avec les potentiomètres ouverts. Les commandes ont aussi été contrôlées à 390 px de large dans Chrome.
- Le scénario `tests/modulation.cjs` contrôle la sélection sur la première voix et la basse, le retour aux généraux, les coordonnées VJ, les deux platines, l’oscillation, les favoris, les affectations MIDI simulées, les changements de timbre et l’arrêt. Le rendu audio hors ligne du motif acid réagit au filtre et revient à 750 Hz sans modification de la partition.
- La modulation d’instrument est temporaire. Elle agit à l’attaque ou à la mesure indiquée. Les paramètres de tranche empruntent le mixeur existant. Les gestes du pupitre se rejouent dans les prises v2. L’agent externe ne lit pas encore leur historique. Le petit réglage historique en cliquant sur une valeur numérique reste un outil ponctuel. Pour garder plusieurs réglages, utiliser le pupitre.
- La version locale ne démontre ni une heure de régie en conditions réelles ni une validation de la FLX4 physique. Les trois opérations hors connexion du chapitre 5 ne donnent pas encore accès aux platines du concert. La qualification artistique de chaque niche reste ouverte. Garder la version précédente accessible jusqu’à la répétition générale.
