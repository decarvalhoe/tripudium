# Écriture mélodique commune à tous les styles

Ce guide décrit comment Tripudium écrit un thème, une nappe et une ligne répétée. Les règles vivent dans un seul module de `index.html`, `songCraft`. Les niches gardent leur gamme, leurs intervalles, leurs instruments et leur arrangement.

## Le problème mesuré

| Constat dans la version `0b12527` | Conséquence à l’écoute |
|---|---|
| Les notes d’un motif étaient tirées par une marche aléatoire, puis déplacées à chaque mesure | Le thème n’était presque jamais entendu deux fois. D’une phrase à l’autre, 41 % de ses attaques étaient conservées |
| Les lignes polymètres, errantes et 303 tiraient chaque note dans une réserve | Du mouvement sans direction |
| Les nappes rejouaient la même quinte à chaque mesure | Une pompe, pas une harmonie |
| Presque tous les timbres s’éteignaient en moins de 1,6 seconde, quelle que soit la longueur écrite | Aucune note ne pouvait porter un accord de quatre mesures |
| Les quatre accords étaient tirés au hasard | Pas de départ ni de retour |

## Les règles retenues

1. **Un motif court, choisi puis verrouillé.** 160 candidats sont notés : hauteurs différentes, ambitus, part de degrés conjoints, retour après un saut, arrivée sur une note stable, couleur du mode résolue. Le meilleur appartient au titre. Le tirage départage seulement les bons.
2. **Répéter avant de varier.** La phrase de huit mesures suit un plan. Seule la fin du motif tourne.
3. **Finir une phrase.** Demi-cadence sur la quinte ou la seconde, cadence sur la tonique ou la tierce, dernière note allongée.
4. **Tenir, ne pas rejouer.** Une nappe est faite de voix indépendantes. Une note commune à deux accords reste liée, les autres bougent par petits pas. Si l’harmonie ne bouge pas, une seule voix intérieure se déplace et revient.
5. **Une ligne hypnotique a trois hauteurs au plus.** La fondamentale domine, une quinte ou une octave répond, une couleur passe et se résout.
6. **Accorder les peaux.** Les toms jouent la tonique et sa quinte sur une figure fixe de deux mesures.

| Manière | Styles | Phrase de huit mesures |
|---|---|---|
| Boucle | hypnotique, minimale, deep, Berlin, dark, forest, psycore… | le même motif, la dernière mesure respire |
| Riff | acid, schranz, hard, neo rave, full-on sombre, Detroit… | trois fois le motif, puis une fin différente |
| Question-réponse | house, garage, Londres, Paris, New York, hardgroove… | question ouverte, réponse fermée |
| Chant | mélodique, uplifting, full-on, psychill, liquid… | idée, transposition, fragments, cadence |
| Pivot | Goa, raw trance | doubles croches autour d’une note qui revient |

București et Peak Time suivent les mêmes règles, avec leur placement propre.

- **București** pose ses attaques selon la signature du titre et laisse le motif dériver contre la mesure. Les notes passent par le juge commun. La ligne est placée d’un bloc dans son registre. Avant, chaque note était repliée seule dans l’octave, ce qui cassait la courbe du motif.
- **Peak Time** garde la grille de sa signature et l’alternance entre signal et accord. Le signal joue le motif du titre, lu de note en note dans l’accord, sans dépasser une quinte autour de sa note de départ. Les accords longs deviennent des nappes liées, limitées à la triade, et se taisent sous le signal. Les lignes acid gardent leurs formes propres.
- Les harmonies de passage qui ne revenaient pas à la tonique ont été retirées des deux styles.

## Notes tenues

`hold` règle le niveau auquel une note reste jusqu’à la fin de sa longueur écrite.

```text
pad "[0@8, 4@4 5@4, 9@6 8@2]" sound silk slow 8
pluck "0" slow 4 hold .6
```

Les nappes, cordes, orgues, voix, vents, leads et basses tiennent d’eux-mêmes une note longue quand la ligne n’a pas de `decay`. Les sons frappés ou pincés gardent leur extinction et ne tiennent que si `hold` est écrit. `hold 0` rend l’extinction naturelle. Les entrées et les sorties se croisent d’un accord au suivant.

### Nappes vivantes et intégrées

Une note tenue suit la partition pendant toute sa durée : `cut`, `gain` et `pan` sont relus environ trois fois par seconde. Avant, leur valeur était figée à l’attaque.

`alive` règle le mouvement propre au son, de 0 à 1, avec 0.6 par défaut. Chaque voix monte, descend, s’accorde et s’ouvre à son rythme, sur des cycles lents qui ne suivent pas la mesure. Deux harmoniques avancent et reculent tour à tour. `alive 0` donne une tenue immobile.

```text
haze "[7@6 6 ~, ~ 9@5 8 ~]" sound silk slow 8 cut 900..2400/8 alive .8 dip .35
```

Dans les partitions générées, une nappe grandit voix par voix après un silence, ne s’interrompt pas pour une seule mesure, se creuse sous la grosse caisse et recule quand le thème parle.

## Agents IA

Les consignes envoyées aux modèles décrivent la manière du style, la taille du motif et les notes de départ et d’arrivée. Les propositions de Claude, d’un abonnement ou d’une API compatible passent ensuite par le même juge que les motifs du moteur. Une gamme montante ou une suite de sauts est ramenée à la version chantable la plus proche. Un motif correct n’est pas modifié. Une partition collée ou écrite à la main n’est jamais corrigée. Ollama choisit des gestes, il n’écrit pas de notes.

## Vérifier

```bash
node outils/melodie.cjs index.html 6
node outils/tenue.cjs index.html
node tests/melodie.cjs
```

| Moyenne des styles, 6 graines | Avant | Après |
|---|---:|---:|
| Attaques du thème conservées d’une phrase à l’autre | 0,41 | 0,91 |
| Reprise du motif dans la phrase | 0,69 | 0,80 |
| Mouvements conjoints | 0,66 | 0,72 |
| Grands sauts | 0,05 | 0,03 |
| Retour après un saut | 0,72 | 0,83 |
| Fin de phrase sur une note stable | 0,74 | 0,74 |
| Durée moyenne d’une note de nappe, en mesures | 0,71 | 1,73 |

Ces mesures décrivent la construction. Elles ne prouvent pas qu’un thème est beau : des marches aléatoires peuvent produire des contours plausibles. L’oreille décide.

## Sources

La collecte contient 214 fiches de sources et 163 principes : [science de la mélodie](melodie-sources/recherche-melodie.json), [techno et psytrance](melodie-sources/recherche-electro.json), [nappes et harmonie](melodie-sources/recherche-nappes.json). Chaque fiche indique si la page a été lue, lue en partie ou connue par son résumé. Les seuils du champ `application` sont des réglages proposés pour le moteur, pas des conclusions des auteurs.

| Décision | Source principale |
|---|---|
| Deux ou trois hauteurs, motif fixe, timbre qui évolue | [Ableton, « Ride » de Robert Hood](https://learningmusic.ableton.com/make-melodies/ride.html) |
| Relations entre mesures avant les notes | [MELONS](https://ar5iv.labs.arxiv.org/html/2110.05020) |
| Phrase idée, reprise, fragments, cadence | [Puget Sound, Sentence Structure](https://musictheory.pugetsound.edu/mt21c/SentenceStructure.html) |
| Tonique plus fréquente en fin de phrase | [Structure mélodique en pop](https://ar5iv.labs.arxiv.org/html/2209.00182) |
| Dernière note allongée | [Contours et durées de fin de phrase](https://pmc.ncbi.nlm.nih.gov/articles/PMC3174665) |
| Proximité, registre et tonalité | [Temperley, ISMIR 2006](https://archives.ismir.net/ismir2006/paper/000030.pdf) |
| Ostinatos sans tierce sous des accords mobiles | [Attack Magazine](https://www.attackmagazine.com/technique/passing-notes/ostinatos-and-acid-house-riffs/) |
| Voix conduites, notes communes gardées | [Berklee, Voice Leading Paradigms](https://online.berklee.edu/takenote/voice-leading-paradigms-for-harmony-in-music-composition/) |
| Nappes tenues et liées | [Sound on Sound](https://www.soundonsound.com/techniques/creating-using-synth-pad-sounds) |
| Deux accords mineurs, quatre mesures chacun | [Attack Magazine, Theory of Techno Pads](https://www.attackmagazine.com/technique/tutorials/the-theory-of-techno-pads-part-1) |

Les sources se contredisent sur plusieurs points : retour systématique après un saut ou vers le centre du registre, arche mélodique ou motif plat, boucle immuable ou nouveauté toutes les huit mesures. Le choix dépend donc de la manière du style. Aucune étude trouvée ne mesure les thèmes de techno ou de psytrance.
