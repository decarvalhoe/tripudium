# Mixer des disques et des créations avec Tripudium

[Ouvrir Mix auto](https://decarvalhoe.github.io/tripudium/?hybride=1) · [Retour au manuel](manuel.md)

## Une première écoute utile

Choisis un style bien représenté, **Même style**, **Suivre le style**, deux disques par création et **15 min**. **Préparer le set** montre les titres, les moments retenus dans les fichiers et le motif de chaque transition. Le vert désigne les créations et le bleu les disques. La largeur d'un segment représente sa durée nette, sa hauteur représente l'énergie visée. **Lancer en auto** remplace les programmes des deux platines.

L'essai d'une minute est un contrôle du routage. Il impose une création, un disque et une création, avec deux relais de huit mesures. Utilise un set plus long pour évaluer l'ordre des disques et la diversité des gestes.

## Comment l'agent décide

Les entretiens ci-dessous décrivent des pratiques d'artistes. Les seuils et les courbes sont des choix de conception propres à Tripudium. Le système propose un déroulé, le DJ conserve la décision musicale.

### 1. Constituer un bac cohérent

[Raresh raconte à Soundwall](https://www.soundwall.it/raresh-qualcosa-di-ma-non-troppo/) comment il a réuni ses sélections pendant des mois en cherchant de la couleur sur un groove soutenu. Le [guide de classement de Pioneer DJ](https://blog.pioneerdj.com/djtips/how-to-manage-your-music-like-a-pro/) présente plusieurs façons de retrouver rapidement le bon morceau.

Dans **Gérer les titres**, contrôle d'abord les artistes et genres. Un classement du DJ prime sur les tags. Les mentions **texte** ou **≈** signalent des indices plus fragiles. Une étiquette générique comme « techno » peut être affinée avec la densité, l'impulsion du grave et la brillance. Le classement reste approximatif. Deux disques à 132 BPM peuvent appartenir à des familles rythmiques très différentes.

- **Même style** est le réglage initial. **Styles voisins** élargit la recherche selon des relations fixées dans le moteur. Les voisins d'une famille ne sont pas forcément compatibles entre eux.
- Utilise les favoris pour orienter la sélection, **Exclure** pour écarter durablement un titre et la file pour imposer les premiers disques dans un ordre précis. Les flèches changent leur ordre. La file vaut pour la session.
- Le moteur dédoublonne les empreintes. Il pénalise un artiste déjà passé récemment. Il compare jusqu'à seize suites possibles à chaque étape, en tenant compte de la vitesse, des hauteurs, du rythme, de la couleur des passages et du profil d'énergie.

### 2. Caler la structure avant de bouger un potentiomètre

Une [analyse de 1 557 mixes et 20 765 transitions appariées](https://mir-aidj.github.io/djmix-analysis/) observe des concentrations de durées aux multiples de 32 temps. L'[étude sur le mix automatique en drum & bass](https://link.springer.com/article/10.1186/s13636-018-0134-8) lie la préparation des points de mix à la structure musicale. Ces résultats décrivent des répertoires précis. Ils ne valent pas pour toutes les métriques.

Tripudium travaille en 4/4. Il recherche une pulsation dans les attaques graves, puis les changements de texture autour de groupes de huit mesures. À chaque groupe, il relève l'énergie, les graves, la brillance, l'encombrement des médiums, la présence du kick et son écart à la grille. Il compare plusieurs fenêtres d'un disque. Une superposition longue doit laisser une assise rythmique de chaque côté du transfert de basse.

**Pour corriger une grille**, clique sur la forme d'onde après avoir choisi **Clic · entrée** ou **Clic · sortie**. Le clic se cale sur huit mesures. Maintiens Maj pour viser librement. L'entrée impose un départ, la sortie fixe une limite maximale. Le décalage en millisecondes ajuste le départ. Enregistre, puis prépare de nouveau le set. Sur un titre techno lu à demi-tempo, vérifie le double tempo proposé avant de faire confiance au calage.

### 3. Écouter les hauteurs à la vitesse de lecture

Les [points de vue d'Erol Alkan, Flava D et d'autres DJs](https://blog.pioneerdj.com/djtips/how-do-djs-approach-harmonic-mixing/) rappellent la part de contexte dans le mix harmonique. La [roue Camelot](https://mixedinkey.com/workflows/how-to-use-the-camelot-wheel/) facilite le repérage des relatives et des tonalités voisines.

Tripudium favorise la même tonalité, la relative et les voisins du cycle des quintes. Dans **Set hybride**, choisir **Hauteur des disques** avant de préparer le plan. Les disques varient au maximum de 4 % autour du tempo de départ pendant la sélection automatique.

- **Conserver · Signalsmith** maintient la tonalité de la banque. Le disque, la boucle filtrée et la préécoute utilisent chacun leur propre traitement.
- **−12 à +12 demi-tons** transpose les disques du plan. Le choix harmonique des compositions et des relais tient compte de cette transposition. Tester d’abord une petite valeur à l’oreille.
- **Vinyle · suivre le tempo** conserve la lecture à vitesse variable. À 122 BPM, un disque enregistré à 120 BPM monte d’environ 29 cents. Le moteur compare aussi cet écart résiduel.

### Essai en régie

1. Choisir une banque locale, un tempo proche des disques et un essai d’une minute. Préparer et lancer en auto. Vérifier l’indication du processeur dans **Set hybride**.
2. Écouter le prochain disque au casque pendant la composition, vérifier le départ sur le temps et comparer la transition avec le mode Vinyle au même niveau.
3. Reprendre la main avec M et tester le repère, le déplacement et la pause. Un départ de platine programmé est anticipé du délai déclaré par le processeur. Un geste manuel immédiat reste soumis à cette latence.
4. Refaire l’essai avec batterie, voix, accord tenu et cordes. Vérifier l’attaque, la tenue et la largeur. Une mesure sur sinusoïde ne valide pas le rendu artistique.

Le traitement est intégré au fichier HTML. Aucune bibliothèque audio distante n’est chargée. Le lecteur conserve le repère et la vitesse de la source, puis corrige la hauteur en amont du gain et des effets. Il réutilise au plus quatre processeurs par contexte, pour A, B, la préécoute et la boucle. Si le traitement manque ou si la platine n’a plus le temps de l’anticiper, le message **Repli vinyle** avertit que la hauteur suivra le tempo. La tonalité réellement jouée peut alors diverger du plan préparé. Si le disque lui-même manque, la composition de secours reste disponible. La platine de fichier ouverte hors set hybride continue d’utiliser le lecteur du navigateur.

Le [module 1.3.2, ses deux notices et les empreintes](../recherche/opensource/signalsmith/) proviennent de la [recherche nº 22](https://github.com/decarvalhoe/tripudium/pull/22). Le test `node tests/signalsmith.cjs` vérifie les fichiers et la copie embarquée, le signal à 48 kHz, les écarts de vitesse, les octaves, les arrêts et les replis. Les scénarios `tests/hybride.cjs` et `tests/djing.cjs` vérifient aussi le passage de platine, le casque et la reprise manuelle.

### 4. Faire de la place au titre suivant

[Jeff Mills et DVS1](https://blog.pioneerdj.com/djtips/7-djs-known-for-outstanding-technique-tell-us-how-they-do-it/) expliquent respectivement le retrait progressif de matière et la superposition de fragments. [DVS1 détaille dans XLR8R](https://xlr8r.com/features/ask-the-experts-dvs1/) le travail d'égalisation des basses entre plusieurs sources. Le [guide du mix à plusieurs platines](https://blog.pioneerdj.com/djtips/a-complete-guide-to-multi-deck-mixing/) explique comment une boucle permet de maintenir un élément sans subir tout l'arrangement suivant.

| Geste affiché | Quand le choisir | Action réellement exécutée |
| --- | --- | --- |
| Relais EQ | Deux grooves compatibles | Les aigus arrivent en premier. Les médiums libèrent la place. Les graves passent d'une platine à l'autre en un temps vers le milieu du relais. |
| Superposition | Grilles stables et phrases lisibles | Les deux rythmes cohabitent jusqu'à 32 mesures. Les médiums, le grave et les filtres suivent des courbes distinctes. |
| Boucle filtrée | Un passage précédent offre des percussions nettes | Une source séparée répète deux mesures du fichier sortant, filtrées au-dessus de 1,5 kHz. Elle disparaît au plus tard quatre mesures après le relais. |
| Écho filtré | Les motifs se gênent ou les hauteurs divergent | Un envoi prend la fin de la phrase. Le retour filtré à la croche pointée laisse une courte traîne. |
| Relance | Le disque entrant démarre avec un grave franc | Le grave se retire pendant la dernière mesure, les aigus s'effacent en fin de mesure et l'impact revient sur le premier temps. |
| Bascule rythmique | Grille douteuse ou rupture dans la fenêtre | Le moteur raccourcit le mélange audible au changement de phrase pour limiter le dédoublement des kicks. |
| Pont percussif | Rythmes ou harmonies trop distants | Une création intermédiaire garde la batterie et retire la basse et les pistes mélodiques. |

Le nombre de mesures affiché désigne la fenêtre réservée par le plan. Une bascule, une relance ou un écho peuvent n'en occuper qu'une fraction audible. Le gain d'un disque tient compte de son niveau et de sa crête estimés. Les corrections de pistes individuelles s'appliquent aux créations. Pour les disques stéréo, l'agent dispose du fichier complet et d'indices spectraux. Il ne sépare pas les voix et les instruments.

### 5. Adapter le geste au style et garder de la réserve

Le [panorama des techniques par genre](https://blog.pioneerdj.com/djtips/we-uncover-the-mixing-techniques-behind-every-major-genre/), le [guide consacré au rominimal](https://rominimal.club/post/how-to-dj-rominimal/) et [la préparation de Lee Ann Roberts](https://blog.pioneerdj.com/dj-culture/how-careful-preparation-shapes-lee-ann-roberts-explosive-dj-sets/) suggèrent des priorités différentes selon le répertoire et le moment de la soirée.

| Direction | Point de départ conseillé | Ce qu'il faut écouter |
| --- | --- | --- |
| Minimal / dub, deep house | Deep, deux disques par création | Le roulement des percussions doit survivre au passage d'une basse à l'autre. Vérifie que les accords ne s'accumulent pas dans la réverbération. |
| Techno hypnotique | Vagues, deux ou trois disques par création | Privilégie les longues superpositions stables. Une boucle brillante doit disparaître avant de fatiguer l'oreille. |
| Techno de club | Montée, deux disques par création | Les créations s'appuient sur une note de basse récurrente et un motif court. Contrôle la reprise du kick au centre du relais. |
| Peak time, hard techno | Heure de pointe, même style | Réserve l'impact aux entrées avec un premier temps franc. Évite deux ruptures majeures successives en changeant un titre. |
| UK garage, breaks, drum & bass | Même style, tempo contrôlé | Vérifie le demi-tempo et les contretemps. Un score de grille faible peut aussi venir d'un rythme syncopé intentionnel. |

## Pendant le set

Avec une sortie casque configurée, **CUE** sur le prochain disque décodé fait entendre huit mesures à partir du repère d'entrée, uniquement au casque. **Set** rouvre le déroulé. **Changer** propose des remplacements compatibles au moins seize mesures à l'avance. **Avancer** recale la suite sur une phrase. En cas de fichier absent ou arrivé trop tard, une composition prend la relève.

**M** ou **BEAT SYNC** rend la main. **Maj + M** ou **Maj + BEAT SYNC** reprend à la prochaine phrase depuis la platine dominante. Les corrections de classement et de grille restent dans le navigateur de cet appareil. Le mix auto fonctionne sans appel à un modèle distant.

Le moteur estime l'énergie du signal. Il ne connaît ni les réactions de la salle, ni le niveau acoustique de la façade. Une écoute au casque et une répétition sur le système de diffusion restent nécessaires pour décider si une sélection convient à la scène.
