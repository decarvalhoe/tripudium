# Peak Time · Timbres et retour du riff

Le test d’écoute porte sur le moment où le kick revient. On doit pouvoir fredonner le début de l’appel entendu avant le break, puis reconnaître une réponse différente. Les titres où les percussions mènent le jeu conservent ce choix.

## Ce que le directeur écrit

- Le titre choisit une pulsation et une direction de départ. La partition et le directeur live utilisent la même fonction `peakVoice.riff`. Une proposition automatique de mélodie conserve les deux premières notes et leurs positions dans le motif. La suite peut déplacer une attaque, changer de contour ou modifier la durée des notes.
- Les deux voix utilisent la même triade pendant deux mesures. Les renversements rapprochent les accords successifs. Une seule des deux voix attaque dans une mesure. Une note de l’accord peut rester commune quand la voix intérieure se déplace.
- Le registre tient compte du timbre. Un arpège arrivé au bord de son registre cherche une autre note de l’accord avant de retomber dans une alternance de deux notes. La ligne acid peut, elle, insister sur le même degré.
- Le miroir stéréo se joue sur les percussions. Le directeur essaie un autre geste si un ornement insère une note au milieu de l’appel. Une demande explicite de citation conserve sa propre logique. L’édition manuelle et les autres niches restent indépendantes de cette règle.

## Timbres

| Commande | Usage dans le set |
| --- | --- |
| `sound unison` | Scies avec un centre stable et deux paires latérales. L’octave supérieure souligne l’attaque. |
| `sound horn` | Cuivre dont les oscillateurs convergent vers la hauteur cible. Le filtre et la seconde harmonique évoluent pendant la note. |
| `sound resopick` | Un bref transitoire FM s’efface pour laisser entendre la hauteur de la corde pincée. |
| `sound ensemble` | Cordes à mouvement lent. Les notes tenues laissent évoluer le spectre entre deux réponses. |
| `sound dubstab` | Accord court, filtré et syncopé, avec une ouverture plus marquée sur l’accent. |
| `sound ladder` | Deux filtres en cascade. Le glissé relie deux attaques de doubles croches voisines dans la même mesure, jusqu’à sept demi-tons. Il est désactivé par un silence, un accord, `oct`, `tune` ou `bend` explicite. |

La commande `sound` reste accessible au DJ. La banque complète comptait alors 92 instruments, elle en compte [97](recolte.md#cinq-instruments-de-plus) depuis le 16 décembre. Les nouveaux timbres sont synthétisés dans le navigateur. Il faut une version de Tripudium qui les connaît pour relire une partition qui les emploie.

## Refaire la comparaison

Depuis le dépôt, avec les dépendances décrites dans [Vérification](verification.md), lancer `node tests/voix-peak.cjs`. Pour mesurer une autre version sans lui appliquer les seuils de la nouvelle, préciser son chemin puis `--report`.

Le banc crée le premier titre de 96 sets continus de 128 mesures avec la direction `story`, pour les graines `81 + 661 × i`, de 0 à 95. Il déroule les décisions du directeur dans l’ordre. Les repères 32, 64, 80 et 96 comptent les mesures depuis zéro. Le test relève les deux premières attaques de la première mesure de chaque passage, par hauteur MIDI et position à la double croche. Il conserve la note supérieure d’une attaque polyphonique.

| Mesure sur ce corpus | Référence df812fd | Révision |
| --- | ---: | ---: |
| Titres avec soliste | 85 | 85 |
| Titres sans soliste | 11 | 11 |
| Même début au break | 17 / 85 | 85 / 85 |
| Même début au retour du kick | 14 / 85 | 85 / 85 |
| Huit mesures identiques entre 32 et 96, durées comprises | 0 | 0 |
| Débuts distincts, hauteurs et placement | 69 | 73 |
| Grilles rythmiques distinctes sur huit mesures | 55 | 66 |
| Timbres solistes rencontrés | 10 | 11 |
| Sauts supérieurs à sept demi-tons entre attaques espacées d’une mesure au plus | 579 / 8 371 | 0 / 8 981 |

Les mesures portent sur les notes écrites et les décisions du directeur procédural. Elles ne mesurent ni le plaisir d’écoute ni le comportement de chaque modèle externe. Le comptage des débuts est absolu et peut inclure deux transpositions d’un même motif. La référence est conservée dans l’historique Git. Une ancienne graine régénérée peut donner une autre partition. Pour retrouver un arrangement précis, garder le code du live et sa version.

Pour comparer à l’oreille, essayer **Steel Roof** (742, arpège), **Impact Zone** (24538, cuivre), **Pressure Door** (8674, acid), puis **Concrete** (9335, percussions sans soliste). Écouter d’abord les mesures 32 à 39, puis 64 à 87 pour les trois premiers titres. Contrôler en mono la lisibilité des attaques et vérifier sur la diffusion utilisée que le retour du grave laisse la mélodie audible.
