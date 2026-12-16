# Atelier des 45 niches

Le moteur de București reste celui de la branche de direction artistique au commit 60b1bfb. L’intégration regroupe son écoute préalable, le double éditeur collaboratif et une extension des méthodes de composition aux 44 autres niches. Le relevé historique de București reste dans docs/rominimal.md. Ses limites sur la couverture des autres niches décrivent l’état avant cette intégration.

Depuis, la techno peak time a reçu à son tour une intention par titre et un auteur à elle, réglés sur 330 disques mesurés : voir docs/peaktime.md. Ce qui suit décrit les 43 autres niches.

## Ce qui varie

- Chaque auteur de niche garde sa grille, ses tonalités, sa forme et ses techniques caractéristiques. Chaque profil de stageCraft ajoute un accent en doubles croches, deux couples d’instruments, deux espaces possibles et une texture. Les palettes sont partagées par familles. Le tirage de l’intention reste stable par titre.
- La mémoire de quatre titres pénalise la répétition d’une articulation, d’une voix mise en avant, d’un espace et des timbres voisins en fréquence et en durée. Les instruments spécialisés et les choix explicites de l’auteur ont priorité. Les charleys en triolet et les breaks découpés gardent leur dessin. Les réponses mélodiques des auteurs techno et psy jouent sur les silences, les attaques et la longueur de la réponse.
- L’agent continu compare jusqu’à quatre candidats à l’écoute hors București et jusqu’à six à București. Les bandes creuses sont appréciées par rapport aux précédents titres de la niche quand l’historique le permet. Une audition abandonnée ne programme plus ses candidats suivants.
- Le passage entre titres utilise quatre variantes de relais. Mélodie, accords et percussions changent de plan à différents moments du recouvrement. Le traitement vient après les transitions écrites pour la niche. Le grave, la coupure de basse, les disques du mode hybride et les lignes épinglées restent sous les contrôles existants.
- Dans les 44 profils ajoutés, la correction des voix est limitée à −2,75 et +1,8 dB. Pour la basse, les limites sont −1,4 et +0,85 dB. Le kick sert de repère. Les silences sont ignorés. Le niveau commun du titre reste dans ±3,5 dB. Une correction arrivée après le départ n’est pas injectée en plein titre.

## Mesures et portée

Les niveaux cibles proviennent des médianes internes publiées dans le rapport de București. Pour les autres pistes, trois sections pleines par niche ont été mesurées avant modification. Les tirages utilisent les graines 11453, 19372 et 27291, les intentions story, deep et peak, et le premier titre de 64 mesures. Pour chaque rôle on mesure le niveau relatif au kick puis on rapproche la médiane d’une référence de rôle. Trois observations donnent un poids de 72 % à la mesure, deux de 50 % et une de 25 %. La valeur est arrondie au demi-décibel. Une voix absente de ces sections reçoit le repère du rôle.

Le contrôle a été répété sur les mêmes 135 départs après modification. Ces mesures vérifient le fonctionnement du rendu et les bornes. Elles ne constituent ni un avis artistique indépendant, ni une comparaison avec des masters du commerce. Une écoute sur le système de diffusion reste nécessaire pour les choix de scène. Le limiteur du master n’a pas été modifié.

## Prochaine niche

Dans le dépôt, ajoute un profil au nouvel auteur, conserve ses techniques dédiées et contrôle son rendu. Pour approfondir une niche comme București ou peak time, pars de disques mesurés avec `node outils/disques.cjs` quand il y en a : la méthode est dans docs/peaktime.md. Avec Chrome et playwright-core, `node tests/atelier.cjs` vérifie les 45 niches en un navigateur. Il contrôle 720 phrases, la stabilité des graines, les intentions et un passage par niche. `--audio` ajoute une section par niche. Pour approfondir un écart, limite `node outils/ecoute.cjs --niches deepTek --titres 3` à la famille concernée. Un exemple de rendu complet est `node outils/rendu.cjs sortie.wav --niche forestPsy --graine 18437 --duree 64 --mesures 72`.

## Vérification rapide de la diversité

Le script `node outils/contraste.cjs reference.html` compare l’ancien document au courant. Il prend deux départs de set de quatre titres par niche, avec les graines 47 et 461. Il compare les trois paires adjacentes dans chaque départ, avant le choix optionnel à l’écoute. Sur les 44 niches étendues, cela donne 264 paires.

| Mesure | Après intégration de București, avant extension | Extension | Niches en hausse |
| --- | ---: | ---: | ---: |
| Instruments différents entre deux titres, sur huit | 4,38 | 4,75 | 29 sur 44 |
| Distance des grilles d’attaques, de 0 à 1 | 0,318 | 0,355 | 36 sur 44 |

Pour les attaques, le script observe trois sections aux indices 2, 3 et 6 et six voix hors kick et basse. Il compte les événements par double croche et calcule un moins la similarité cosinus. Les instruments sont comparés par leur identité déclarée à la section 3. Il s’agit d’un contrôle de répétition, pas d’un classement de qualité. La dernière passe a renforcé les réponses entre charleys et boucles. Un rendu de plus a ensuite été contrôlé pour chacune des 45 niches.
