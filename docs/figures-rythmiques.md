# Faire varier la batterie sans perdre le pas

Une danse repose autant sur le retour prévisible d’un appui que sur la surprise qui le précède. On peut l’entendre sans toucher à la basse. Dans [Goa H](https://decarvalhoe.github.io/tripudium/?ecoute=goaTrance&edition=H), prendre pour repères les mesures **60 et 108 de Third Serpent**, comptées depuis le début du titre. Le charleston et la basse y passent déjà ensemble en triolets. Une caisse remplace un des accents attendus. Les deux fins divergent. Ces mesures restent telles qu’elles étaient dans la partition de référence.

## Comparer dans le studio

- [Édition de référence](https://decarvalhoe.github.io/tripudium/?ecoute=goaTrance&edition=H) ou [même set enrichi](https://decarvalhoe.github.io/tripudium/?ecoute=goaTrance&edition=H&groove=1). Dans **Set live**, sélectionner Psytrance Goa puis **Goa H · 6 titres**. Le plan est aussi dans [sets/Goa-H-140.json](../sets/Goa-H-140.json). Les six titres font 128 mesures chacun. Les cinq passages de relais de 16 mesures laissent 688 mesures de musique à 140 BPM.
- **Batterie → Partition** suit la recette. Les nouvelles compositions peuvent avoir deux ou trois mesures variées. Les six prises de référence conservent leur arrangement. **Plus de figures** ouvre cinq endroits possibles par titre. **Sans ajout** coupe l’intervention automatique. Les notes écrites à la main et les triolets d’origine restent en place.
- **Rythme IA** charge les modèles du relais Ollama. Choisir un modèle, puis **Écrire la batterie** avant de lancer la lecture. Tripudium cherche trois endroits qui respirent dans chaque titre. Le modèle reçoit le style et des possibilités par phrase. Il propose les gestes. Le studio vérifie chaque placement et conserve au plus trois gestes distincts. Survoler le titre dans le graphique pour lire les mesures. **Plan JSON** emporte les choix utilisables sans IA. Changer le réglage Batterie remplace cette sélection sur tout le plan. Exporter avant de comparer.
- En **code live continu**, ouvrir **Agent → IA locale**, charger les modèles et cocher **Batterie seule**. La prochaine planification Ollama porte sur la batterie. Les autres lignes suivent leur partition et le DJ peut toujours intervenir. Les demandes précédentes en attente sont annulées. Le relais *src/ollama.cjs* doit être à jour. L’option reste cachée avec un ancien relais.
- Les 45 niches et les huit styles généraux utilisent le même langage et peuvent figurer dans un plan préparé par Ollama. La direction continue garde ses 45 profils de niche. Les échantillons Ableton restent sur le poste qui les fournit. La version en ligne peut jouer avec ses propres timbres.

## Ce que l’on cherche à entendre

| Travail | Apport des références | Règle de composition dans Tripudium |
| --- | --- | --- |
| Anticipation | Dans les breaks étudiés par [Witek et al.](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0094446), l’envie de bouger culmine pour une syncope intermédiaire. Les [résultats sur la polyphonie](https://online.ucpress.edu/mp/article/39/5/503/182325/Syncopation-and-Groove-in-Polyphonic-MusicPatterns) invitent à distinguer le rôle des voix. | Conserver des points de repère. Poser une levée timide avant la frappe attendue et laisser la réplique arriver. La quantité de notes seule ne prédit pas le groove. |
| Espace | La [batterie linéaire](https://makingmusic.ableton.com/programming-beats-2-linear-drumming) et le [dialogue mélodique](https://makingmusic.ableton.com/linear-rhythm-in-melodies) demandent quelle voix occupe déjà le temps. | Le charleston peut répondre au clap un seizième plus tard si le créneau est libre. Supprimer une attaque est aussi une variation. |
| Temps et timbre | Les [expériences sur le microplacement](https://online.ucpress.edu/mp/article-abstract/30/5/497/62581/The-Effect-of-Microtiming-Deviations-on-the?redirectedFrom=fulltext) ne justifient pas de décaler au hasard toutes les voix. Live distingue [intensité et placement](https://www.ableton.com/en/live-manual/12/using-grooves/). [Le travail du swing](https://www.ableton.com/en/blog/get-swing-drum-programming-tips/) dépend de la subdivision. | Les accents changent de poids sans déplacer la grille. Le flam est un geste intentionnel de 19 ms. Garder les contretemps en place, notamment en Goa. |
| House et garage | Dans [Organic House](https://www.attackmagazine.com/technique/beat-dissected/organic-house/), le haut du spectre et la seconde mesure enrichissent une assise simple. Le [two-step](https://www.musicradar.com/how-to/uk-garage-tutorial) laisse des trous au kick. Les [notes fantômes](https://www.musicradar.com/tuition/tech/how-to-add-groove-and-pace-to-a-beat-using-ghost-notes-625526) épaississent les appuis. | Laisser respirer la fin du charleston, jouer une réponse faible à la caisse ou lever le kick quand le grave le permet. Comparer à niveau constant. |
| Techno, break et jungle | [Broken techno](https://www.attackmagazine.com/technique/beat-dissected/skippy-broken-techno/), [jungle et DnB](https://www.musicradar.com/how-to/program-6-different-jungle-6-dnb-grooves), [découpe d’un break](https://www.attackmagazine.com/technique/beat-dissected/slicing-breakbeats-like-nia-archives/) et [halftime](https://www.attackmagazine.com/technique/beat-dissected/halftime-drops-in-the-style-of-nikki-nair/) redistribuent les appuis. | Tester l’omission du dernier kick et la reprise sur le un. Garder la caisse comme repère dans les rythmes cassés. Éviter la suppression automatique du kick en Peak Time. |
| Accents croisés | [Afriqua](https://www.ableton.com/en/blog/afriqua-presents-principles-of-black-music-polyrhythms/) donne des exemples de plusieurs groupements sur une pulsation partagée. Dans l’[amapiano](https://www.native-instruments.com/blogs/blog/amapiano-music), les couches de shaker jouent des rôles différents. | Répartir les poids 3 + 3 + 2 sur huit croches. Garder les attaques d’un ostinato ternaire déjà posé. Une réponse des mains est possible sans ajouter une autre boucle. |
| Résolution | Le [charleston à résolutions mixtes](https://www.musicradar.com/how-to/how-to-program-mixed-resolution-trap-style-hi-hat-patterns), les [outils de tuplets](https://www.ableton.com/en/live-manual/12/midi-tools/) et le [phrasé psy](https://www.eclipmusic.com/post/advanced-progressive-psytrance-groove) offrent plusieurs échelles de variation. | Subdiviser un seul contretemps en trois, puis revenir à la pulsation. Pour une pente, faire décroître deux groupes successifs. Éviter la rafale rapide au-dessus de 165 BPM. |
| Forme | Un [événement unique](https://makingmusic.ableton.com/unique-events) peut signaler une section. Le [retrait d’une frappe](https://www.musicradar.com/tuition/tech/10-steps-to-more-effective-transitions-605656) peut rendre l’entrée suivante plus nette. [Strudel](https://strudel.cc/learn/conditional-modifiers/) et [TidalCycles](https://tidalcycles.org/docs/reference/conditions/) adressent des cycles précis. | Écrire la figure dans la mesure visée, sur une seule ligne. Le live, le plan exporté et l’Atelier peuvent retrouver l’intention. Les fondus restent au mixeur. |

Ces sources donnent des hypothèses d’écoute. Les durées, coefficients, limites de tempo et préférences de style sont des choix de Tripudium. Ils ne constituent pas des seuils psychoacoustiques universels.

## Partir d’un exemple de huit mesures

```text
bpm 140
kick "x*4" figure 7:shade
clap "~ x ~ x" figure 3:pickup
hat "[~ x]*4" figure 4:slope
```

Le premier chiffre désigne la mesure dans le bloc de huit. Si on boucle ce bloc, la figure revient au même endroit. Sur une piste générée, le bloc suivant a son propre texte. Pour comparer, supprimer le fragment `figure 4:slope` puis réévaluer. Ne garder qu’une figure par ligne.

| Voix | Gestes disponibles |
| --- | --- |
| Kick | `shade` allège un appui intérieur. `gap` suspend la dernière frappe. `lift` cherche une place libre à la dernière croche, grave compris. |
| Clap, caisse, rim | `ghost` pose un écho faible. `pickup` précède l’appui. `flam` rapproche deux attaques, la première discrète. |
| Charlestons | `air` laisse le dernier temps vide. `relay` répond à la caisse. `wave` redistribue les accents. `roll` ajoute une double attaque. `cascade` descend en trois coups. `slope` reprend la pente sur deux temps. |
| Conga, tom, cloche | `hands` place jusqu’à trois réponses dans les espaces libres. |
| Mélodie, hors mode Batterie seule | `answer`, `arch` et `release` changent la courbe entre deux notes d’ancrage. `weave` ménage les silences du dialogue avec l’acide. Le choix des degrés et des instruments reste propre à la partition. |

**Trois choses qu’on peut confondre à l’oreille.** À 140 BPM, trois coups dans un temps sont espacés d’environ 143 ms. Trois coups dans sa seconde moitié sont espacés de 71 ms. Les accents 3 + 3 + 2, eux, ne quittent jamais la grille des croches. Dans la nouvelle pente, si le motif démarre en contretemps, les accents restent sur ces contretemps. Le moteur évite de rejouer à l’identique le dialogue de basse de Third Serpent quand la basse d’un autre titre est différente.

## Agent, relecture et contrôle

```js
const vocabulaire = TripudiumLive.request({op:'language.schema'}).figures
const essai = TripudiumLive.request({
  op:'title.compose', style:'goaTrance', planSeed:38191,
  slot:1, phrase:5, figure:'shade', bar:3
})
```

Le résultat est une proposition de partition. Un refus de placement garde la source intacte. Pour reprendre un titre existant, envoyer `recipe` avec `phrase` et omettre les paramètres de génération du titre. Un plan peut conserver `figures` sous la forme `[[6,6,"cascade"],[7,6,"relay"]]`. Les deux nombres sont la phrase et la mesure, comptées depuis un. Le premier geste tombe donc à la mesure 46 du titre.

L’automatisation exclut les prises Live importées et les relais du plan. Elle tient compte des marques Garder et des corrections appliquées. Une figure incompatible peut être écartée. Une proposition déjà présente reste en un seul exemplaire. En préparation locale, une décision incompatible avec la phrase proposée peut être déplacée vers une autre des trois phrases disponibles. Le plan enregistre l’emplacement effectivement retenu. Aucun appel au modèle n’est nécessaire pour le relire.

### Vérifier la musique

- `node tests/figures.cjs --long` parcourt les 53 styles sur 64, 128 et 256 mesures et vérifie les variantes de Goa H. Les mesures de référence sont testées dans les deux versions.
- `node tests/goa-percussions.cjs` et `node tests/goa-temps.cjs` contrôlent les contretemps et le jeu entre les lignes.
- `node tests/figures-ollama.cjs nom-du-modèle` demande des propositions à un Ollama déjà installé, avec des partitions de test. Ne nécessite aucun abonnement.
- Pour une écoute critique, garder les mêmes sons, comparer huit mesures avant et après le geste, puis écouter la reprise. Noter séparément dans l’Atelier le placement, la dynamique et l’envie de retrouver le motif. Ces contrôles musicaux restent à faire à l’oreille.
