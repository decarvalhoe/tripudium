# Jouer les fichiers d’une bibliothèque dans Tripudium

[Ouvrir Goa et les bibliothèques](https://decarvalhoe.github.io/tripudium/?live=goaTrance&instruments=1)

Tripudium lit les fichiers choisis sur le poste et joue les notes dans Web Audio. Live peut rester fermé. Aucun relais, serveur local ou plug-in n’est nécessaire pour ce lecteur. Le [pilotage de Live](ableton-live.md) reste disponible séparément.

## Première ouverture

1. Clique sur **Ouvrir un dossier** et sélectionne **Core Library** en entier. Sur Windows avec Live 12 Suite, essaie `C:\ProgramData\Ableton\Live 12 Suite\Resources\Core Library`. Tu peux aussi choisir le dossier d’un Pack déjà décompressé. Garde les presets et leur sous-dossier Samples ensemble.
2. Le navigateur demande de partager les fichiers sélectionnés avec la page. Tripudium lit leurs références sur place. Le catalogue distingue les fichiers audio, les presets avec sons, les pads et les références sans source. Les aperçus du navigateur de Live sont écartés.
3. Choisis **Préparer les sons Goa**. Tripudium recherche jusqu’à 42 sons par nom dans les banques ouvertes. Le nombre varie selon l’édition et le contenu installé. Les instruments internes restent disponibles pour les rôles absents.
4. Ferme avec **Terminé**, puis lance **Autopilote**. Un aperçu intact reprend les sons sélectionnés. Pendant un mix, la sélection s’applique aux prochaines partitions générées. Les brouillons et les choix explicites de la platine sont prioritaires.

Pour rouvrir la fenêtre, passe par **Sons → Bibliothèques** ou **Composition → Bibliothèques**. Filtre par nom ou famille. **▶** permet de contrôler une source à l’arrêt. **Charger** la rend disponible sur les deux platines. **Retirer** l’efface du navigateur en conservant le fichier d’origine.

## Trois modes

| Choix automatique | Comportement |
| --- | --- |
| Manuel | Les sons chargés sont accessibles dans les sélecteurs de ligne. Le générateur garde ses timbres internes. |
| Goa | Le générateur associe les sons chargés aux rôles de la niche Goa. |
| Toutes les niches | Les nouveaux titres des autres niches peuvent également piocher dans les familles chargées. |

Le choix manuel d’une ligne s’écrit dans la partition sous la forme `sound @al-…`. Le code conserve un identifiant local. Il ne contient ni le chemin original ni l’audio. Pour retrouver un timbre sur une autre machine, ouvre le même dossier, avec le même nom et la même arborescence, puis charge le même instrument. Un identifiant absent laisse jouer le timbre de base de la voix.

## Six écritures Goa

Le [guide de la caisse et du charleston](goa-percussions.md) détaille les six jeux, les réglages de frappe et les références de production.

| Couleur | Rythme et thème | Exemple dans la Core Library |
| --- | --- | --- |
| Appel des vents | Appels tenus et mesures libres pour l’acide | Indian Flute |
| Cordes sèches | Pincements courts et décalage des accents | Kanun C3 |
| Orbite analogique | Cellules rapides sur une note pivot | Arp Poly Lead |
| Corde grave | Contretemps espacés, tenues et réponses | Sitar C3 |
| Contrechant | Première attaque décalée et respiration | Clay Flute C4 |
| Arpège en miroir | Arpège et réponse rétrograde | Harp Concert C4 |

La pulsation commune reste à 140 BPM dans le set de référence. La graine choisit les timbres, les attaques du charleston, le placement de la basse, le rythme des réponses, les silences du thème et les entrées dans le break. L’autopilote pénalise les ensembles des trois titres précédents. Un geste sur une ligne peut faire varier la phrase en gardant l’ensemble du titre. La ligne acide écoute les attaques du thème avec `avoid lead`.

## Placement du thème et réponses de la 303

Le pilote garde les attaques, les notes tenues et les silences du titre lorsqu’il développe le thème. Il change les hauteurs en fonction de la progression d’accords. Les six profils gardent ainsi leur débit propre. Les fins de phrase peuvent alimenter un écho croisé. Le miroir stéréo porte sur la percussion.

Le contrôle des propositions automatiques vérifie la durée des notes du solo et de l’acide sur huit mesures. Il repère aussi une réponse qui commence juste après le troisième temps et se poursuit entièrement une double croche derrière les croches. Une entrée syncopée suivie d’un appui reste possible. Tu peux écrire librement ta ligne dans le code. Une demande du modèle qui introduit un conflit de placement passe par la validation du DJ.

Quand le dialogue entre platines est actif, la nouvelle ligne acide peut répondre une mesure avant le transfert du grave. L’agent relit les deux partitions après les coupures du mix. Un titre enregistré conserve ses notes. La correction du générateur s’entend sur les nouvelles phrases.

Le test `node tests/goa-temps.cjs --long` utilise des partitions synthétiques. Il contrôle les six profils, trois intentions, la relecture et les passages entre platines. Le contrôle porte sur les événements musicaux. Le temps de montée propre à un échantillon reste à juger à l’écoute.

## Ce que lit le navigateur

- Le lecteur accepte les fichiers AIFF et AIFC PCM pris en charge, ainsi que WAV et les formats audio que le navigateur sait décoder. Pour les fichiers isolés, la convention de la Core Library associe C3 au do central, note MIDI 60. Une note fondamentale explicite dans un preset prime.
- Les fichiers ADV et ADG sont lus comme des données. Tripudium retrouve les sources de Simpler et Sampler, les zones de notes et vélocités, l’accordage, les bornes et les boucles avant simples. Plusieurs lecteurs dans un rack peuvent donner plusieurs entrées. Il s’agit d’une interprétation avec les enveloppes et effets de Tripudium. Les chaînes d’effets, routages, modulations, synthétiseurs propriétaires et appareils Max for Live ne sont pas recréés.
- Les sons activés sont conservés dans IndexedDB sur ce navigateur et pour cette adresse. Le catalogue complet se reconstruit en rouvrant le dossier. Les fichiers de l’installation ne sont jamais modifiés. Une ouverture locale, GitHub Pages, un autre profil ou la navigation privée utilisent des stockages distincts.
- La réserve pour les sons décodés est de 160 Mio. Une source peut peser jusqu’à 48 Mio et durer quatre minutes en mono ou stéréo. Un instrument à plusieurs zones peut occuper une part importante de la réserve. Retire les sons inutilisés pour faire de la place. Le lecteur est prévu pour des notes et des frappes, avec une durée de voix plafonnée à douze secondes. Pour un titre entier, utilise les banques de pistes.

Le test `node tests/goa-bibliotheques.cjs` génère des sources synthétiques temporaires, vérifie deux couches de vélocité et contrôle la persistance, le jeu hors réseau et les six profils. Aucun son d’une bibliothèque commerciale n’est inclus dans le dépôt.
