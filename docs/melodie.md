# Écriture mélodique commune à tous les styles

Ce guide décrit comment Tripudium écrit un thème, une nappe et une ligne répétée. Les règles vivent dans un seul module de `index.html`, `songCraft`. Les niches gardent leur gamme, leurs intervalles, leurs instruments et leur arrangement.

## Le problème mesuré

| Constat dans la version `0b12527` | Conséquence à l’écoute |
|---|---|
| La marche aléatoire puis les déplacements à chaque mesure brouillaient le dessin initial | L’indice de parenté rythmique entre phrases était de 0,41 dans le panel ci-dessous |
| Les lignes polymètres, errantes et 303 tiraient chaque note dans une réserve | Du mouvement sans direction |
| Les nappes rejouaient la même quinte à chaque mesure | Une pompe, pas une harmonie |
| Presque tous les timbres s’éteignaient en moins de 1,6 seconde, quelle que soit la longueur écrite | Aucune note ne pouvait porter un accord de quatre mesures |
| Les quatre accords étaient tirés au hasard | Pas de départ ni de retour |

## Les règles retenues

1. **Un motif court par titre.** Le moteur note 80 propositions. Il évalue la variété des hauteurs, l’ambitus, le retour après un saut, l’arrivée sur une note stable et la résolution des couleurs du mode. La graine répartit les départs et les rythmes avant la sélection.
2. **Répéter avant de varier.** La phrase de huit mesures suit un plan. Seule la fin du motif tourne.
3. **Finir une phrase.** Demi-cadence sur la quinte ou la seconde, cadence sur la tonique ou la tierce, dernière note allongée.
4. **Tenir, ne pas rejouer.** Une nappe est faite de voix indépendantes. Une note commune à deux accords reste liée, les autres bougent par petits pas. Si l’harmonie ne bouge pas, une seule voix intérieure se déplace et revient.
5. **Une figure brève pour Hypnotic.** La quinte et la tonique guident le motif. La nappe garde ses longues tenues sous le ping et recule quand il joue.
6. **Accorder les peaux.** Les toms jouent la tonique et sa quinte sur une figure fixe de deux mesures.
7. **Résoudre au bon endroit.** Les boucles et les lignes pivot privilégient une note proche de l’accord sur la dernière attaque de la phrase. En Goa et Raw Trance, une note de passage grave ne tire plus toute la ligne pivot vers le bas. La recherche porte sur les intervalles de la phrase entière.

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

Les nappes, cordes, orgues, voix, vents, leads et basses tiennent d’eux-mêmes une note longue quand la ligne n’a pas de `decay`. Les sons frappés ou pincés gardent leur extinction et ne tiennent que si `hold` est écrit. C’est aussi le cas des basses écrites avec une technique (`sub`, `motor`, `upright`, `organ`, `bajo`, `thumb`, `psy`, `rumble`) et de la voix de gorge `throat`, qui laisse toujours la fondamentale au grave. `hold 0` rend l’extinction naturelle. Les entrées et les sorties se croisent d’un accord au suivant.

### Nappes vivantes et intégrées

Une note tenue suit la partition pendant toute sa durée : `cut`, `gain` et `pan` sont relus environ trois fois par seconde. Avant, leur valeur était figée à l’attaque.

`alive` règle le mouvement propre au son, de 0 à 1, avec 0.6 par défaut. Chaque voix monte, descend, s’accorde et s’ouvre à son rythme, sur des cycles lents qui ne suivent pas la mesure. Deux harmoniques avancent et reculent tour à tour. `alive 0` donne une tenue immobile.

```text
haze "[7@6 6 ~, ~ 9@5 8 ~]" sound silk slow 8 cut 900..2400/8 alive .8 dip .35
```

Dans les partitions générées, une nappe grandit voix par voix après un silence, ne s’interrompt pas pour une seule mesure, se creuse sous la grosse caisse et recule quand le thème parle.

## Agents IA

Une proposition de thème passe par un contrôle mélodique. Si le motif est jugé faible, le moteur essaie des retouches locales sans avancer la première attaque, supprimer la dernière ni remplir les silences. Il contrôle les thèmes refusés avant et après retouche. À Peak Time, le signal et l’accord restent en plus sur la triade du moment. Les partitions collées ou écrites par le DJ ne passent pas par cette retouche.

Le bouton **Techniques** prépare une suggestion dans la consigne live ou dans l’idée de composition, sans envoi automatique. Le guide des modèles peut reprendre un repère si le plan du titre, la limite de 220 caractères et les instructions du DJ le permettent. Sur les cinq modes de phrasé, la génération des notes reste locale quand le pilote choisit uniquement des gestes.

## Vérifier

```bash
node outils/melodie.cjs index.html 4 5327
node outils/tenue.cjs index.html
node tests/melodie.cjs
node tests/direction-integree.cjs
node outils/ecoute-direction.cjs extraits avant.html hypnotic:4242:40 acidTek:731:48 goaTrance:5327:40 peakTek:918:48 roDub:18437:48
```

### Comparaison à graines identiques

Les chiffres comparent `0b12527` à cette intégration. Le banc écrit huit phrases par titre, quatre titres de 128 mesures par niche, sur les 45 niches qui disposent du directeur live. Cela donne 1 440 phrases par version. Les huit styles complémentaires sont contrôlés avec les tests de génération et de techniques. [Résultats détaillés](mesures-melodie.csv).

| Niche | Parenté rythmique | Intervalles de 1 à 4 demi-tons | Sauts au-delà de 7 demi-tons | Fin sur la triade |
| --- | ---: | ---: | ---: | ---: |
| Moyenne des 45 niches | 0,41 → 0,89 | 67 % → 73 % | 5 % → 2 % | 74 % → 84 % |
| Hypnotic | 0,19 → 0,90 | 84 % → 95 % | 6 % → 0 % | 86 % → 75 % |
| Acid Techno | 0,37 → 0,90 | 69 % → 70 % | 2 % → 3 % | 82 % → 96 % |
| Goa Trance | 0,47 → 1,00 | 58 % → 65 % | 2 % → 2 % | 64 % → 100 % |
| Raw Trance | 0,42 → 1,00 | 52 % → 71 % | 2 % → 2 % | 89 % → 96 % |
| Zenon | 0,38 → 0,94 | 72 % → 65 % | 1 % → 0 % | 64 % → 86 % |
| București | 0,22 → 0,29 | 67 % → 62 % | 3 % → 2 % | 60 % → 50 % |
| Peak Time | 0,70 → 0,52 | 67 % → 69 % | 1 % → 0 % | 100 % → 100 % |

La parenté est le meilleur recouvrement de positions d’attaques entre une mesure active et la première phrase, calculé par indice de Jaccard puis moyenné. Le calcul ignore la hauteur et ne mesure pas la ressemblance entre deux titres. Les intervalles excluent les répétitions d’une même hauteur. La colonne finale compte les phrases où la dernière attaque du soliste appartient à la triade du moment, y compris les notes ajoutées par des effets écrits. Un renversement, une septième voulue ou une réponse retardée peuvent faire baisser ce chiffre. Les colonnes sont des moyennes par niche, arrondies.

**Points à écouter.** Les mélodies de Goa et Raw Trance ont une pulsation très régulière. Leur parenté rythmique atteint le maximum sur ces graines. Hypnotic et București finissent moins souvent sur la triade que dans la référence. Peak Time a gardé son signal et son contrôle des superpositions. Son indice rythmique recule. Ce passage n’établit donc aucune amélioration générale de Peak Time.

### București et Peak Time sous les règles communes

Le tableau ci-dessus date d’avant ce changement. Un second banc compare `d9c0c98` à la version actuelle, sur huit titres par style, aux mêmes graines. Ses définitions diffèrent légèrement : les deux tableaux ne se comparent pas entre eux.

| Style | Intervalles conjoints | Grands sauts | Fin stable | Durée moyenne d’une note de nappe |
| --- | ---: | ---: | ---: | ---: |
| București | 56 % → 73 % | 8 % → 7 % | 51 % → 79 % | 1,00 → 2,22 mesures |
| Peak Time | 57 % → 68 % | 0 % → 0 % | 100 % → 100 % | non mesurée |

Le test comparatif utilise la même graine, le même tempo et les mêmes huit mesures pour chaque paire. Le lecteur applique −20 LUFS aux deux rendus. Le master du studio conserve son niveau normal. Il s’agit de compositions générées pour ce contrôle et non d’extraits des références de la bibliothèque.


Ces mesures décrivent la construction. Une ressemblance élevée peut aussi signaler trop de répétition. Le test décisif reste l’écoute au même niveau.

## Sources

Les cycles décalés du repère Hypnotic s’appuient sur les [séquences de Studio Brootle](https://www.studiobrootle.com/tips-for-techno-sequences/). La 303 prend en compte [l’accumulation décrite par Robin Whittle](https://www.firstpr.com.au/rwi/dfish/303-unique.html). Tripudium l’approxime sur les trois doubles croches précédentes de la mesure. La variante 2-step est documentée par [Attack](https://www.attackmagazine.com/technique/beat-dissected/uk-garage/).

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
