# Direction mélodique et harmonique des 45 niches

Comparaison du 15 décembre 2026 avec la version `edc02b5` de Tripudium. Le mix, les instruments disponibles et le master sont identiques dans les deux versions.

## Ce que le DJ peut tester

Dans Composition, choisir une niche et lancer le set continu en mode Récit. Au survol de la tonalité ou de l’intention, le studio affiche la grille utilisée par la proposition retenue. Les degrés partent de zéro. Une pédale signifie que le grave garde la tonique pendant que les autres voix changent d’accord. La grille décrit le morceau généré. Les ajouts manuels peuvent s’en écarter.

- **Peak Time**. Écouter l’alternance entre le signal et les accords. Le rappel du thème conserve le rythme du signal. Les positions réservées au silence restent libres. Les signatures à deux notes restent écrites par le compositeur du titre.
- **Raw Trance et Goa**. Comparer les lignes rapides à la basse au changement d’accord. Les glissés de la 303 partent de la note précédente de la cellule réellement jouée. La seconde du mode peut rester une note de passage.
- **New York et Londres**. Écouter les réponses du cuivre ou de la voix aux anticipations du piano. Le jeu du clavier conserve ses syncopes et ses extensions.
- **Forest et Dark Psy**. Les intervalles serrés sont volontaires. Le directeur cherche à les espacer dans le grave et conserve une marge de tension dans le haut.

Le code reste lisible, éditable et enregistrable. Les prises déjà enregistrées rejouent leur code. Les règles d’écriture s’appliquent aux propositions automatiques. Le jeu manuel, la protection des lignes du DJ et les transitions A/B gardent leur fonctionnement. Le mode Original des sets écrits conserve la partition source.

## Rejouer un rappel et reprendre la main

Avec `listen 1`, ajouter `theme` à la fin d’une ligne mélodique lui donne la parole. Les autres mélodies peuvent répondre pendant ses silences. Retirer `theme` rend la priorité au choix automatique. La basse et les accords gardent leur rôle.

Le directeur écrit cette indication dans la partition quand la première tentative de rappel échoue. Une nappe étirée sur huit mesures accompagne le thème, même quand elle ne joue qu’une note. À New York et Croydon, le directeur refuse un geste qui changerait les notes ou le placement de la voix protégée.

À Vienne, le clavier à l’envers cherche une position pour ses trois notes à la fois. Si la nappe empêche toutes les positions à l’octave, une seule voix peut emprunter une note à l’harmonie en cours ou, sans grille, une quinte du mode au-dessus d’une note tenue.

## Comment le directeur prend ses décisions

Chaque niche définit un ordre de degrés d’arrivée relatifs à l’accord, une distance de saut confortable, une tolérance aux tensions et une consigne musicale. Les paramètres guident la recherche de notes. Une note de passage peut conserver sa tension si elle revient par petit mouvement.

Dans le set continu, le moteur commun à 33 niches techno et psy compare plusieurs renversements pour chaque accord, y compris au retour de la boucle. Si une basse fixe et une nappe forment un demi-ton prolongé, une note commune peut remplacer la note en conflit. Les profils les plus tendus conservent les couleurs modales. Les compositeurs des onze scènes urbaines et de Peak Time gardent leurs propres voicings.

Les rappels de thème utilisent la grille de la variante en cours. La première moitié rappelle le motif initial. La seconde peut reprendre les intervalles de la nouvelle proposition. Le directeur compare les notes candidates au registre de l’instrument et aux autres voix. Pour une réponse décalée, il peut aussi inverser le sens de la transposition ou la rejouer à l’unisson.

Le classement du set continu relit les événements compilés. Il tient compte des intervalles entre voix simultanées, des résolutions, des sauts, des doublures et de la jonction mélodique avec la phrase précédente du même titre. Il conserve les critères de densité, de variété, les commandes du DJ et la mémoire des refus.

Le champ facultatif `guide` décrit la tonalité, les quatre degrés, la pédale éventuelle et l’intention de la niche. Ce champ est produit à partir de la partition générée. Il ne contient aucune ligne de l’éditeur. Les relais Ollama et abonnements de cette version le transmettent au modèle. Les relais plus anciens peuvent l’ignorer. Le navigateur fait le travail sur les notes même sans modèle connecté. Les tests des relais utilisent des réponses simulées.

## Vérification indépendante du classement

Le banc `outils/harmonie.cjs` génère des sets continus de 64 mesures en mode Récit. Il relit les notes des phrases avant le relais A/B du premier titre. Pour chaque niche, 8 graines commencent à 5327 et 12 autres à 81133, par pas de 173. Les deux versions utilisent les mêmes 900 départs. Le choix de variation peut changer. Les chiffres comparent donc les décisions complètes de l’autopilote.

| Indicateur sur 5 100 phrases et 40 800 mesures par version | A · edc02b5 | B · direction harmonique |
|---|---:|---:|
| Attaques de la voix principale | 46 287 | 45 815 |
| Sauts de plus de sept demi-tons en une mesure au plus | 3 269 / 37 812 (8,65 %) | 1 146 / 37 412 (3,06 %) |
| Frottements d’un demi-ton sur des notes exposées | 2 669 / 32 150 (8,30 %) | 1 043 / 31 481 (3,31 %) |
| Frottements entre la piste 5 et la basse | 3 337 / 112 800 | 2 588 / 113 179 |
| Mesures Peak Time avec accord et signal dans la même mesure | 96 | 0 |
| Phrases sans suivi ou en repli après exception | 0 | 0 |

Une attaque est exposée si elle commence sur un temps ou dure au moins une croche. Le banc compte une seule fois une attaque à un demi-ton de la basse ou de la piste 5, modulo l’octave, si les deux notes se chevauchent pendant au moins une double croche. La piste 5 peut jouer un rôle différent selon le style. Ce repère fixe permet une comparaison reproductible. Le classement interne examine aussi les autres voix mélodiques et la résolution.

À Berlin, une occurrence supplémentaire est mesurée. Sur le départ 81825, la voix joue un do contre un ré bémol puis rejoint le si bémol de l’accord à la pulsation suivante. Cette tension résolue est conservée. En Peak Time, les silences du signal expliquent une partie de la baisse du nombre d’attaques. Les mesures décrivent des notes écrites. Elles ne mesurent ni la beauté du motif, ni les queues de réverbération, ni les battements propres aux timbres. Le contrôle porte sur des extraits et des partitions. Un set de club complet et les conditions de diffusion en salle restent à écouter.

## Détail par niche

Les deux dernières colonnes donnent les nombres bruts avant et après. Les nombres d’attaques exposées diffèrent selon les styles. Une comparaison entre deux lignes ne mesure pas leur qualité musicale respective.

| Scène | Intention musicale | Sauts A → B | Frottements A → B |
|---|---|---:|---:|
| London · 2-step soul | La voix rejoint la tierce ou la septième du Rhodes. | 63 → 35 | 110 → 65 |
| Paris · disco filtrée | Répondre aux accords coupés par une tierce chantée. | 76 → 12 | 161 → 33 |
| Berlin · dub techno | Laisser résonner une quinte commune dans le dub. | 15 → 14 | 0 → 1 |
| Bristol · jazz jungle | Ramener le cuivre par degrés conjoints après un saut. | 51 → 38 | 160 → 67 |
| Croydon · dubstep profond | Espacer la cloche au-dessus des deux graves. | 116 → 85 | 19 → 9 |
| Gauteng · private school | Poser le roseau sur le piano et libérer le grave. | 11 → 8 | 129 → 61 |
| San Juan · perreo 2004 | Répondre aux cuivres avec une fin de phrase courte. | 202 → 139 | 16 → 9 |
| Vienne · dub downtempo | Lier les couleurs de septième à la voix aérienne. | 38 → 27 | 118 → 65 |
| Detroit · techno bass | Garder une note pivot entre la FM et les accords. | 103 → 74 | 135 → 100 |
| New York · boogie dub | Poser les cuivres sur les anticipations du piano. | 141 → 36 | 286 → 81 |
| București · deep dub | Répondre au dub par un court motif de bois. | 51 → 41 | 12 → 12 |
| Techno · acid | Garder la tonique sous les glissés de la 303. | 50 → 31 | 0 → 0 |
| Techno · hardgroove | Cuivres syncopés sur les tierces et les septièmes. | 83 → 18 | 37 → 25 |
| Techno · hypnotique | Déplacer une note autour de la quinte tenue. | 1 → 1 | 43 → 43 |
| Techno · minimale | Développer une cellule courte dans un registre étroit. | 92 → 8 | 0 → 0 |
| Techno · peak time | Faire alterner le signal et l’accord sur une seule triade. | 117 → 56 | 25 → 0 |
| Techno · mélodique | Chanter la tierce, garder les notes communes des nappes. | 4 → 3 | 21 → 7 |
| Techno · schranz | Conserver les impacts sur la pédale et sa quinte. | 27 → 2 | 5 → 5 |
| Techno · industrielle | Faire glisser la quarte vers la quinte. | 36 → 2 | 52 → 13 |
| Techno · hard | Ancrer les réponses du lead sur les accords découpés. | 57 → 35 | 162 → 52 |
| Techno · broken | Laisser la voix suspendue sur le contretemps. | 36 → 0 | 22 → 9 |
| Techno · EBM | Tenir le chant grave à distance des frottements de basse. | 24 → 2 | 11 → 3 |
| Techno · deep | Relier les frappes boisées aux accords de dub. | 0 → 0 | 1 → 0 |
| Techno · neo-rave | Préparer la retombée des sauts de rave sur la triade. | 87 → 68 | 4 → 2 |
| Techno · bleep | Faire revenir le bip aigu au-dessus de la pédale. | 102 → 95 | 2 → 0 |
| Techno · hi-tech soul | Garder la neuvième en haut des accords de clavier. | 7 → 0 | 20 → 0 |
| Hardcore · gabber | Un signal franc qui retombe sur la fondamentale. | 53 → 27 | 6 → 4 |
| Psytrance · Goa | Conserver la seconde orientale en passage vers la tonique. | 70 → 38 | 37 → 13 |
| Psytrance · full-on | Caler la réponse du lead sur le retour de la basse. | 105 → 60 | 93 → 51 |
| Psytrance · progressive | Déplacer le pincé autour des notes communes de la nappe. | 3 → 1 | 16 → 6 |
| Psytrance · offbeat | Résoudre la voix entre deux basses à contretemps. | 101 → 5 | 38 → 10 |
| Psytrance · twilight | Limiter la tension aux relances de fin de cellule. | 146 → 30 | 59 → 21 |
| Psytrance · forest | Laisser les secondes dans l’aigu, espacer les bois. | 1 → 0 | 102 → 20 |
| Psytrance · darkpsy | Tenir le bourdon grave, déplacer la tension au-dessus. | 33 → 0 | 197 → 66 |
| Psytrance · hi-tech | Ramener les éclats rapides sur un axe de quinte. | 96 → 40 | 14 → 0 |
| Psytrance · psycore | Écarter les voix serrées du grave sans perdre leur tension. | 0 → 0 | 82 → 0 |
| Psytrance · zenonesque | Faire rebondir le clavinet sur la septième. | 113 → 0 | 4 → 2 |
| Psytrance · suomisaundi | Déformer le contour du cuivre puis retrouver la tierce. | 112 → 54 | 77 → 42 |
| Psytrance · psychill | Guider le souffle d’une nappe à l’autre par petits pas. | 0 → 0 | 24 → 0 |
| Psytrance · psybreaks | Raccrocher les syncopes du lead au centre tonal. | 58 → 13 | 0 → 0 |
| Psytrance · nitzhonot | Appuyer la tierce après les broderies modales. | 91 → 16 | 140 → 82 |
| Psytrance · tribal | Répondre aux triolets sur une quinte ouverte. | 0 → 0 | 38 → 1 |
| Trance · raw | Relier les doubles croches autour d’une note pivot. | 636 → 23 | 78 → 21 |
| Psytrance · uplifting | Préparer la résolution du chant avant le retour. | 33 → 2 | 79 → 28 |
| Psytrance · psy-techno | Garder un point fixe contre les cycles décalés. | 28 → 7 | 34 → 14 |

## Reproduire le contrôle

Avec Node, Chrome et `playwright-core` disponibles, exécuter les commandes depuis le dépôt. Reprendre les deux dernières commandes en remplaçant `index.html` par le chemin du fichier de la version à comparer.

```sh
node tests/harmonie.cjs
node outils/harmonie.cjs index.html 8 5327
node outils/harmonie.cjs index.html 12 81133
```

Le test dédié parcourt aussi 6 048 mesures Peak Time avec les variantes automatiques et des demandes de changement de grille. Il vérifie que les deux voix gardent leur espace, leur registre et les notes de la triade retenue. Sur 99 essais du moteur partagé, 92 nécessitent moins de déplacement cumulé des voix que les positions initiales.
