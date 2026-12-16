# Choisir le son d’un titre

[Ouvrir București · deep dub](https://decarvalhoe.github.io/tripudium/?live=roDub) et cliquer sur **Sons** au-dessus de la partition. Sur un écran étroit, passer par **Agent → Sons**.

1. À l’arrêt, choisir une voix. Le bouton ▶ joue quelques notes ou frappes sur la sortie système. L’écoute est désactivée pendant le set.
2. Sur l’aperçu d’un nouveau set, **Appliquer au titre** garde les choix au démarrage de l’autopilote. Changer de niche crée un nouvel aperçu.
3. Pendant l’autopilote, sélectionner A ou B avant d’ouvrir **Sons**. Les changements entrent à la prochaine phrase de huit mesures et durent jusqu’à la fin de ce titre. Si le titre se termine trop tôt, choisir la platine qui arrive.
4. En manuel, **Écrire dans le code** prépare un brouillon. Cliquer sur **Évaluer** pour l’entendre. Valider les modifications en attente avant de rouvrir le sélecteur.

Les samples personnels de la platine gardent la priorité. Retirer le sample de la piste pour accéder aux autres instruments. La préécoute de référence d’une composition utilise son propre mix.

## Comparer des instruments sur le même motif

Copier ce fragment dans l’éditeur en mode manuel et l’évaluer. Remplacer `upright` par `velvet`, puis `zither` par `vibes`. Les notes, les départs, les effets, les noms de pistes et leurs affectations MIDI restent les mêmes.

```text
bpm 124
scale a dorian
swing .35
duck .46
kick "x*4" sound thud gain .86 decay .28
clap "~ x ~ x" sound solo gain .49 room .17
hat "~ x ~ x ~ o ~ x" sound sand gain .36
bass "~ 0 ~ 0 ~ ~ 2 ~" sound muted gain .7 gate .84
dub "~ [2,6,8] ~ ~" sound upright gain .72 cut 2700 room .24 delay .25
wood "~ ~ ~ [4 2]" sound zither gain .46 room .21
```

La commande `sound` est facultative. La supprimer restaure la synthèse de la voix. Le code d’une phrase enregistrée contient ses choix d’instruments.

| Famille de piste | Sons disponibles |
| --- | --- |
| Kick | `round` rond, `knock` sec, `thud` feutré, `soft` doux, `tight` court, `deep` profond, `slam` de crête, `ram` long saturé |
| Basse | `rubber` élastique, `muted` étouffée, `pulse` pulsée, `pure` sub tenu, `analog` analogique, `tide` dub, `knot` FM, `gravel` granuleuse, `surge` rumble montant, `growl` saturée |
| Percussions enregistrées | `claps` groupe, `solo` mains, `skin` caisse claire, `brush` charleston fermé, `loose` ouvert, `seed` petit shaker, `sand` grand shaker, `cabasa`, `cajon`, `bongo`, `tumba` congas, `tek` darbouka, `log` tambour à fente, `clave` claves |
| Percussions de synthèse | `tick` clic, `pop` bulle, `drip` goutte, `block` woodblock, `tok` bois grave, `tin` métal, `clink` verre, `flick` doigts, `grit` shaker, `stick` baguette, `palm` clap feutré, `dull` tom étouffé, `hiss` charleston analogique, `dust` poussière, `chick` charley de machine, `sizzle` charley ouvert, `ride`, `crash`, `crack` caisse claire de machine, `whoosh` souffle montant |
| Claviers enregistrés | `piano` piano à queue Kawai, `upright` piano droit Knight, `ep` piano FM et `clavi` Clavisynth du TX81Z |
| Lames et cordes | `vibes` vibraphone, `marimba`, `bala` balafon, `kalimba`, `zither` đàn tranh, `harp` harpe |
| Claviers et cordes de synthèse | `feltkeys` piano feutré, `rotor` orgue à cabine rotative, `silk` cordes frottées |
| Souffle et voix de synthèse | `reedpipe` anche de bois, `flugel` bugle voilé, `husk` voix de gorge |
| Attaques de synthèse | `cedar` lame de cèdre, `coil` lamelle FM, `fold` impulsion filtrée, `ceramique` céramique amortie |
| Matières vibrantes | `plate` plaque vibrante, `lpg` frappe optique, `swarm` essaim de phases, `pipes` tuyaux bouchés, et `steel` acier FM côté percussions |
| Voix de Peak Time | `unison` scies en unisson, `horn` cuivre analogique, `cuivre` cuivre feutré, `resopick` pincé résonant, `ensemble` cordes en mouvement, `dubstab` accord filtré, `ladder` acid |
| Synthèse mélodique | `velvet` orgue, `halo` cordes, `glass` attaque FM, `smoke` nappe, `bleep` bip modulaire, `tube` résonateur, `drum` peau accordée, `wurl` piano à anches, `vox` voix de synthèse, `cloud` nuage de grains, `wind` souffle accordé, `pizz` corde pincée, `jab` stab FM, `blade` scies empilées, `alarm` sirène |

Les voix de [Peak Time](peak-voix.md) suivent la durée écrite et la force des accents. Avec `sound ladder`, deux doubles croches consécutives peuvent se lier. Pour détacher les notes, ajouter `bend 0`. Un `bend` écrit à la main prend la priorité.

Les [matières vibrantes](recolte.md#cinq-instruments-de-plus) viennent du catalogue de fiches. `color` déplace le point de choc de `plate`, règle la brillance de `lpg` et de `steel`, et ouvre la bouche de `swarm`.

La première [étude Peak Time](peaktime.md#le-son) a aussi apporté treize instruments. `surge` gonfle vers la fin de la note selon `swell`, `whoosh` monte sur la durée de la note et `alarm` parcourt la distance donnée par `bend`.

Les percussions de synthèse acceptent `vary` : chaque frappe change un peu de hauteur, de durée, de brillance et de place. Les basses `pure`, `analog`, `tide`, `knot` et `gravel` glissent avec `bend`. [La salle, la matière de fond, la chaleur et la dérive](rominimal.md#dans-le-langage) s’écrivent en tête de programme.

## Comment le set évite les répétitions

Le [directeur artistique](identites.md) distingue le rôle de chaque piste. Le solo passe par la septième piste à New York et San Juan. À Croydon, le fond harmonique se trouve sur la septième. Les échantillons du DJ restent prioritaires. Les indications de jeu associées au son figurent dans le code de la phrase et se modifient à la main.

Le mode continu compare douze propositions à chacun des quatre titres précédents. Le choix tient compte des instruments, du couple accords et mélodie et de la forme. Le moteur compare aussi les attaques sur une grille de doubles croches. Il ignore le kick dans cette comparaison pour préserver le repère du danseur. Une nouvelle tonalité à elle seule ne rend pas le motif inédit. Un titre garde ses instruments pendant les variations.

Dans **București**, chaque titre part d’une [intention](rominimal.md) : une sensibilité parmi huit, un geste de basse, une signature, une salle et une stratégie d’évolution. Le choix du titre suivant compare ces intentions par le timbre mesuré de leurs instruments, et écarte un voisin de même sensibilité ou de même signature. Un piano peut détacher la note supérieure d’un accord. Une piste peut rester silencieuse pendant tout un titre. Les parties de synthèse spécialisées des autres niches conservent leurs propres techniques. Plusieurs niches partagent une palette.

## Banque locale

Les 162 prises proviennent de la [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e) sous CC0. Le [relevé des prises](timbres-sources.json) donne la révision, les chemins et empreintes Git, les hauteurs de référence et la position des prises dans la banque. La mention CC0 concerne les enregistrements.

Les prises sont raccourcies, recentrées en stéréo, ajustées en niveau et séparées par des silences. Le lecteur compense le décalage du décodeur et transpose la prise la plus proche. Le piano à queue, le piano FM et le vibraphone ont deux nuances. Les percussions alternent entre plusieurs frappes selon leur position dans la mesure.

Une deuxième banque ajoute 134 prises et 37 sons : vraie batterie, percussions du monde, métal frappé, voix, cordes, guitare, flûte, hautbois, saxophone et basses jouées. Toutes les sources sont déclarées CC0 par leur dépôt. Le [second relevé](timbres-sources-2.json) donne leur origine. `python3 -I outils/banque.py CACHE --ecrire` reconstruit cette banque à partir de révisions fixes.

Le fichier HTML autonome contient deux MP3 stéréo, de 2,27 et 1,43 Mo. Ils sont décodés une fois par page en mémoire, soit environ 44 et 31 Mo de données audio. Si le décodage échoue, les pistes concernées reprennent leur synthèse d’origine. Aucune banque distante ni clé API n’est nécessaire.

## Vérification

Avec Node, Chrome et `playwright-core`, lancer `node tests/timbres.cjs`. Le test rend les 136 sons, compare les mesures 49 à 56 de 24 titres de la même niche et contrôle un changement en lecture. `node outils/timbres.cjs` relève le niveau, le centre spectral et la durée de chaque son. Il vérifie aussi le brouillon manuel, les samples personnels et le repli sur la synthèse. Les indicateurs de répétition mesurent le placement des notes et les choix d’instruments. L’équilibre du mix se juge à l’écoute.
