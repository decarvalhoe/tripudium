# Goa · écrire la caisse et le charleston ensemble

[Ouvrir un nouveau set Goa](https://decarvalhoe.github.io/tripudium/?live=goaTrance) · [Charger ses propres instruments](instruments-goa.md)

Dans **Composition**, écoute huit mesures de **Retour** ou de **Sommet**. Coupe `hat` et repère la réponse de la caisse sur `clap`. Remets `hat`, coupe `clap`, puis remets les deux avec le kick et la basse. Le contretemps doit rester perceptible quand une frappe disparaît. Si tu entends une deuxième batterie après avoir coupé les deux lignes, cherche une boucle `top` ou une autre platine en cours de fondu.

## Ce que la graine choisit

| Profil | Ligne `clap` | Ligne `hat` | Geste à écouter |
| --- | --- | --- | --- |
| Appel des vents | Clap feutré | Charleston fermé | La caisse laisse une fin de mesure à la réponse. |
| Cordes sèches | Claps de groupe | Petit shaker | Le shaker marque les contretemps et glisse une note douce avant ou après certains appuis. |
| Orbite analogique | Caisse claire de machine | Shaker de synthèse | Les contretemps restent lisibles entre les petites frappes. |
| Corde grave | Tom étouffé | Grand shaker | Un appui au troisième temps donne une impression de demi-tempo. |
| Contrechant | Clap feutré | Œuf shaker | Les appels courts du shaker laissent passer la réponse de la caisse. |
| Arpège en miroir | Mains | Cabasa | Deux réponses inversent la place de l’accent et de la levée. |

La colonne des sons décrit le kit interne. Une banque locale peut substituer ses propres sons et le choix explicite du DJ garde la priorité. Un charleston fermé très court ne s’allonge pas au-delà du fichier disponible.

Chaque profil possède quatre cellules de deux lignes. La graine choisit une des cinq façons de les enchaîner. Dans une phrase de huit mesures, le premier appel revient, sa réponse se déplace et la fin laisse de la place à la reprise. La section, le passage, l’énergie et la variation influencent le nombre de frappes douces et les accents. Le début d’un set et sa sortie restent légers. Certains breaks gardent le silence sur les deux lignes.

## Où tombe le charleston

Compte « un et deux et trois et quatre et ». Sur une mesure binaire, un `x` de charleston tombe sur un « et ». Dans la grille interne à seize pas numérotés depuis zéro, ce sont les positions 2, 6, 10 et 14. À 140 BPM, le milieu d’un temps arrive environ 214 ms après le kick. Confondre la deuxième double croche avec ce milieu fait arriver la frappe 107 ms trop tôt.

Le générateur peut laisser des contretemps vides. Chaque petite frappe `o` accompagne un appui dans le même temps et un seul ornement peut l’entourer. Après un trou, le charleston revient sur son appui avant de jouer une levée. La régie n’ajoute plus de retard automatique à cette ligne Goa. Les réglages explicites du musicien restent disponibles.

L’exception prévue est le passage où la basse joue en triolets. Le charleston passe alors lui aussi en trois et s’efface si la caisse prend le premier tiers. Pour vérifier le placement, isole kick, basse et charleston, puis remets la caisse. Une attaque absente sur les trois pistes au retour peut aussi être un silence écrit pour laisser entrer le soliste.

## Modifier le jeu pendant le live

- Pour éclaircir la pièce, transforme un `x` de la ligne `hat` en `o` ou en `~`. Dans le moteur audio, `o` multiplie le gain de frappe par 0,35 et peut déclencher une autre zone de vélocité.
- Pour arrêter le tintement d’une frappe sans éteindre toute la mesure, baisse une valeur du `cut` de la ligne. Avec quatre valeurs dans les crochets, chacune couvre un temps. Par exemple, `cut "[8600 6100 7400 8200]"` assombrit le deuxième temps.
- Pour ouvrir brièvement la fin, essaie `decay "[0.045 0.06 0.04 0.085]"`. Les valeurs sont exprimées en secondes. Écoute ensuite avec le thème et l’acide. Une durée trop longue peut masquer leur attaque.
- Pour alléger la caisse tout en gardant le geste, change un seul `x` en `o` dans sa réponse. Le réglage `gain` entre chevrons peut aussi donner un niveau différent à chaque mesure.
- Si une boucle importée joue déjà les doubles croches, choisis quel instrument les porte. Les nouvelles partitions Goa n’ajoutent plus systématiquement la boucle `roulis` ni une doublure de charleston `serre`. Les anciennes partitions enregistrées conservent leur texte. Régénère depuis la graine pour obtenir le nouveau jeu.

## Références et décisions de production

Les idées ci-dessous ont guidé les essais. Les motifs, les choix de sons, les fréquences et les durées sont des réglages propres à Tripudium. Les descriptions publiques de cours servent de repères. Aucun extrait sonore de ces ressources n’est intégré.

| Question de travail | Ressources et mise en pratique |
| --- | --- |
| Qu’est-ce qui reste quand le kick et la basse sont déjà en place ? | [E-Clip sur le groove psytrance](https://www.eclipmusic.com/post/advanced-progressive-psytrance-groove) et [sa méthode de départ](https://www.eclipmusic.com/post/psytrance-track-from-scratch) invitent à juger le mouvement de l’ensemble. Le test reprend le même couple kick et basse et change les deux mains. |
| Faut-il souligner chaque deuxième et quatrième temps ? | [Bonedo, atelier psytrance](https://www.bonedo.de/artikel/psytrance-produzieren-workshop-1-kick-bass-percussion/) distingue le rôle de la caisse principale et celui des frappes de groove. Les réponses avancées, retardées ou absentes s’inscrivent dans la même ligne modifiable. |
| Comment garder le relief du style pendant les transitions ? | [Psychedelic Island, percussions](https://psychedelicisland.com/en/articles/the-importance-of-percussion-in-psytrance) et [analyse des morceaux classiques](https://psychedelicisland.com/en/articles/deconstructing-classic-psytrance-tracks-for-learning) proposent une écoute par couches et par sections. Les durées et les trous changent entre la montée, le break et le sommet. |
| Comment déceler les doublons ? | Le [cours de Bluffmunkey chez Sonic Academy](https://www.sonicacademy.com/courses/trance-percussion) décrit séparément hats, shakers, claps et boucle. Examiner les quatre dans Tripudium fait apparaître le rôle de la boucle de fond et du second charleston. |
| Qui frappe quand ? | [Ableton, jeu linéaire](https://makingmusic.ableton.com/programming-beats-2-linear-drumming) donne le principe d’alternance. Dans Goa, la caisse et le charleston se partagent les attaques. Le kick peut continuer sous les deux. Le même principe vaut sur le premier tiers de chaque temps pendant le passage ternaire. |
| Comment faire bouger un shaker ? | [Attack, Organic Shaker](https://www.attackmagazine.com/technique/beat-dissected/organic-shaker/) insiste sur les écarts de vélocité. [Attack, Organic House](https://www.attackmagazine.com/technique/beat-dissected/organic-house/) montre comment des frappes douces animent un seul son. Les accents forts, les retours faibles et les silences ont ici des positions écrites. |
| Comment articuler une réponse syncopée ? | [Attack, Skippy Broken Techno](https://www.attackmagazine.com/technique/beat-dissected/skippy-broken-techno/) distingue plusieurs rôles de frappe. [MusicRadar, notes fantômes et relances](https://www.musicradar.com/tutorials/music-production-tutorials/midi-drums-program-drum-week) et [EDMProd, ghost hats](https://www.edmprod.com/5-drum-tricks/) suggèrent des réponses en retrait que l’on peut retirer et remettre à l’oreille. |
| Comment varier le toucher en gardant le calage ? | Le [manuel des grooves de Live](https://www.ableton.com/en/manual/using-grooves/) sépare déplacement temporel et vélocité. [Les exemples d’Ableton](https://www.ableton.com/en/blog/get-swing-drum-programming-tips/) et [MusicRadar sur la variation](https://www.musicradar.com/tuition/tech/how-to-program-realistic-drum-parts-humanising-and-variation-607733) motivent les changements de timbre et d’appui. La nouvelle paire ne déplace pas la grille générale. |
| Comment garder de l’air sans dureté ? | [iZotope sur les charlestons](https://izotope.com/community/blog/how-to-mix-hi-hats) traite les transitoires, la durée et les résonances. [MusicRadar sur la synthèse par bruit](https://www.musicradar.com/tuition/tech/how-to-synthesize-drums-with-noise-in-massive-611384) montre le rôle des filtres et des enveloppes courtes. Le kit interne privilégie des sources moins métalliques et la ligne pilote sa propre brillance. |

## Vérification du générateur

`goaScore.hands` écrit les notes et les réglages dans la partition. Le choix silencieux des gestes du titre garde une grille de référence indépendante des nouvelles frappes. Escamoter une note de charleston ne doit pas faire choisir une autre mélodie au pilote.

- `node tests/goa-percussions.cjs` couvre les six profils, cinq ordres de jeu, la pause de fin de phrase, le passage ternaire, les choix du DJ et les rendus natifs dans Web Audio.
- `node tests/goa-temps.cjs --long` contrôle les entrées du thème et les réponses de l’acide dans les sets automatiques.
- `node tests/goa-bibliotheques.cjs` vérifie le choix et la persistance d’instruments locaux avec des fichiers de test.

Pour une comparaison à l’oreille, aligne d’abord le volume perçu des deux extraits et bascule au même instant. Une baisse d’énergie dans les aigus renseigne sur l’équilibre du mix. Elle ne suffit pas à juger du groove.
