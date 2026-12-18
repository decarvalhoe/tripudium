# Une partition, 45 directions musicales et des gestes en temps réel

## Essai de deux minutes

Lancer **Auto** en code live continu sur London, Paris, Berlin ou une autre niche. Aller dans **Agent → Jeu à deux**, passer A sur **Diriger**, puis cocher **Jeu continu**. Laisser **Écriture musicale** sur **Observer** pour entendre ce que les modulations seules apportent à la phrase. Regarder les noms des réglages en mouvement et ouvrir les potentiomètres de la ligne concernée.

- **Mouvement local** déclenche un essai ponctuel sur deux mesures. **Proposer** attend le geste du DJ. **Diriger** autorise le jeu direct.
- **Jeu continu** relance des courbes locales toutes les deux mesures sur les voix actives. Un filtre peut ouvrir l’appel, puis la réverbération prendre le relais sur une autre ligne. Ce jeu évite le kick, ménage la basse et laisse les gestes en cours se terminer. Il fonctionne hors ligne. La case est indépendante pour chaque platine.
- Toucher un potentiomètre à l’écran ou avec le MIDI reprend ce réglage. Les autres continuent. **Rendre** redonne le réglage au code. Décocher **Jeu continu** finit les courbes en cours. **Observer** retire les gestes de l’agent de la platine. L’arrêt remet les droits à zéro.
- **F8** garde les paramètres joués aux attaques dans la prise v2. La relecture fonctionne sans modèle. La partition seule ne contient pas cette interprétation.
- Pour un modèle connecté, actualiser aussi le relais du poste. Les anciens relais peuvent continuer à répondre par un seul indice. Les droits de modulation et le partage de la partition se règlent séparément.

## Ce qui dépend de la niche

Le compilateur, les voix, les techniques, les bornes des potentiomètres et les commandes MIDI restent communs. Chaque instrument offre les commandes que le pupitre de cette ligne sait jouer. Le DJ décide du périmètre. La grille de deux mesures est réservée aux modèles auxquels il a confié **un motif**. Le mode **Toute la partition** laisse écrire le langage complet. Une proposition de texte libre conserve son écriture.

Les 45 niches réutilisent les connaissances d’harmonie, d’orchestration et de scène. Elles décrivent une couleur, une voix à mettre en évidence, des appuis, des degrés de repos, une distance mélodique usuelle, des respirations et un moment de passage du thème. Par exemple London privilégie les contretemps et la tierce ou la septième du clavier. Berlin cherche une quinte commune et garde de la place après l’accord. Les huit styles généraux conservent leur fonctionnement.

Pour une même partition, un même motif et les mêmes entrées, la recherche de variations locales explore les mêmes possibilités musicales. Le moteur écoute les événements calculés après les masques, les accords, le suivi harmonique et les silences. Les préférences de la niche interviennent dans le classement. Une tension volontaire peut gagner. Le contrôle commun des collisions marquées peut encore solliciter le DJ. Une ligne gardée ou refusée reste prioritaire.

Le générateur historique de titres dispose encore d’arrangements, de palettes et de règles de composition propres à certaines niches. Cette séparation couvre les réponses aux motifs, l’évaluation, les relais et la modulation. Elle ne remplace pas ces auteurs de titres. Une grille locale peut s’abstenir sur une subdivision impossible à représenter fidèlement. Le texte complet reste disponible.

## Utiliser le même client dans toutes les niches

Les appels ci-dessous fonctionnent avec `TripudiumLive.request` dans la page ou comme objets JSON, un par ligne, avec [le client local appairé](ecriture-musicale.md). Les noms de commandes et les paramètres restent identiques sur A et B.

| Opération | Usage |
| --- | --- |
| `language.schema` | Découvrir la syntaxe, les instruments et les paramètres du studio. |
| `direction.read` | Lire le profil d’une niche avec `style`. Les timbres proposés donnent une couleur indicative. |
| `score.assess` | Comparer le même `code` sous plusieurs angles avec `style` et `bars` entre 1 et 16. Aucun changement de partition. |
| `score.read`, `score.diff` | Lire le titre et ses protections, contrôler les changements avant de proposer du texte. |
| `knobs.read` | Lire les réglages jouables de la platine, les mouvements en cours et les identifiants de la demande. |
| `knobs.play` | Confier plusieurs courbes au moteur local en une commande. La partition garde sa révision. |
| `meters.read`, `render.preview` | Vérifier les niveaux du mix ou préécouter une proposition. |

```js
const ask = request => TripudiumLive.request(request)
const code = 'bpm 126\nscale a minor\nkick "x*4"\nacid "0 ~ 2 ~ 4 ~ 2 ~" cut 680 reso 7'
for (const style of ['ldnSoul', 'berlinArc']) {
  const report = ask({ op: 'score.assess', style, code, bars: 4 })
  console.log(report.brief, report.heard)
}
```

`heard` compte les attaques et leurs appuis, les mesures actives des parties tonales hors basse, les fins tardives, les sauts larges et les fins monodiques sur une note de l’accord ou un degré préféré. Ces valeurs décrivent les événements de la partition. Elles ne mesurent ni le grain de l’instrument ni la réponse acoustique de la salle.

### Jouer deux potentiomètres sans réécrire la ligne

Exemple sur une ligne acid de la platine A, en lecture, après autorisation du DJ.

```js
const state = ask({ op: 'knobs.read', deck: 'A' })
const { session, title, revision, token, deck } = state
const index = key => state.knobs.findIndex(([voice, k]) => voice === 'acid' && k === key) + 1
const cut = index('cut'), reso = index('reso')
if (cut && reso) {
  console.log(ask({
    op: 'knobs.play', session, title, revision, token, deck, bars: 2,
    paths: [[cut, 4, 12, 7, -3], [reso, 0, -4, 3, 1]]
  }))
}
```

Chaque ligne de `knobs` contient la voix, le réglage et sa position de 0 à 100. Les lignes gardées et les potentiomètres tenus par le DJ sont exclus. Les indices commencent à 1. Une courbe commence par cet indice, suivi de 1 à 32 écarts entiers en points de pourcentage de la course du potentiomètre, entre −100 et +100. Les points sont répartis dans le temps, puis la courbe revient au code courant. Un déplacement de 10 sur une coupure suit sa course logarithmique.

Une commande accepte jusqu’à 16 courbes distinctes sur 1/16 à 8 mesures. En mode Diriger, sans `bar`, le mouvement commence sur l’horloge en cours. Préciser `bar` pour le caler sur une mesure future. En mode Proposer, le DJ accepte le groupe avant la mesure indiquée. Une cible invalide annule tout le groupe. Le même instantané peut être réutilisé pour plusieurs gestes jusqu’à une nouvelle lecture des potentiomètres, un changement de titre, de révision ou de droits. Relire l’état après une reprise du DJ. Une courbe en cours peut être redirigée depuis sa valeur actuelle.

Les modèles reçoivent `duet.knobs` et peuvent renvoyer les mêmes courbes dans `touch` pour la première phrase de huit mesures de leur plan. Une réponse vide laisse jouer la partition. Les relais individuels restent téléchargeables seuls. Une commande CLI passe par la boucle locale déjà appairée. Le client n’ouvre aucun accès distant.

Le moteur applique les paramètres sonores à l’attaque suivante et les paramètres rythmiques lors de la préparation de la mesure. Une note déjà déclenchée ne change pas rétroactivement de timbre. Les courbes visent les potentiomètres de timbre des lignes. Le master, les bus de mixage, les effets directs et les entrées matérielles ont leurs propres commandes. Les temps de réponse du fournisseur s’ajoutent à la préparation du plan. Les courbes déjà reçues s’exécutent sans nouvel appel.

## Passages entre titres et contrôles

**Relais par voix** se règle dans **Auto → Agent**. Sur une transition entre deux titres générés en code live continu, une seule ligne porte le kick quand elle peut prendre la relève. Une mesure sans kick au premier plan conserve la pulsation disponible de l’autre côté. Le filtre d’introduction d’un kick généré peut se rouvrir si la basse est absente au pivot. Les lignes gardées, une modulation du DJ et les partitions confiées au musicien ont priorité. L’arrivée du thème peut précéder ou suivre le grave. Un rappel de trois intervalles au maximum peut inspirer le titre suivant. Le mix hybride et les disques de la banque restent à part.

```sh
node tests/gestes-agent.cjs
node tests/client-live.cjs
node tests/dialogue-niches.cjs --six --json mesures.json
node tests/dialogue-niches.cjs --six --reference reference.html --json avant.json
node outils/ecoute-relais.cjs rendus --toutes
node outils/ecoute-aveugle.cjs rendus lecteur --dossier
```

Dans le lecteur, ouvrir `index.html` avec le dossier `clips` à côté. Une seule paire est chargée à la demande. Les touches **1**, **2** et **3** rejoignent le départ, le pivot et la sortie. **A** et **B** comparent le même instant. **M** marque un défaut. Exporter les avis avant de déplacer le dossier. L’ordre est tiré au sort. Chaque paire isole la répartition des voix dans le même mix, à −20 LUFS, avec quatre mesures de contexte de chaque côté.

## Bilan reproductible de la passe

La référence est le commit `304fcf1`. Six graines de test croisées avec les 45 niches donnent 270 sets et 540 passages. Les intentions alternent entre récit, profondeur et pression. Le banc réécrit les voix tonales hors basse aux mesures locales 25, 49 et 81, puis recompile les partitions. Les valeurs de la colonne harmonique comparent uniquement les fins monodiques que les deux versions ont modifiées, à graine, niche, voix et mesure identiques.

- Sur 1 391 fins comparables, 1 265 aboutissent sur une note de l’accord dans la référence et 1 356 avec le classement commun. En l’absence d’accord écrit, le banc utilise la triade de la gamme. Les passages brefs et les suspensions peuvent légitimement sortir de l’accord.
- Le moteur propose 1 379 variantes sur 1 508 lignes actives soumises, contre 1 385 auparavant. Il préserve les mesures vides et laisse intactes les mesures hors des deux emplacements choisis. Certaines lignes complexes restent sans réponse.
- Les 1 243 phrases de transition couvrent 9 943 mesures contenant au moins une frappe de kick. Toutes en gardent une ou plus. Les paires de frappes entre platines distantes de moins de 0,026 mesure passent de 31 215 à zéro. Les protections du DJ peuvent maintenir un chevauchement volontaire. Cette mesure de partition ignore les résonances et les queues d’effets.
- Pour la comparaison audio, 45 paires stéréo à 44,1 kHz ont été rendues sur une graine distincte par niche. La crête vraie maximale estimée après égalisation des niveaux est de −4,87 dBTP. Les écarts de grave au premier temps demandent encore une écoute, notamment sur la psytrance uplifting. Une seule paire par niche ne permet aucune conclusion générale sur la qualité.

Chaque ligne donne le nombre de fins sur l’accord avant et après, rapporté au même nombre de cas comparables. La dernière colonne identifie l’extrait d’écoute distinct de la série statistique.

| Niche | Avant | Après | Titres du lecteur | Mesures du relais | Graine |
| --- | ---: | ---: | --- | ---: | ---: |
| London · 2-step soul | 35/36 | 35/36 | Archway → Limehouse | 16 | 64117 |
| Paris · disco filtrée | 29/33 | 32/33 | Décalage → Dernier métro | 16 | 72036 |
| Berlin · dub techno | 27/29 | 28/29 | Draht → Magnet | 32 | 79955 |
| Bristol · jazz jungle | 26/28 | 26/28 | Underpass → Reel Three | 16 | 87874 |
| Croydon · dubstep profond | 56/64 | 61/64 | Turnpike → North End | 16 | 95793 |
| Gauteng · private school | 39/48 | 43/48 | Early Birds → Braamfontein | 32 | 103712 |
| San Juan · perreo 2004 | 58/71 | 68/71 | Callejón → En la Fila | 8 | 111631 |
| Vienne · dub downtempo | 16/18 | 18/18 | Das Fenster → Nachtbus | 16 | 119550 |
| Detroit · techno bass | 92/98 | 97/98 | East Transit → Afterimage | 8 | 127469 |
| New York · boogie dub | 31/37 | 33/37 | Yellow Cab → Eastbound | 16 | 135388 |
| București · deep dub | 19/24 | 23/24 | Lac → Umbră | 32 | 143307 |
| Techno · acid | 20/24 | 24/24 | Accent → Warehouse 12 | 16 | 151226 |
| Techno · hardgroove | 10/12 | 11/12 | Crossfade → Two Copies | 8 | 159145 |
| Techno · hypnotique | 46/50 | 50/50 | Iris → Long Exposure | 32 | 167064 |
| Techno · minimale | 47/48 | 48/48 | Skeleton → Wire Frame | 8 | 174983 |
| Techno · peak time | 27/27 | 27/27 | Mass → Curfew | 16 | 182902 |
| Techno · mélodique | 12/14 | 14/14 | Pale Signal → Evergreen | 32 | 190821 |
| Techno · schranz | 9/12 | 12/12 | Red Meter → Stamping | 8 | 198740 |
| Techno · industrielle | 38/48 | 48/48 | Foundry → Grit | 16 | 206659 |
| Techno · hard | 18/22 | 20/22 | Hammer → Bunker Choir | 16 | 214578 |
| Techno · broken | 15/17 | 17/17 | Slant → Light Switch | 16 | 222497 |
| Techno · EBM | 34/36 | 36/36 | March Order → Control | 8 | 230416 |
| Techno · deep | 39/39 | 39/39 | Grey Water → Faint Signal | 32 | 238335 |
| Techno · neo-rave | 5/6 | 6/6 | Orbital Road → Laser Grid | 16 | 246254 |
| Techno · bleep | 17/20 | 19/20 | Coal Yard → Tone Generator | 16 | 254173 |
| Techno · hi-tech soul | 12/12 | 12/12 | Second City → Grand Boulevard | 32 | 262092 |
| Hardcore · gabber | 23/24 | 24/24 | Maas → Container | 16 | 270011 |
| Psytrance · Goa | 49/49 | 49/49 | Banyan → Solar Monk | 16 | 277930 |
| Psytrance · full-on | 11/11 | 11/11 | Horizon Line → Carmel | 16 | 285849 |
| Psytrance · progressive | 32/34 | 34/34 | Northern Line → Slow Reveal | 32 | 293768 |
| Psytrance · offbeat | 19/21 | 21/21 | One Between → Playground | 8 | 301687 |
| Psytrance · twilight | 22/22 | 22/22 | Velvet Claw → Jackal | 16 | 309606 |
| Psytrance · forest | 21/24 | 23/24 | Hollow Log → Spore | 32 | 317525 |
| Psytrance · darkpsy | 19/24 | 23/24 | Static Choir → Parasite | 16 | 325444 |
| Psytrance · hi-tech | 22/24 | 24/24 | Overclock → Nanosecond | 16 | 333363 |
| Psytrance · psycore | 24/24 | 24/24 | Event Horizon → Swarm | 16 | 341282 |
| Psytrance · zenonesque | 27/31 | 31/31 | Salt Pan → Clockwork | 16 | 349201 |
| Psytrance · suomisaundi | 60/68 | 61/68 | Salmiakki → Midsummer | 16 | 357120 |
| Psytrance · psychill | 13/14 | 14/14 | Far Village → Tea Garden | 32 | 365039 |
| Psytrance · psybreaks | 22/22 | 22/22 | Liquid Metal → Night Crawler | 16 | 372958 |
| Psytrance · nitzhonot | 19/20 | 20/20 | Jaffa Night → Minaret | 16 | 380877 |
| Psytrance · tribal | 4/4 | 4/4 | Stone Path → Masked Dance | 32 | 388796 |
| Trance · raw | 41/41 | 41/41 | Analog Sun → Echo Park | 8 | 396715 |
| Psytrance · uplifting | 12/13 | 13/13 | Together → Open Arms | 32 | 404634 |
| Psytrance · psy-techno | 48/48 | 48/48 | Phase Two → Night Lab | 8 | 412553 |
