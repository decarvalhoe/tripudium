# Techniques algorave

Ce guide réunit les gestes des meilleurs live codeurs et leur équivalent dans Tripudium. Recherche du 16 décembre 2026 : code publié, entretiens, articles scientifiques, documentation de Strudel et de TidalCycles. DJ_Dave a été étudiée en premier.

Chaque geste renvoie à la page lue. La colonne **État** dit où il en est chez nous :

- **là** : le moteur le faisait déjà ;
- **ajouté** : écrit à la suite de cette recherche ;
- **à faire** : absent.

## Les dix gestes qui changent le plus

| N° | Geste | Pourquoi | À écrire | État |
| --- | --- | --- | --- | --- |
| 1 | **Faire revenir une voix avant le groupe.** Au retour, une voix seule prend le premier temps. Le groupe tombe sur le deuxième. | Deux sources sans lien le décrivent : la mesure 40 de « Fail-safe » et le titre le plus efficace d’une [étude sur 24 auditeurs](https://eprints.whiterose.ac.uk/145911/1/Solberg%26Dibben2019.pdf) | `kick "x*4" mask "<[~ x x x] x!7>"` | ajouté, aussi dans l’autopilote |
| 2 | **Arranger au filtre, par marches.** Les boucles ne changent pas. Seul le couvercle monte : 500, 1 000, 2 500, 5 000 Hz, puis ouvert. | On reconnaît la phrase et on l’entend s’approcher | `veil "<500!4 1000!4 2500!4 5000!4>"` | ajouté, aussi dans l’autopilote |
| 3 | **Ne jamais ouvrir deux fois le même vide.** Un temps, une demi-mesure, une mesure sans kick, batterie puis basse. | Un vide qui se répète s’annonce et ne surprend plus | `kick "x*4" mask "<x!7 [x x ~ ~]>"` | ajouté dans l’autopilote |
| 4 | **Donner à chaque voix son propre silence.** Une mesure vide toutes les 22, 33 ou 44 mesures, sur des périodes qui ne se rencontrent pas. | C’est le remède le moins cher au set où tout entre et rien ne sort ([Kindohm](https://blog.kindohm.com/posts/2026-08-29/transmission-2026-08-28-21-12-46/)) | `hat "x*16" mask "<x!21 ~>"` | ajouté, aussi dans l’autopilote |
| 5 | **Garder un rythme et jouer toutes ses densités.** Moins dense, deux notes voisines fusionnent. Plus dense, un vide se coupe en deux. | Les niveaux restent parents, donc rien ne saute à l’oreille ([Renick Bell](http://lac.linuxaudio.org/2013/papers/49.pdf)) | `rim "x(5,16)" dense .2..0.9/16:up` | ajouté |
| 6 | **Geler un bon hasard.** Tirer, écouter, puis boucler le tirage qui plaît. | Le hasard propose, l’artiste choisit. DJ_Dave boucle une mesure et change de tirage toutes les deux | `lead "x(7,16)" alea 0..5 loop 1 4` | là |
| 7 | **Hacher une nappe avec une porte rythmique.** | Une seule note tenue devient un rythme ([fil Tidal](https://uzu.lurk.org/t/how-to-implement-a-trancegate-control-pattern-in-tidalcycles/5966)) | `pad "[0,2,4]" struct "x?.35*16" fill .7 loop 2 8` | ajouté |
| 8 | **Basculer une section d’un seul bloc.** Deux voix changent et quatre se taisent au même instant. | Retirer autant qu’on ajoute ([ghostchamb3r](https://tidalcycles.org/blog/blog_topic_ghostchamb3r)) | `form "<A!8 B!8>"` puis `in B` | là |
| 9 | **Resserrer la boucle avant le retour.** | DJ_Dave passe de huit mesures à une demi-mesure | `every 8 lock` | là |
| 10 | **Deux mesures sans, deux mesures avec.** Charley et percussions se retirent sous le couplet. | La voix principale a la place de parler | `hat "[~ x]*4" mask "<~ ~ x x>"` | là |

## DJ_Dave

Sarah Davis, dite DJ_Dave, joue avec [Strudel](https://strudel.cc/) depuis 2024 environ, et jouait avec Sonic Pi avant. Son album *Hardcore Software* est sorti en octobre 2026 chez Mad Decent, avec trois interludes de Switch Angel, Lil Data et c_robo_ ([Bandcamp](https://djdave.bandcamp.com/album/hardcore-software)).

### Ses conditions

DJ_Dave a publié le [code complet de « Fail-safe »](https://github.com/algorave-dave/Fail-safe) sous licence CC BY-NC-SA 4.0 et demande de ne pas y employer l’IA. Ce guide décrit donc des procédés et des durées. Aucune ligne de son code, aucune de ses mélodies et aucun de ses sons n’est dans Tripudium.

### La forme de « Fail-safe »

140 BPM, 120 mesures, douze boucles qui ne sont jamais réécrites. Une grille donne à chaque voix, par bloc, l’un de ces états : muette, ouverte, ou fermée à une hauteur de filtre.

| Mesures | Section | Ce qui se passe |
| --- | --- | --- |
| 0 à 8 | Introduction | Mélodie à 200 puis 1 000 Hz, basse à 200 puis 500 Hz, aucun kick. Une demi-mesure presque vide à la fin |
| 8 à 24 | Premier retour | Toute la batterie, basse ouverte. **La mélodie disparaît.** Kick retiré à la mesure 23 |
| 24 à 40 | Couplet | Voix, kick, basse refermée à 500 Hz. Charleys deux mesures sans, deux mesures avec |
| 40 à 56 | Second couplet | **Un temps de vide, puis tout entre.** Basse à 5 000 Hz. Kick retiré à la mesure 55 |
| 56 à 80 | Break | 24 mesures sans kick. Chaque voix monte ses marches. Les percussions se taisent à 79, la basse à 79,5 |
| 80 à 112 | Second retour | Deux fois plus long que le premier, avec les découpes de voix puis le chœur en renfort |
| 112 à 120 | Sortie | Percussion et basse refermées à 2 500 Hz |

Trois choses à retenir. Ce qui distingue deux sections est la coupure du filtre, pas les notes. Le thème de l’introduction n’est pas rejoué au retour. Les vides prennent cinq formes (mesures 7, 23, 40, 79 et 95), et jamais la même deux fois de suite.

### Sa manière de travailler

| Geste | Détail | Dans Tripudium | État |
| --- | --- | --- | --- |
| Un nombre change toute la rythmique | Un index choisit à la fois le dessin du kick et le creux des autres pistes : muet, quatre temps, motif cassé, Jersey club ([vidéo](https://www.youtube.com/watch?v=1O7-sSwH-0U)) | Le creux suit toujours le kick écrit : `kick "<[x*4]!8 [x ~@3 x ~@3 x ~ ~ x ~ ~ x ~]!8>"` | là |
| Une macro d’énergie | Un curseur ouvre presque toutes les voix. Une couche décalée s’ouvre plus tard ([image](https://www.youtube.com/watch?v=kF6FUG9Lz_I)) | `veil` sur chaque voix, avec des valeurs différentes | à faire en un seul curseur |
| Des effets globaux lus en rythme | Filtre, bits et réverbération suivent la souris, mais lus 3, 4 ou 8 fois par mesure. Le geste tombe sur la grille ([Beatport Live](https://www.youtube.com/watch?v=t9EWqVuI1nc)) | | à faire |
| Des couches déjà écrites, éteintes | Ajouter une voix revient à retirer deux barres obliques ([vidéo](https://www.youtube.com/watch?v=W24pteoigXk)) | Un tiret bas coupe la voix : `_hat "x*16"` | là |
| Le même morceau deux fois | Une version arrangée et une version en boucles libres, dans le même fichier | **Arranger** et l’éditeur, sur deux platines | là |
| Des octaves empilées | Tout riff est doublé une octave plus bas. La basse saute à l’octave une fois sur quatre | `bass "[0,7]*8" rarely up` | là |
| Un arpège de six notes sur seize pas | Il se décale en permanence. L’accord change toutes les deux mesures ([vidéo](https://www.youtube.com/watch?v=ZCcpWzhekEY)) | `pluck "{0 2 4 7 4 2}%16"` | là |
| Enregistrer longtemps, choisir après | Chaque boucle est jouée plus longtemps que nécessaire, puis les meilleurs tirages sont gardés ([vidéo](https://www.youtube.com/watch?v=xAAbQMW0dFk)) | **Prises** | là |
| Ouvrir par une leçon | Écran vide, un son par temps, un changement de vitesse, un motif, puis le reste du fichier ([ICLC 2024](https://zenodo.org/records/11350025)) | **From Scratch** | là |

Son [set filmé pour Beatport](https://www.youtube.com/watch?v=t9EWqVuI1nc) compte 15 titres en 57 min 38, soit un changement toutes les 3 min 50 environ. Ses propres titres l’ouvrent et le ferment.

## Rythme

| Geste | Valeur | À écrire | État |
| --- | --- | --- | --- |
| Pousser chaque coup d’une demi-place | `press` de [Strudel](https://strudel.cc/reference/) | `rim "x*4" every 4 press` | ajouté |
| Raconter la mesure deux fois plus vite, entre deux silences | `brak` : un faux break depuis n’importe quelle boucle | `snare "x ~ x x" every 2 brak` | ajouté |
| Rebattre la mesure sans perdre la porte d’entrée | Le premier temps reste, les trois autres sont tirés au sort | `hat "x ~ x x x ~ x o" sometimes scram` | ajouté |
| Partager un seul motif entre deux timbres, sans les empiler | [Digital Selves](https://tidalcycles.org/blog/tidal_profile_digitalselves) | `wood "0 1 2 3" hocket 1/2` | là |
| Jouer les trous d’une autre voix | [Helen Papaioannou](https://tidalcycles.org/blog/tidal_profile_HelenPapaioannou) | `rim "x(-5,8)"` | là |
| Décaler une même figure sur plusieurs voix | Lil Data, remix d’« Array » : cinq coups sur seize, étalés sur deux mesures, clap et tom en retard de 3 et 4 trente-deuxièmes | `clap "x(5,16)" slow 2 late .09375` | là |
| Opposer un dessin de cinq à une pulsation de huit | [Kindohm](https://blog.tidalcycles.org/index.html%3Fp=75.html) | `tom "{x ~ x ~ ~}%16"` | là |
| Rendre le kick instable pendant la montée, régulier au retour | [ghostchamb3r](https://tidalcycles.org/blog/blog_topic_ghostchamb3r) | `kick "x*4" every 2 scram` | ajouté |
| Couper plutôt par deux | Les autres rapports « sonnent moins familiers » selon [Renick Bell](http://lac.linuxaudio.org/2014/papers/38.pdf) | `dense` ne coupe que par deux | ajouté |
| Faire partir une frappe en rafale, une fois sur deux | DJ_Dave, découpe d’« Airglow » | `rim "x [x \| x!8]"` | là |

## Basse, timbre et filtre

| Geste | Valeur | À écrire | État |
| --- | --- | --- | --- |
| Régler la brillance par l’enveloppe | Coupure fixe à 300 Hz, profondeur au curseur ([vidéo](https://www.youtube.com/watch?v=ZCcpWzhekEY)) | `fm "0*8" squelch .6` | là |
| Creuser franchement, revenir vite | Profondeur totale, retour en 0,15 à 0,25 s. Tout sauf kick et clap passe par le même creux | `duck .9` | là |
| Fermer le filtre général sur quatre mesures, l’ouvrir sur un temps | [Sam Aaron](https://sources.debian.org/src/sonic-pi/3.2.2~repack-8/etc/doc/tutorial/A.15-performance.md) | `veil "<9000 4000 1800 700>"` | ajouté |
| Noyer une voix dans sa réverbération | La pièce monte d’abord, le son direct part ensuite ([scripts de Switch Angel](https://github.com/switchangel/strudel-scripts)) | `stab "0 ~ ~ 0" flood "<0!6 .6 1>"` | ajouté |
| Un seul réglage par caractère | L’enveloppe 303 de Switch Angel tient en un nombre de 0 à 1 | `acid "0 0 7 0" accent .8` | là |
| Le timbre qui dérive plutôt qu’un nouveau son | [Renick Bell](http://lac.linuxaudio.org/2013/papers/49.pdf) le regrette dans ses propres sets | `haze "0" slow 4 alive .8` | là |
| Salir avec la vélocité | Dans Strudel, le volume passe avant la distorsion : une note forte est plus sale | | à faire : chez nous, le volume passe après |

## Mélodie, harmonie et hasard

| Geste | Valeur | À écrire | État |
| --- | --- | --- | --- |
| Une basse qui erre sous un motif fixe | [Andrew Sorensen](https://gist.github.com/digego/0c2a68200a6aefad3871) : quatre fondamentales, jamais deux fois la même de suite. Le motif change de sens sans bouger | `bass "<0 -1 -2 -4>/2"` | là |
| Deux accords suffisent | « A Study in Keith », 110 BPM : le relief vient des notes voisines et des durées ([mémoire](https://repositorio.ufjf.br/jspui/bitstream/ufjf/4796/1/guilhermemartinslumhani.pdf)) | `chords "<Am9 Gmaj7>/2"` | là |
| Le volume respire avec la mesure | Même source : une vague d’un temps fort à l’autre | `keys "0 2 4 2" gain .35..0.65/1` | là |
| Atteindre le sommet sans ajouter de voix | La probabilité des éclats passe de 40 à 100 % ([version d’un tiers](https://gist.github.com/oubiwann/8b4404e538e61c7996a5)) | `chime "0 4 7 9" dense "<.2!8 .5!8>"` | ajouté |
| Commencer par une gamme de cinq notes | DJ_Dave : mélodie au sort, puis basse, puis une octave dessus et une dessous en même temps ([vidéo](https://www.youtube.com/watch?v=9b2YXZE91s8)) | `scale c# penta` | là |
| Compter par cinq dans une suite de treize degrés | [Atsushi Tadokoro](https://tidalcycles.org/blog/tidal_profile_tadokoro). Changer de gamme change le caractère | `pluck "{0 1 2 3 4}%16" add "<0 2 4 1>"` | là |
| Des modulations sur 7 et 17 mesures | [Eloi el Bon Noi](https://tidalcycles.org/blog/tidal_profile_Eloi_el_Bon_Noi) | `satin "0" slow 4 cut 400..2400/7` | là |
| Trois mesures muettes sur huit pour le thème | Même source | `lead "0 2 4 7" mask "<~ ~ ~ x x x x x>"` | là |
| La complexité par empilement de règles | [Alex McLean](https://esoteric.codes/blog/interview-with-alex-mclean) évite le hasard et empile répétition, symétrie et écart | `lead "0 2 4 7" every 3 rev off 1/8 2 .5` | là |

## Voix et échantillons

Tripudium ne contient aucun échantillon de ces artistes. Charge les tiens dans une tranche de mixage.

| Geste | Valeur | À écrire | État |
| --- | --- | --- | --- |
| Hacher une voix au sort, en écartant les tranches faibles | Quatre tirages par mesure parmi seize tranches, chacun doublé. Les mauvaises positions sont retirées à la main ([image](https://www.youtube.com/watch?v=kF6FUG9Lz_I)) | `hat "[0 \| 2 \| 3 \| 6]*4" chop 16 every 1 ply` | là |
| Garder une longue prise au tempo | 16 mesures coupées en 128 grains, relançables partout ([image](https://www.youtube.com/watch?v=1O7-sSwH-0U)) | `hat "0..15" chop 16 fit 4` | partiel : 64 tranches au plus |
| Faire d’une explication le chant du morceau | « Coding Trance » de [Switch Angel](https://jaderose.bandcamp.com/album/coding-trance) | Enregistre ta voix, charge-la, découpe-la | là |
| Finir par une voix qui dit le nom du set | [KoalaTokki](https://itp.nyu.edu/adjacent/?p=870) | | là, avec un son chargé |

## Arranger, tendre, rendre

| Repère | Valeur | Source |
| --- | --- | --- |
| Durée du break | Le plus efficace de quatre titres dure 32 s, soit 16 mesures à 120 BPM. La moyenne est de 63,5 s | [Solberg et Dibben](https://eprints.whiterose.ac.uk/145911/1/Solberg%26Dibben2019.pdf), 24 auditeurs |
| Contenu de ce break | Un motif nouveau, des montées de bruit, un roulement, cinq coups syncopés, puis la basse seule sur le premier temps | même étude |
| Volume | En creux : il chute, remonte, puis culmine au retour | même étude |
| Moment du maximum de tension | Les premières secondes du retour. Un retour de 6 s paraît trop court pour se détendre | [Turrell et al.](https://kar.kent.ac.uk/106400/2/Building%20the%20anticipation_Javadi_AAM.pdf), 34 auditeurs |
| Place du retour | Après un multiple de quatre mesures, par exemple à la mesure 33 ou 65 | [fil « drops »](https://uzu.lurk.org/t/challenge-drops/1248) |
| Geste de retour | Monter un filtre de graves, le retirer et ajouter de la saturation dans la même évaluation | Alex McLean, même fil |
| Nombre de voix | Quatre à huit ([Bell](http://lac.linuxaudio.org/2013/papers/49.pdf)), six ou sept au plus ([Graham Dunning](https://attnmagazine.co.uk/interview-graham-dunning)) | |
| Question à se poser à chaque échéance | Qu’est-ce qui dure depuis trop longtemps ? | [Alex McLean](https://anarchive.fo.am/silver/from_scratch/) |

Un exemple complet, écrit pour ce guide. Les boucles ne changent pas. Le couvercle, la densité et les silences font la forme.

```text
bpm 128
scale d minor
duck .7
form "<A!8 B!8 C!8 D!8>"

kick  "x*4" mask "<x!7 [x x ~ ~] x!8 ~!8 [~ x x x] x!7>"
clap  "~ x" gain .5 mask "<~!8 x!8 ~!8 [~ x x x] x!7>"
hat   "[~ x]*4" gain .4 mask "<~!8 [~ ~ x x]!8 x!8 [~ x x x] x!7>" veil "<9000!16 500!2 1000!2 2500!2 5000!2 12000!8>"
rim   "x(5,16,2)" gain .34 dense "<.5!16 .2 .3 .4 .5 .6 .7 .8 .9 .5!8>" mask "<x!24 [~ x x x] x!7>"
bass  "[~ 0 0 ~]*4" gain .6 cut 500 mask "<x!16 ~!8 [~ x x x] x!7>"
stab  "<[~@3 [0,2,4] ~@2 [0,2,4] ~] [~@5 [0,3,5] ~ ~]>" gain .5 veil "<500!8 2500!8 500!2 1000!2 2500!2 5000!2 14000!8>" mask "<x!24 [~ x x x] x!7>"
lead  "x(7,16)" alea 0..5 loop 1 4 gain .36 delay .3 in CD
```

Au début de la mesure 25, le thème est seul pendant un temps. Le groupe entre au deuxième.

## Le set et ses transitions

| Geste | Détail | État |
| --- | --- | --- |
| Une voie de code à côté de deux platines | Le format hybride de DJ_Dave ([Paper](https://www.papermag.com/dj-dave-interview)) | là : morceaux locaux et code live ensemble |
| Échanger les notes plutôt que les volumes | `clutch` de [Tidal](https://tidalcycles.org/docs/reference/transitions) : l’ancien motif perd ses notes au sort pendant que le nouveau gagne les siennes. Le groove change sans baisser | partiel : `morph "x(5,8)" 0..1/16:up` le fait dans une voix. Entre deux platines, à faire |
| Sortir les voix l’une après l’autre | Environ 20 mesures chacune ([QBRNTHSS](https://tidalcycles.org/blog/blog_topic_qbrnthss)) | là |
| Couper net au bon moment | Aucune fonction de transition ([GEIKHA](https://tidalcycles.org/blog/tidal_profile_geikha)) | là |
| Passer du binaire au ternaire par un polyrythme | [LINALAB](https://tidalcycles.org/blog/tidal_profile_LINALAB) | là |
| Ne pas revenir à l’ambiant quand la salle danse | [Benoît and the Mandelbrots](https://blog.toplap.org/?p=529) | conseil |
| Changer en une minute au plus | [Renick Bell](https://zweikommasieben.ch/articles/interviews/renick-bell-code-potential). Un autre musicien tient cinq minutes sur un rythme ([fil](https://uzu.lurk.org/t/performing-long-live-sets/4947)) | à toi de choisir |

## Préparer, jouer, se rattraper

1. **Écrire d’avance, improviser dessus.** Sur 113 sets, 28 partaient d’une page blanche ([Forment et McLean](https://zenodo.org/records/6572777)).
2. **Taper la première ligne avant de monter sur scène**, et avoir une ouverture qui tient seule une minute ([New York](https://itp.nyu.edu/adjacent/?p=870)).
3. **Limiter son vocabulaire** à une vingtaine de mots qu’on connaît par cœur. Heavy Lifting dit couvrir ainsi 99 % de ses concerts ([profil](https://tidalcycles.org/blog/tidal_profile_heavylifting)).
4. **Viser une échéance et attendre la suivante si on la rate**, deux ou quatre répétitions plus tard ([Alex McLean](https://anarchive.fo.am/silver/from_scratch/)). Dans Tripudium, la quantification s’en charge.
5. **Écouter au casque avant d’envoyer.** Dans une étude citée par [Ryan Kirkbride](https://iclc.toplap.org/2019/papers/paper56.pdf), 12 voix contre 5 trouvent la musique meilleure avec un espace privé. C’est le rôle de la platine B.
6. **Ne pas déboguer en jouant.** Contourner et continuer. Une ligne fautive laisse l’ancienne musique tourner.
7. **Avoir une bouée** : un kick à quatre temps, bien fort, sous tout le reste (Heavy Lifting).
8. **Garder des silences prêts**, toujours au même endroit du fichier (ghostchamb3r).
9. **Arrêter vraiment une voix muette**, sinon elle occupe le processeur. Un set Sonic Pi a connu des coupures pour cette raison ([récit](https://in-thread.sonic-pi.net/t/a-walkthrough-of-ethans-common-21-nov-2020-performance/4828)). Tripudium ne calcule pas les voix coupées dans le code.
10. **Répéter en condition de concert** : une heure par jour pendant un mois, page blanche. Travailler à part les ouvertures et les fins ([Nick Collins](https://www.nime.org/proceedings/2007/nime2007_112.pdf)).
11. **Séparer l’atelier et la répétition** : autre heure, autre machine, hors ligne, un carnet pour les idées d’outil ([Sam Aaron](https://iclc.toplap.org/2015/meta/73_Craft_Practices_of_Live_Coding_Langua.pdf)).
12. **En cas de silence total, vérifier le câble avant le code** ([Joanne Armitage](https://distantreader.org/stacks/journals/dancecult/dancecult-1032.pdf)).

## L’écran et la salle

| Geste | Source | État |
| --- | --- | --- |
| Traiter le code comme une partition : titre en grand, noms de voix parlants, notes allumées | DJ_Dave, concerts filmés | là |
| Garder les gestes visibles : curseurs et souris à l’écran | DJ_Dave | là |
| Annoncer la reprise à l’image. Une analyse du son ne peut pas la voir venir, la partition si | [Street et al.](https://iclc.toplap.org/2019/papers/paper137.pdf) | partiel |
| Donner des rendez-vous plutôt qu’une synchronie permanente | même article | partiel |
| Projeter sur fond noir. Un fond blanc inonde la salle | [Collins et McLean](https://zenodo.org/records/1178734/files/nime2014_426.pdf?download=1) | là |
| Cacher le code quand il gêne l’image | [Olivia Jack](https://cdm.link/2019/02/hydra-olivia-jack/) | là |
| Changer plusieurs couches ensemble au retour, à la vitesse de la pop | Lil Data, dans l’[article commun](https://zenodo.org/records/11350025) | là |

## Les détails du langage que presque personne n’exploite

Relevés dans la documentation et le code publié de Strudel 1.3 et superdough 1.4, et leur équivalent ici.

| Détail de Strudel ou de Tidal | Ce que ça permet | Ici |
| --- | --- | --- |
| Le hasard est une fonction du temps. Un rythme tiré au sort a donc une adresse | Collectionner des rythmes trouvés et les rappeler | `loop 2 8`, `seed 5` |
| Les départs d’effets partent après le volume final, le creux agit tout au bout | Une grosse caisse muette qui pompe quand même | `pump "x*4" .8` |
| Deux tirages au même instant donnent la même valeur | Deux réglages qui bougent ensemble sans le vouloir | Chaque voix a sa propre graine |
| Les valeurs sont lues à l’attaque | Découper la note pour faire bouger le filtre | Une note tenue suit la partition en continu |
| Un motif peut tenir entier dans chaque note d’un autre | Orner chaque note avec la même figure | à faire |
| Les réglages peuvent venir de la durée de la note | Les notes brèves deviennent sèches d’elles-mêmes | à faire |
| Un bus peut être rejoué comme une source | Le kick ouvre le filtre de la basse, trois voix partagent une distorsion | à faire |
| L’accord peut se placer sous la mélodie et lui laisser sa note | L’accompagnement ne double jamais le chant | partiel : l’autopilote évite les frottements |
| Gammes microtonales, par divisions ou rapports | Couleurs hors du tempérament | à faire |
| Une réverbération peut prendre n’importe quel son comme salle | Un accord qui résonne dans un shaker | à faire |

## Les idées de Glossing

[Glossing](https://glossing.dev) publie un script de fonctions pour Strudel, sans licence déclarée. Les idées suivantes en viennent. Elles ont été réécrites pour notre langage, sans reprendre de code.

| Geste | Ce que ça fait | À écrire | État |
| --- | --- | --- | --- |
| Creuser sans kick | La voix respire sur un rythme choisi, même pendant un break. Le creux revient en 0,3 s | `pump "x*4" .8` | ajouté |
| Glisser d’un accord à l’autre | Chaque note part de la hauteur la plus proche de l’accord précédent. Un long glissé reprend d’où il en était | `glide .15` | ajouté |
| Sortir et revenir | La voix se tait pendant n mesures, puis revient seule. Le mot disparaît du code | `away 4` | ajouté |
| Verrouiller chaque pas | Force, instrument et pièce dans un seul motif, qui donne aussi le rythme | `rim "x" pas "1 .5:steel ~ .7::.4"` | ajouté |
| Plier une note tenue | Un motif à part change la hauteur pendant la note | `pad "0" pitch "0 ~ 3 0" .1 .3` | ajouté |
| Suivre une table de degrés | Chaque note choisit la suivante. La phrase recommence toutes les quatre mesures | `lead "x*8" markov "0>2\|4 2>4\|0 4>0"` | ajouté |
| Dérégler une fin de phrase | Tous les nombres de la voix glissent de la même part. Le niveau ne monte jamais | `glitch "<0!7 .5>"` | ajouté |
| Jouer une seule fois | Au prochain multiple de n mesures | `once 4` | ajouté |
| Écrire ce qu’on entend | Quatre mesures, hasard compris, deviennent un motif modifiable | **Techniques → Écrire ce que j’entends** | ajouté |
| Quatre couleurs de voix | Tube accordé à la tonique, bandes qui s’écartent, encoches mobiles, éclat creux | `comb .5`, `disperse .6`, `neuro .5`, `hyper .5` | ajouté |
| Creuser selon la force du kick | Un kick doux creuse moins | `duck .8` | là |
| Un hasard qui en ouvre un autre | Un premier tirage décide si le second a lieu | `lead "x?.4*16" alea 0..6 loop 2` | là |
| Égrener, humaniser, balancer | | `strum .4`, `feel .3`, `swing .2` | là |

## Les idées du livre

*Live Coding: A User’s Manual*, Blackwell, Cocker, Cox, McLean et Magnusson, MIT Press, 2022, CC BY-SA. La forme donnée ici est une proposition de ce projet.

| Geste | D’où il vient | Ici |
| --- | --- | --- |
| Interpoler entre deux motifs | Une des douze manipulations de motifs de Laurie Spiegel, 1981 (chapitre 4) | `morph "x(5,8)" 0..1/16:up` : chaque coup a son tour, tiré une fois pour toutes |
| Se lasser d’un motif | Les « players » de Renick Bell, décrits par Elizabeth Wilson (chapitre 3) | L’éditeur affiche « 32 mes. » à côté d’une voix qui n’a rien changé depuis 32 mesures. C’est au DJ de décider |
| Montrer où en est chaque ligne | ixi lang (chapitre 6) et Gibber (chapitres 3 et 4) | Barre pleine, tirets, cadre vide, flèche ou deux bouts : la forme suffit, sans la couleur et sans clignotement |
| Finir en surchargeant la machine | Des artistes le font volontairement (chapitre 6) | `stall 4` le simule. L’horloge et l’autre platine continuent |

## Protocoles et produits autour

| Voie | Usage musical | État chez nous |
| --- | --- | --- |
| Notes MIDI en sortie | Doubler une basse sur un synthé réel, jouer une boîte à rythmes depuis le code | à faire, déjà classé C3 dans la [base d’améliorations](../recherche/ameliorations/README.md) |
| Horloge MIDI | Suivre ou mener une machine. Strudel sait l’envoyer, pas la suivre. [Sonic Pi 5](https://github.com/sonic-pi-net/sonic-pi/blob/dev/CHANGELOG.md) et [rustel](https://github.com/tzfm/rustel) font les deux | à faire, C1 |
| Ableton Link | Jouer en phase à plusieurs. Aucun navigateur n’y a accès : il faut un pont local | à faire, C4 |
| OSC vers Resolume | L’image suit la partition | là, par le pont |
| Contrôleur MIDI en entrée | Les nombres fins au potentiomètre, pas au clavier ([Ghales](https://tidalcycles.org/blog/tidal_profile_ghales)). Benoît and the Mandelbrots y ont renoncé | là, DDJ-FLX4 |
| Manette, capteurs du téléphone | Une suite de boutons déclenche le retour, le poignet ouvre le filtre ([Strudel](https://strudel.cc/learn/input-devices/)) | à faire |
| [flok](https://flok.cc/) et [nudel](https://nudel.cc/) | Jouer à plusieurs, finir avec le public | à faire |
| [Hydra](https://hydra.ojack.xyz/docs/) | La partition affichée devient la matière d’une rétroaction vidéo | à faire, S2 |
| [Stave](https://github.com/MrityunjayBhardwaj/Stave) | Dessiner une courbe, la reprendre en code | à faire |
| [Sonic Pi 5, Link Audio](https://github.com/sonic-pi-net/sonic-pi/blob/dev/CHANGELOG.md) | Recevoir la batterie d’un partenaire par le réseau et la découper | à faire |

## Ce que le directeur a appris

Mesures sur 45 niches, deux sets de quatre titres de 128 mesures par niche, soit 360 titres et 5 400 fins de section.

| Ce qui est mesuré | Avant | Après |
| --- | --- | --- |
| Reprises au deuxième temps | 0 | 47 titres sur 360 |
| Titres où au moins deux voix montent trois marches de filtre | 25 sur 360 | 74 sur 360 |
| Même vide deux fois de suite | 38 % | 24 % |
| Formes de vide différentes par titre | 3,9 | 4,6 |
| Plus longue présence d’une voix sans mesure vide, kick exclu | 49 mesures en moyenne | 31 |
| Voix qui répètent les mêmes notes pendant 32 mesures, hors kick, basse et caisse | 268 | 46 |
| Écart de niveau entre trois graines d’une même niche, maximum | 1,45 dB | 1,56 dB |

Au premier temps d’une reprise retardée, la voix seule se tient 7 dB sous le groupe en médiane. La basse et le thème gardent leur place d’un bout à l’autre, par choix. Les pauses ne tombent ni sur la mesure qui ouvre une phrase ni sur celle qui la ferme. Pendant un relais entre deux platines, ces gestes s’effacent. București garde ses propres érosions.

Ces chiffres disent que les gestes sont présents. Ils ne disent pas qu’ils sont beaux : l’oreille décide.

## Là où les artistes se contredisent

| Question | D’un côté | De l’autre |
| --- | --- | --- |
| Partir d’une page blanche | Alex McLean, Belisha Beacon, Heavy Lifting | DJ_Dave, Viola He, ghostchamb3r |
| Employer le hasard | Renick Bell bâtit dessus | Alex McLean l’évite. Voie moyenne : le hasard gelé |
| Commencer par le kick | [Dan Gorelick](https://codetv.dev/series/learn-with-jason/s5/make-music-with-code) | Graham Dunning et Andrew Sorensen le posent en dernier |
| Répéter beaucoup | Sam Aaron, Nick Collins | [Lil Data](https://passiveaggressive.dk/?p=30572) répète moins, exprès |
| Monter lentement | [KoalaTokki](https://itp.nyu.edu/adjacent/?p=870) | Shelly Knotts : une longue montée échoue en pleine nuit |

## Limites

- Les sets longs de DJ_Dave n’ont été vus que par quelques images fixes. MusicTech, EDM.com et DJ Mag refusent la lecture automatique et n’ont pas été contournés.
- Aucune méthode détaillée n’a été trouvée pour Switch Angel ni pour c_robo_. Leurs vidéos ne sont pas transcrites.
- Codeberg, qui héberge Strudel, interdit la lecture par les agents. Une dizaine de pages avaient été lues avant de le constater. Les détails viennent du site de documentation et des paquets publiés.
- Le script de Glossing et le livre ont été lus dans des copies fournies à part, pas en ligne. Les photos du livre n’ont pas été regardées.
- Beaucoup de pratiques sont déclarées par des artistes expérimentés. Cela ne prouve pas qu’elles fassent leur succès.
- Les études ont été menées au casque ou assis, sur quatre titres pour l’une et sur des extraits de 20 s pour l’autre.
- Strudel est sous licence AGPL. Les idées ont été réécrites, aucun code n’a été repris.
