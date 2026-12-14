# Composer en live coding

Ce guide réunit les procédés relevés dans la documentation, les bibliothèques et les récits de musiciens autour de Strudel et TidalCycles, et leur équivalent dans Tripudium. Recherche du 13 décembre 2026.

## Jouer un set continu

1. Dans **Composition → Code live**, ouvre **Scène**. [București · deep dub](https://decarvalhoe.github.io/tripudium/?live=roDub) ouvre directement cette vue à 124 BPM. La page reste silencieuse jusqu’à ton départ. Pour retrouver la sélection mémorisée, utilise [la scène sans niche imposée](https://decarvalhoe.github.io/tripudium/?live=1).
2. Sélectionne la niche, la direction musicale et la durée d’un titre. Essaie **128 mesures** pour laisser respirer les réponses et les transitions. Sauvegarde les programmes que tu veux garder. Au départ à froid, les deux platines vont recevoir des créations. Pendant une lecture de code, le tempo courant est conservé s’il reste à moins de 9 % du tempo de la niche. Termine d’abord un brouillon ou un set hybride en cours.
3. Clique sur **Autopilote**. Toutes les huit mesures, l’agent compare des versions des voix, mesure les attaques et les hauteurs, évite les répétitions récentes et écarte les versions trop chargées. Le thème peut revenir sur les accords d’un autre titre. Toutes les quatre créations, un nouveau motif prend le relais. Les deux platines suivent les transitions prévues pour le style. Les titres continuent de se renouveler tant que le transport tourne.
4. La ligne sous l’éditeur montre un extrait du code préparé avec la platine et la mesure d’entrée. La partition à droite suit les huit mesures du programme actif. Un trait de couleur repère une voix modifiée. Clique sur son nom pour atteindre le code. Désactive **Suivre** pour garder ta place. Sur petit écran, passe de **Code** à **Partition** pour voir les mêmes commandes.
5. Essaie **Espace** pour ménager des silences, **Pression** pour renforcer les relances ou **Récit** pour faire voyager le thème. **Aérer**, **Rappel** et **Relance** demandent une intervention sur la prochaine phrase disponible. Pendant un passage A/B, la transition reste prioritaire. Les commandes **−**, **+** et **Avancer** restent disponibles dans la bande de mix.
6. Un clic dans le code, **M** hors d’un champ de saisie ou **BEAT SYNC** te rend les deux platines. La lecture continue. Modifie et évalue une voix. Une fois la modification entendue, clique sur **Relancer** ou utilise **Maj + M** hors du champ de saisie. Quand le titre dominant est encore identifié, l’agent continue sur cette platine à la phrase suivante. Sinon, il introduit la suite sur l’autre platine.

### L’agent écoute les titres avant de les jouer

Dès l’ouverture de la scène, l’agent rend hors ligne quatre mesures de chaque titre à venir, en silence, et en relève une empreinte : timbre, attaques par bande, harmonie. Pour chaque nouveau titre, il écoute aussi jusqu’à cinq autres candidats du même tirage et garde celui qui sonne le plus loin de ce qui vient d’être joué. La liste du set peut donc changer une fois, quelques secondes après l’apparition d’un titre. Le titre suivant, déjà posé sur la platine silencieuse, ne change jamais une fois le set lancé, pas plus qu’un thème commandé à Claude ou un titre à moins de seize mesures de son entrée.

Tout se passe dans la page, sans réseau. Si l’écoute n’a pas fini à temps, le titre choisi sur le papier joue tel quel. Cela vaut pour les 45 niches. À București, la même écoute règle aussi le niveau du titre et la place de chaque piste face au kick : voir [le document de la niche](rominimal.md#niveaux-réglés-par-mesure).

**Agent → Exporter la phrase** conserve le code joué par la platine affichée. Le plan JSON exporte la fenêtre courante de quatre titres. Pour garder toutes les nuances d’une interprétation, enregistre la sortie avec **REC**. Pour changer de niche, quitte le set continu dans **Agent** puis sélectionne la suivante. Arrête le transport avant un grand écart de tempo.

### Thèmes proposés par Claude

L’agent local maintient l’horloge et décide du mix. Une fois le pont local lancé et le set en cours, ouvre **Agent → Voir les modèles**, choisis le modèle et le nombre maximal d’appels, puis **Demander à Claude**. Le pont envoie la consigne de niche et la partition générée d’un futur titre. La banque audio, les manuscrits de l’éditeur et les réglages matériels restent sur la machine.

Chaque proposition peut être facturée. Le plafond s’applique à chaque demande du DJ. Le moteur accepte seulement les accords et le motif d’une réponse compatible avec le style, la tonalité, le mode, la durée et le tempo. Il compile toutes les phrases du titre avant de l’intégrer. Une réponse à moins de seize mesures de l’entrée, une partition incorrecte ou une erreur du pont laissent le moteur local poursuivre le set. **Rester en local** ou une reprise manuelle annule les demandes restantes. Une requête déjà envoyée peut être facturée.

### Ripple et la projection

Dans le set continu, **Ripple** projette une onde sur chaque signe joué, selon la palette de la régie. Une préférence explicite dans les réglages VJ reste prioritaire. Utilise **Jamais** pour retirer le code de l’image. Pour écrire l’effet dans une partition, essaie `texte ripple .55`. Le bouton **Ripple** de la partition permet de basculer entre cet effet et la projection sans code. La partition de contrôle reste privée sur l’écran du DJ.

## Méthode

1. **Prépare des repères.** Beaucoup de live codeurs n’improvisent pas depuis une page vide. Ils gardent un état abouti par morceau et improvisent autour. Les six scènes servent à cela.
2. **Pose la pulsation, puis la basse.** Une ligne à la fois, évaluée dès qu’elle tient.
3. **Donne une harmonie commune avant d’ajouter des mélodies.** `chords` et `follow` évitent de réécrire chaque voix quand la progression change.
4. **Fais varier peu de choses.** Un motif reconnaissable avec un détail qui bouge tient plus longtemps qu’une suite de motifs nouveaux.
5. **Contrains le hasard.** Tire des rythmes ou des degrés dans une grille, puis fige le bon tirage.
6. **Retire avant d’ajouter.** Une voix coupée une mesure avant la reprise crée l’attente.
7. **Change au début d’un cycle.** Règle la quantification sur 4 ou 8 mesures pour une nouvelle section.

## Techniques

| Intention | Code | À savoir |
| --- | --- | --- |
| Varier sans perdre le motif | `chunk 4 ply` | L’effet parcourt la mesure en quatre passages |
| Annoncer une section | `every 8 roll` | Quatre coups montants au dernier temps |
| Humaniser un charleston | `"x?.2*16"` avec `rarely ply` | Reste dans la grille |
| Garder une trouvaille | `loop 2 5` | Répète les mesures 6 et 7, hasard compris |
| Chercher autre chose | `seed 4` | Tirage différent, reproductible |
| Faire se répondre une phrase | `off 1/8 2 .5` | Copie décalée, deux degrés plus haut |
| Remplir un motif troué | `echo 3 3/16 .55` | Notes répétées. `delay` agit sur le son |
| Boucles de longueurs différentes | `"{0 2 4}%4"` | Trois pas sur une grille de quatre |
| Imbriquer deux percussions | `"x(5,16)"` et `"x(-5,16)"` | La seconde joue les silences de la première |
| Rythmer une nappe | `struct "x(5,8)"` | Les notes restent, les attaques changent |
| Écrire une mélodie | `"x(7,16)" walk 0..9 loop 4` | Avance par petits pas puis se répète |
| Enchaîner les accords | `"x" follow` | Les notes restent dans la même octave |
| Faire chanter l’harmonie | `"0 1 2 3" follow` | Notes de l’accord, de la basse vers l’aigu |
| Arpéger | `arp updown 16` | Ou des rangs, comme `arp "0 2 1 3"` |
| Monter | `cut 300..4500/8:up` | Repart du bas au bout de huit mesures |
| Aérer | `mask "<x!7 ~>"` | Une mesure de silence sur huit |
| Basse psytrance | `bass "[~ 0 0 0]*4" psy .9` | Trois notes courtes entre les kicks |
| Grave techno | `rumble .6` | Une traîne respire sous le kick |
| Rave | `lead … hoover .8` | Scies désaccordées qui tombent |
| Faire parler une ligne FM | `squelch .7` | Le filtre s’ouvre et se ferme d’un pas à l’autre |
| Glisser une 303 | `bend "0 0 7 0"` | En demi-tons, un motif à part |
| Découper un sample | `hat "0 3 <5 7> 2" chop 8 fit 1` | Après chargement du son dans la tranche. Le motif donne les numéros de tranche |
| Jouer de l’image | `texte glitch 0..1/8:up` | Le code se déchire jusqu’à la reprise |
| Changer de salle | `space bois` | `studio`, `bois`, `plaque`, `ressort`, `cave`. En tête de programme |
| Poser une matière de fond | `grain vinyle .4` | `vinyle`, `bande`, `piece`, `pluie`, `atelier`. Retirer la ligne la coupe net |
| Réchauffer la batterie | `heat .3` | Une copie saturée du bus batterie |
| Laisser dériver les oscillateurs | `drift .3` | Le kick reste accordé |
| Creuser la basse sous le kick | `bass "~ 0 ~ 0" dip .6` | Indépendant du creux commun `duck` |
| Varier chaque frappe | `rim "x(5,16)" sound tok vary .8` | Hauteur, durée, brillance et place |
| Faire respirer le placement | `hat "x*16" sway 6` | En millisecondes. Les pistes qui le portent bougent ensemble |
| Salir comme un vieux sampler | `clap "~ x" crush .3` | La queue du son tombe sur moins de bits |
| Construire un morceau | `form "<A!8 B!8>"` avec `in B` | 26 sections au plus |

Les transformations s’appliquent dans l’ordre écrit. `off 1/8 2 every 4 rev` inverse aussi la copie. `every 4 rev off 1/8 2` copie la version inversée. `chance`, `arp`, `strum`, `mask` et `in` agissent toujours à la fin. `fast`, `slow` et `late` gardent leur comportement d’origine.

### Dub techno, 122 BPM

```text
bpm 122
scale f minor
chords "<Fm9 Dbmaj9>/4"
kick "x*4" dist .15
hat "[~ x]*4" gain .35 sometimes mute
rim "x(3,16,2)" gain .3 echo 3 3/16 .55 pan rand
bass "~ x? ~ x" follow cut 300
dub "~ x ~ ~" follow gain .55 delay .5 room .5 cut 500..1600/16:walk
```

### Électro brisée, 132 BPM

```text
bpm 132
scale e phrygian
form "<A!8 B!8 C!4>"
kick "x(<3 5>,8)" dist .25 in AB
snare "~ x ~ x" every 4 roll in AB
hat "[x*2 | x*3 | x*4]*4" gain .35 chunk 4 ply
acid "x(9,16)" walk 0..7 loop 2 3 cut 300..2600/8:up reso 12 in AB
fm "{0 3 7 4 1}%8" gain .4 jux rev delay .3 in BC
pad "<Em7 F^7>" gain .4 room .6 in C
```

## Ce que montrent les vidéos actuelles

Les tendances relevées en décembre 2026, et leur place ici :

| Tendance | Dans Tripudium |
| --- | --- |
| Code plein cadre, notes allumées en direct | `visu code`, `texte` et l’éditeur graphique |
| Curseurs dans le code | Clic sur une valeur |
| Clip vertical, caméra en haut et code en dessous | **Affichage du code → Clip vidéo** |
| « From scratch » chronométré | **Affichage du code → From Scratch** |
| Breaks redécoupés | `chop` et `fit` |
| Techno dure, rave, psytrance | [Les 34 niches](techno-psytrance.md), aussi dans **Session → Charger un brouillon**, modifiables ligne par ligne |

## Sources

| Source | Ce qu’on en retient |
| --- | --- |
| [Documentation de Strudel](https://strudel.cc/learn/getting-started/) | Notation, accumulation, conditions, hasard, voicings, polymètres |
| [Recettes de Strudel](https://strudel.cc/recipes/recipes/) | Arpèges, phasage, découpe de breaks, couches |
| [Référence de TidalCycles](https://tidalcycles.org/docs/) | Modèle des cycles, transitions, `chunk`, `off` |
| [Scripts de Switch Angel](https://github.com/switchangel/strudel-scripts) | Arrangement par blocs, portes rythmiques, boucles de hasard, roulements |
| [strudel-extensions](https://github.com/nobadag/strudel-extensions) | Sections nommées et reprise de phase entre parties |
| [synthdreamer](https://github.com/joemolomo/synthdreamer) | Codes d’intro, drop, break et sortie |
| [Morceaux d’eefano](https://github.com/eefano/strudel-songs-collection) | Usage réel. `pickRestart`, `voicing`, `struct` et `mask` y reviennent sans cesse |
| [Guide de co34pt](https://theseanco.github.io/howto_co34pt_liveCode/3-1-Rhythmic-Construction-For-Algorave-Sets/) | Hasard contraint, couches, rythmes euclidiens décalés, riffs |
| [Discussion TOPLAP sur la préparation](https://forum.toplap.org/t/what-aspects-of-your-live-coding-sets-do-you-prepare-in-advance-vs-code-on-the-fly/105) | États repères et improvisation autour |
| [How Live is Live Coding?](https://zenodo.org/records/6572777) | Pourquoi la plupart des sets partent de code préparé |
| [awesome-tidalcycles](https://github.com/tidalcycles/awesome-tidalcycles) | Outils, ports et banques de sons |

Strudel est sous licence AGPL et son projet refuse les contributions écrites par des agents. Aucun code de Strudel ni de ces bibliothèques n’est inclus ici. Les idées musicales ont été réécrites pour le langage de Tripudium.

### Outils associés

- [strudel.nvim](https://github.com/gruvw/strudel.nvim) pilote Strudel depuis Neovim.
- [Flok](https://github.com/munshkr/flok) permet de coder à plusieurs dans un navigateur.
- [Shabda](https://github.com/ilesinge/shabda) assemble des banques de sons à partir d’un mot.
- [Clean-Samples](https://github.com/tidalcycles/Clean-Samples) réunit des échantillons dont la provenance et la licence sont indiquées.
- [strdltn](https://github.com/alienmind/strdltn) et [strasbeat](https://github.com/Coriou/strasbeat) ajoutent à Strudel une interface proche d’un studio.

Ces outils ne se branchent pas sur Tripudium.

## Pas encore repris

- Placement libre des points de coupe. `chop` découpe un échantillon importé en parts égales.
- Édition à plusieurs.
- Modulation audio à haute vitesse et chaînes d’effets libres.
- Gammes microtonales.
- Lecture directe d’un programme Strudel ou Tidal. Les deux langages diffèrent.
