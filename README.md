<p align="center">
  <a href="https://decarvalhoe.github.io/tripudium/">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/entete-fixe.webp">
      <img src="docs/images/entete.webp" width="100%" alt="Tripudium. Écrire la musique. La mixer. La projeter. Live coding, DJ autonome, VJing.">
    </picture>
  </a>
</p>

<p align="center">
  <b><a href="https://decarvalhoe.github.io/tripudium/">Ouvrir le studio</a></b> ·
  <a href="https://decarvalhoe.github.io/tripudium/?tuto=1">Premier mix guidé</a> ·
  <a href="https://decarvalhoe.github.io/tripudium/?atelier=1">Atelier du morceau</a> ·
  <a href="docs/manuel.md">Manuel</a> ·
  <a href="#documentation">Documentation</a>
</p>

# Un studio d’algorave dans un fichier HTML

[Cartographier un titre et annoter sa partition](docs/atelier-morceau.md) · Fige un morceau, écoute une ligne en boucle et compare les retouches avant de les conserver sur sa seed. L’atelier fonctionne aussi hors connexion.

[Écrire avec l’agent · API et CLI](docs/ecriture-musicale.md) · [Jouer les bus et les effets](docs/bus-et-titres.md) · [Suivi de la scène · nº 36](https://github.com/decarvalhoe/tripudium/issues/36) · [Décisions et chantiers](docs/suivi-live.md) · [Plan de jeu et critères de réception](docs/plan-live.md)

Tu écris la musique en code, deux platines la mixent, et le même programme devient l’image projetée derrière toi. Si tu lâches les commandes, un agent intégré au navigateur compose la suite et enchaîne les titres. Tu reprends la main quand tu veux, sans couper le son.

Le studio s’ouvre dans le navigateur, sans compte ni installation. Il continue de jouer hors ligne.

**[Psytrance · Goa](https://decarvalhoe.github.io/tripudium/?ecoute=goaTrance)** · La niche propose six morceaux à 140 BPM. Retrouve [chaque morceau et sa graine](docs/figures-rythmiques.md) dans Composition, le set et le pilote. Les [anciens plans](docs/archives/goa/README.md) sont conservés pour réécriture.

**[Goa avec ta Core Library](https://decarvalhoe.github.io/tripudium/?live=goaTrance&instruments=1)** · Sélectionne le dossier de ta bibliothèque, puis **Préparer les sons Goa**. Tripudium joue les échantillons localement, même si Live est fermé. [Découvrir les six écritures et charger des instruments dans les autres niches](docs/instruments-goa.md).

<p align="center">
  <b>45 niches</b> de 88 à 212 BPM · <b>99 instruments</b> · <b>2 platines</b> et 16 tranches<br>
  <b>12 générateurs</b> d’images · <b>1 fichier</b> de 4,8 Mo, rien à compiler
</p>

![Le studio pendant un fondu : le code des platines A et B côte à côte, les notes qui jouent allumées et la partition à droite](docs/images/studio-composition.webp)

<p align="center"><sub>București · deep dub, au milieu d’un fondu de 32 mesures. Les deux platines sont à l’antenne et leur code reste modifiable.</sub></p>

## Jouer dans une minute

1. Ouvre [București · deep dub](https://decarvalhoe.github.io/tripudium/?live=roDub) et baisse le volume. La page reste silencieuse.
2. Clique sur **Autopilote**. Le set démarre et n’a pas de fin programmée.
3. Change une valeur dans le code, puis valide avec **Ctrl + Entrée**. Ta ligne entre au cycle suivant, et l’agent la garde jusqu’à la fin du titre.
4. Appuie sur **M** en dehors du code. Le mix est à toi.

Pour être accompagné pas à pas, lance le [premier mix guidé](https://decarvalhoe.github.io/tripudium/?tuto=1) : cinq étapes, dans une session à part.

## Écrire

Une voix par ligne, un motif par mesure. Ce programme se colle tel quel dans l’éditeur :

```text
bpm 134
scale a phrygian
duck .6
visu flux lime
texte neon .85

kick  "x*4" dist .24
clap  "~ x ~ x" room .22
hat   "x(11,16)" gain "[.52 .18]*8"
bass  "[~ 0]*4" cut 460 dist .3
acid  "0 0 7 0 <3 5> 0 1 8" cut 320..1800/8 reso 12
pad   "<[0,2,4] [1,3,5]>" gain .42 room .55
```

Et voici ce que le projecteur affiche pendant qu’il joue. Chaque note allume son propre signe.

![Le programme ci-dessus projeté en néon sur le visuel Flux, avec la note du charleston allumée](docs/images/code-projete.webp)

| Écriture | Sens |
| --- | --- |
| `"x*4"` · `"~ x ~ x"` | Quatre frappes · silence et frappe en alternance |
| `"x(11,16)"` | Onze frappes réparties sur seize pas |
| `"<3 5>"` · `"[0,2,4]"` | Une valeur par mesure, à tour de rôle · un accord |
| `cut 320..1800/8` | Le filtre s’ouvre sur huit mesures |
| `chords "<0 5 2 6>"` avec `follow` | Une harmonie commune que les voix suivent |
| `every 8 roll` · `chunk 4 ply` | Un roulement toutes les huit mesures · une variation qui se déplace |
| `form "<A!8 B!8>"` avec `in B` | Des sections, et les voix qui y jouent |

L’éditeur dessine les notes à droite du texte et transforme chaque nombre en curseur. [Composer en live coding](docs/composition.md) décrit tout le langage.

## Laisser jouer, reprendre la main

L’agent écrit une phrase toutes les huit mesures, prépare le titre suivant sur la platine libre et mène la transition. Avant de jouer un titre, il en rend quatre mesures en silence et choisit, parmi plusieurs candidats, celui qui s’éloigne le plus des précédents.

| Tu veux | Tu fais |
| --- | --- |
| Orienter la prochaine phrase | **Aérer**, **Rappel** ou **Relance** |
| Garder une ligne à toi | Modifie-la, puis **Ctrl + Entrée** |
| Retirer une voix qui ne va pas | **−** dans la marge. L’agent retient le refus pour cette niche |
| Prendre tout le mix | **M** hors du code, ou **BEAT SYNC** sur la DDJ-FLX4 |
| Rendre le mix à l’agent | **Maj + M**, ou **Shift + BEAT SYNC** |
| Tout couper | **Échap** dans la régie |

L’agent du navigateur suffit pour un set entier. Si tu le souhaites, un modèle peut proposer des thèmes et des gestes. Le moteur vérifie chaque proposition avant de la jouer, et poursuit seul si la réponse tarde ou si le réseau tombe.

| Direction | Ce qu’il faut | Coût |
| --- | --- | --- |
| **Autonome**, par défaut | Rien | Aucun |
| **IA locale** | Node.js 22 et [Ollama](https://ollama.com/) | Aucun, tout reste sur ton poste |
| **Abonnements** | Node.js 22 et Codex ou Claude Code connecté à ton compte | Les limites de ton abonnement |
| **Claude API** | Node.js 20 et ta clé, gardée hors du navigateur | Facturé à l’usage par Anthropic |

[Comparer les modes et les connecter](docs/composition.md#direction-artistique-du-set)

## Mixer

![La surface Mix live : deux platines de huit tranches, les vumètres, le crossfader et l’aperçu vidéo](docs/images/studio-mix.webp)

- **Deux platines synchronisées.** EQ trois bandes et filtre sur chacune. Effets, mute, solo et préécoute au casque sur chaque tranche.
- **Treize façons d’entrer dans le titre suivant**, du fondu simple au relais dub de 32 mesures.
- **Tes propres disques.** Les dossiers de ton poste se chargent sur A et B, seuls ou mêlés aux créations dans un [set hybride](docs/mix-automatique.md).
- **Contrôleur MIDI.** Le profil Pioneer DDJ-FLX4 est intégré. Les autres contrôleurs s’apprennent commande par commande.
- **Des traces.** Enregistre le master, exporte un titre en WAV ou en MIDI, ou garde le set en code pour le [rejouer sans rien régénérer](docs/composition.md#prises-de-code).

<details>
<summary><b>Voir la surface Performance</b></summary>
<br>

![La surface Performance : seize pads, les effets audio et vidéo, les scènes et le master](docs/images/studio-performance.webp)

Les surfaces se composent module par module. Le manuel explique comment [construire la tienne](docs/manuel.md#construire-une-surface).

</details>

## Projeter

![Les douze générateurs d’images : flux, orbite, tunnel, kaleido, ondes, moire, damier, code, rebond, horloge, phare et plaque](docs/images/visuels.webp)

Huit images suivent le kick, le grave et les aigus. Les quatre dernières lisent la partition : la hauteur d’un rebond vient de l’écart entre deux notes, et chaque faisceau du phare est une voix. Le code peut s’y afficher de dix façons, du texte net au tunnel. Une préparation privée permet de choisir le visuel suivant pendant que le public regarde l’actuel.

| Destination | Par où passer |
| --- | --- |
| Un à quatre projecteurs ou un mur LED | **Sorties**, avec correction des coins, recouvrements et mires |
| Resolume ou OBS sur le même PC | Spout, par le [pont Windows](docs/manuel.md#envoi-direct-vers-resolume-et-obs) |
| Une autre machine du réseau | NDI®, par le même pont, avec le master audio en option |
| Resolume ou un logiciel qui lit l’OSC | Le [relais OSC](docs/manuel.md#sortie-navigateur-et-osc), avec une source navigateur pour OBS |

## Les 45 niches

Une niche est un style avec ses propres règles : tempo, grille, harmonie, forme et transitions. Suis un lien, puis clique sur **Autopilote**.

| Famille | Niches et tempo |
| --- | --- |
| **Scènes de ville** | [București · deep dub](https://decarvalhoe.github.io/tripudium/?live=roDub) 124 · [London · 2-step soul](https://decarvalhoe.github.io/tripudium/?live=ldnSoul) 132 · [Paris · disco filtrée](https://decarvalhoe.github.io/tripudium/?live=parisCut) 126 · [Berlin · dub techno](https://decarvalhoe.github.io/tripudium/?live=berlinArc) 132 · [Bristol · jazz jungle](https://decarvalhoe.github.io/tripudium/?live=bristolRoll) 166 · [Croydon · dubstep profond](https://decarvalhoe.github.io/tripudium/?live=croydon) 140 · [Gauteng · private school](https://decarvalhoe.github.io/tripudium/?live=gauteng) 112 · [San Juan · perreo 2004](https://decarvalhoe.github.io/tripudium/?live=sanJuan) 94 · [Vienne · dub downtempo](https://decarvalhoe.github.io/tripudium/?live=vienna) 88 · [Detroit · techno bass](https://decarvalhoe.github.io/tripudium/?live=detroit) 136 · [New York · boogie dub](https://decarvalhoe.github.io/tripudium/?live=nyDub) 108 |
| **Techno** | [acid](https://decarvalhoe.github.io/tripudium/?live=acidTek) 142 · [hardgroove](https://decarvalhoe.github.io/tripudium/?live=hardgroove) 138 · [hypnotique](https://decarvalhoe.github.io/tripudium/?live=hypnotic) 130 · [minimale](https://decarvalhoe.github.io/tripudium/?live=minimalTek) 128 · [peak time](https://decarvalhoe.github.io/tripudium/?live=peakTek) 136 · [mélodique](https://decarvalhoe.github.io/tripudium/?live=melodicTek) 123 · [schranz](https://decarvalhoe.github.io/tripudium/?live=schranz) 154 · [industrielle](https://decarvalhoe.github.io/tripudium/?live=brumTek) 135 · [hard](https://decarvalhoe.github.io/tripudium/?live=hardTek) 150 · [broken](https://decarvalhoe.github.io/tripudium/?live=brokenTek) 133 · [EBM](https://decarvalhoe.github.io/tripudium/?live=ebmTek) 126 · [deep](https://decarvalhoe.github.io/tripudium/?live=deepTek) 128 · [neo-rave](https://decarvalhoe.github.io/tripudium/?live=neoRave) 146 · [bleep](https://decarvalhoe.github.io/tripudium/?live=bleepTek) 122 · [hi-tech soul](https://decarvalhoe.github.io/tripudium/?live=techSoul) 130 · [gabber](https://decarvalhoe.github.io/tripudium/?live=gabberTek) 174 |
| **Psytrance** | [Goa](https://decarvalhoe.github.io/tripudium/?live=goaTrance) 140 · [full-on](https://decarvalhoe.github.io/tripudium/?live=fullOn) 145 · [progressive](https://decarvalhoe.github.io/tripudium/?live=progPsy) 137 · [offbeat](https://decarvalhoe.github.io/tripudium/?live=offbeatPsy) 138 · [twilight](https://decarvalhoe.github.io/tripudium/?live=twilightPsy) 147 · [forest](https://decarvalhoe.github.io/tripudium/?live=forestPsy) 150 · [darkpsy](https://decarvalhoe.github.io/tripudium/?live=darkPsy) 154 · [hi-tech](https://decarvalhoe.github.io/tripudium/?live=hiTechPsy) 188 · [psycore](https://decarvalhoe.github.io/tripudium/?live=psycore) 212 · [zenonesque](https://decarvalhoe.github.io/tripudium/?live=zenonPsy) 133 · [suomisaundi](https://decarvalhoe.github.io/tripudium/?live=suomiPsy) 142 · [psychill](https://decarvalhoe.github.io/tripudium/?live=psychill) 94 · [psybreaks](https://decarvalhoe.github.io/tripudium/?live=psyBreaks) 138 · [nitzhonot](https://decarvalhoe.github.io/tripudium/?live=nitzhonot) 150 · [tribal](https://decarvalhoe.github.io/tripudium/?live=tribalPsy) 138 · [raw trance](https://decarvalhoe.github.io/tripudium/?live=rawTrance) 144 · [uplifting](https://decarvalhoe.github.io/tripudium/?live=upliftPsy) 140 · [psy-techno](https://decarvalhoe.github.io/tripudium/?live=psyTek) 132 |

Deux niches ont reçu un travail de fond, avec recherche, mesures et un auteur qui donne une **intention** à chaque titre :

- [**București**](docs/rominimal.md) choisit une sensibilité parmi huit, un geste de basse, une signature, une salle et un événement rare.
- [**Peak time**](docs/peaktime.md) part de 330 disques mesurés en local. La [révision de l’écriture](docs/mix-master.md) fait alterner le thème et sa réponse sur les mêmes accords.

Les enregistrements ci-dessous conservent le son de la première étude, avant la révision de Peak Time et du master.

| Écouter un set enregistré | Durée | Fichier |
| --- | ---: | --- |
| București, set autonome | 25 min 48 | [MP3, 34 Mo](https://github.com/decarvalhoe/tripudium/raw/main/recherche/Ecoutes/Set-Rominimal.mp3) |
| Peak time, set autonome de cinq titres | 14 min 07 | [MP3, 20 Mo](https://github.com/decarvalhoe/tripudium/raw/main/recherche/Ecoutes/Set-Peaktime.mp3) |
| Peak time, avant et après, à volume égal | 3 min 51 | [MP3, 5 Mo](https://github.com/decarvalhoe/tripudium/raw/main/recherche/Ecoutes/Peaktime-avant-apres.mp3) |
| Onze scènes de ville, original et dirigé | | [Lecteur en ligne](https://decarvalhoe.github.io/tripudium/recherche/) |

## Installer

Rien n’est obligatoire : le [site](https://decarvalhoe.github.io/tripudium/) contient tout. Pour jouer sans réseau, choisis **Partager → Télécharger le studio** et ouvre le fichier obtenu, ou clone le dépôt et ouvre `index.html`.

Pour garder une adresse stable, utile aux autorisations MIDI et audio :

```sh
git clone https://github.com/decarvalhoe/tripudium.git
cd tripudium
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvre ensuite [127.0.0.1:8000](http://127.0.0.1:8000/).

| Pour | Il faut |
| --- | --- |
| Composer, mixer, projeter | Un navigateur récent avec WebGL2. Le projet est testé dans Chrome |
| MIDI, casque séparé, dossiers de disques | Un navigateur qui propose ces accès. Chrome sur ordinateur les réunit |
| Spout et NDI | Windows, [Python 3.12 x64](https://www.python.org/downloads/windows/) et `Tripudium.cmd` |
| [Relais des agents et reprise pendant un mix](docs/relais-portable.md) | Node.js 22 ou plus récent, puis `node src/demarrage.cjs --repair` sur le poste du mix |
| Source navigateur pour OBS, OSC | Node.js 20 et `node src/regie.cjs index.html` |

Pour préparer un dossier à transmettre avec ses relais, lance `node outils/paquet-relais.cjs Tripudium-Portable` depuis le dépôt. Choisis un dossier de destination neuf. Compresse uniquement ce dossier. Chaque poste configure ensuite ses propres accès.

## Ce qui reste chez toi

- Tes sessions, prises, préférences et refus vivent dans le stockage de ton navigateur.
- Tes disques sont lus et analysés sur place. Ni les fichiers, ni leurs noms, ni leurs chemins ne partent vers un modèle.
- La clé de Claude API reste dans le pont local. Celle d’une autre API, saisie dans la page, sert à une requête puis s’efface.
- Les relais et les ponts n’acceptent que les connexions de ton poste. NDI, une fois activé, annonce sa source sur le réseau local.
- Avec une IA distante, la consigne et le contexte musical partent chez le fournisseur que tu as choisi. Évites-y toute donnée privée.

## Sous le capot

```mermaid
flowchart TB
  DJ(["Toi : code, mixeur, MIDI"]) --> P["Partitions A et B"]
  AG["Agent local"] --> P
  IA["Modèle facultatif"] -. "propositions vérifiées" .-> AG
  P --> H["Horloge Web Audio"]
  H --> S["Synthèse et instruments"]
  H --> V["Images WebGL2"]
  S --> M["Mixeur et master"]
  M -- "niveaux" --> V
  M --> E["Enceintes, casque, REC"]
  V --> O["Projecteurs, Spout, NDI"]
```

L’application entière est dans `index.html` : le langage, le moteur audio, les niches, l’agent, l’interface et les instruments enregistrés. La page n’appelle aucun serveur pour jouer. Les dossiers voisins servent à la diffusion, aux modèles et au développement.

| Chemin | Contenu |
| --- | --- |
| `index.html` | L’application |
| `src/` | Relais facultatifs : Ollama, abonnements, Claude API, régie OSC |
| `bridge/`, `Tripudium.cmd` | Pont Spout et NDI pour Windows |
| `sets/`, `surfaces/` | Plans de sets et dispositions à importer |
| `outils/` | Rendu hors ligne, mesures et montage des écoutes |
| `tests/` | 55 tests, joués dans un vrai Chrome |
| `docs/`, `recherche/` | Guides, recherche sourcée, comparaisons et enregistrements |

## Développer

Il n’y a pas d’étape de compilation : modifie `index.html`, recharge la page.

```sh
npm install --no-save playwright-core
node tests/composition.cjs
node outils/rendu.cjs sortie.wav --niche peakTek --duree 64 --mesures 128
```

Les tests demandent Node.js 22 et Chrome. [Vérifier Tripudium](docs/verification.md) décrit chacun d’eux et les outils de mesure. GitHub joue une suite rapide sur chaque pull request et tous les tests sur `main` : voir [Intégration continue](docs/verification.md#intégration-continue). `node outils/suite.cjs --rapide` lance la même suite en local. Pour ajouter ou approfondir une niche, commence par [l’atelier](docs/atelier.md#prochaine-niche). Chaque fusion dans `main` met le site à jour.

## Ce qui manque encore

- **L’oreille.** Les réglages des niches reposent sur des mesures. Aucun n’a encore été validé par une écoute humaine.
- **La profondeur.** București et peak time ont leur propre travail de fond. Les 43 autres niches partagent des profils et des palettes.
- **Le test en salle.** Les corrections de niveau des 45 niches et les trois profils de master ont été mesurés dans Chrome. Leur comportement sur un long set et une sono de club reste à évaluer.
- **Le matériel.** Les jogs et les voyants de la DDJ-FLX4 ne sont pas pilotés, et l’horloge MIDI externe n’est pas suivie.
- **Ableton Live.** Dans le [studio local](docs/ableton-live.md), Live joue les instruments et tient le tempo. Tripudium dirige les phrases, le mix et le relais entre A et B avec retour des niveaux. Sous Windows, lance `Tripudium-Ableton.cmd`.
- **La projection.** Plusieurs sorties partagent une horloge logicielle, sans genlock.

## Documentation

| Guide | Pour |
| --- | --- |
| [Manuel](docs/manuel.md) | Toutes les commandes, surface par surface |
| [Composer en live coding](docs/composition.md) | Le langage, les techniques, le set continu, les modèles |
| [Huit reels psytrance](docs/psychedelie.md) | Filtre en octaves, cellules en ternaire, peaux du forest et image Fractale |
| [Techniques algorave](docs/algorave.md) | Les gestes de DJ_Dave et des autres live codeurs, leur code ici, ce qui reste à faire |
| [Identité des morceaux](docs/identites.md) | Solistes, réponses, mémoire du thème et relevé par niche |
| [Choisir le son d’un titre](docs/timbres.md) | Les 99 instruments et la commande `sound` |
| [La matière sonore](docs/matiere.md) | Doublures, boucles jouées, gestes de transition, accord et bourdon |
| [Tribal](docs/tribal.md) | Le rite en douze temps, ses sources, ses mesures et ses limites |
| [Ce que le catalogue a donné](docs/recolte.md) | Douze études à ouvrir, les idées de l’agent et le sort des 180 fiches |
| [Mixer des disques et des créations](docs/mix-automatique.md) | Le set hybride et les gestes de mix automatiques |
| [Composer et jouer avec Ableton Live](docs/ableton-live.md) | Clips MIDI par voix, réimport dans A/B, appareils, macros et enveloppes avec LivePilot. Le set dirigé à cinq groupes utilise aussi Producer Pal. |
| [Bibliothèque de composition](recherche/base/README.md) | 53 repères dans Composition → Techniques, 1 481 conseils, 403 écoutes référencées et 794 exemples de code |
| [Écriture mélodique](docs/melodie.md) | Motifs, phrases, nappes tenues, règles données aux agents IA, mesures et sources |
| [Direction mélodique et harmonique](docs/harmonie.md) | Essais par niche, accords, échos, phrasé du thème et vérifications sur 45 styles |
| [Mixage et master](docs/mix-master.md) | Préécoute, relais de basse, profils Pur, Live et Club, bancs de mesure |
| [București](docs/rominimal.md) · [Peak time](docs/peaktime.md) | Recherche, mesures et limites des deux niches de fond |
| [Peak Time et Hypnotic](docs/peak-hypnotic.md) | Faire respirer la nappe, accorder le tom et laisser les attaques au ping |
| [Techno et psytrance](docs/techno-psytrance.md) · [Scènes de ville](NICHES.md) | Les règles de chaque niche et leurs sources |
| [Nuit à Bucarest](docs/nuit-bucuresti.md) | Séquences du set, comparaison à l’écoute, relais, mesure du temps réel et reprise manuelle |
| [Cinq études modifiables](docs/gestes-du-live.md) | Basse, écho, charley, accord et pièce du kick dans Composition → Techniques. Comparaison A/B et décisions du directeur de București |
| [Bibliothèque du live](docs/atelier-bucuresti.md) | Deconstruct Lab, techniques de production, sources et banc d’écoute pour Bucarest |
| [Batterie et figures rythmiques](docs/figures-rythmiques.md) | Ouvrir les six morceaux Goa par graine, programmer les 13 gestes et préparer un plan avec Ollama |
| [Atelier des 45 niches](docs/atelier.md) | La méthode pour en ajouter une |
| [Vérifier Tripudium](docs/verification.md) | Les tests et les outils de mesure |

## Crédits et licence

- Instruments enregistrés : [Versilian Community Sample Library](https://github.com/sgossner/VCSL), sous CC0. Le [relevé des prises](docs/timbres-sources.json) donne leur provenance.
- QR codes : [uqr](https://github.com/unjs/uqr), sous licence MIT.
- Plusieurs gestes viennent de [live codeurs](docs/algorave.md), dont DJ_Dave, Switch Angel, Kindohm, Renick Bell et Glossing. Aucun de leur code, aucune de leurs mélodies et aucun de leurs sons n’est inclus.
- La notation doit beaucoup à [TidalCycles](https://tidalcycles.org/) et [Strudel](https://strudel.cc/). Aucun de leur code n’est inclus.
- NDI® est une marque déposée de Vizrt NDI AB. Tripudium n’est affilié ni à Vizrt, ni à Pioneer DJ, ni à Resolume.

Le dépôt ne contient pas de fichier de licence. Le code de Tripudium reste donc protégé par le droit d’auteur, sans autorisation de réutilisation.

---

<p align="center"><sub>Le <i>tripudium</i> était une danse rituelle romaine où l’on frappait le sol du pied en cadence.</sub></p>
