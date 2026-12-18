# Écrire en direct avec le DJ

La partition de A et celle de B sont indépendantes. L’agent peut écrire le langage du studio, du rythme d’une seule voix à la totalité d’un titre. La session décide du moment où le texte devient musique. Les [gestes de modulation](agent-local.md) et les droits d’écriture se règlent séparément.

En code live continu, les [relais musicaux](relais-musicaux.md) permettent au DJ de suivre la préparation d’une sortie, le partage des voix entre les platines et le rappel d’un motif dans la gamme d’arrivée.

## Premier essai sans fournisseur

1. Lancer **Auto** et ouvrir **Agent → Écriture musicale**. Choisir **Proposer** sur A et garder **Observer** sur B.
2. Cliquer sur **Réponse locale**. La ligne du haut est celle qui joue. La ligne verte est la proposition. **Écarter** laisse la partition intacte. Une nouvelle demande après **Écarter** fait défiler les variantes compatibles lorsqu’il y en a plusieurs. **Mémoriser le refus** enregistre la ligne proposée pour la niche en cours et ouvre la fiche de motif. La ligne jouée reste intacte. Tu peux compléter ou oublier ce refus plus tard dans Mémoire.
3. Dans **Sorties**, préparer un routage casque avant le concert. **CUE** y envoie deux mesures de la partition proposée. En stéréo principale seule, **Mesurer** calcule la crête et le niveau RMS en dBFS sans lancer le son. Ce rendu isolé représente la partition écrite. Les faders du live, les gestes maintenus et le reste du mix changent ce qui sera entendu dans la salle.
4. Cliquer sur **Jouer**. La décision porte sur le titre, la révision et la mesure indiqués. Une proposition sans date rejoint la grille de quantification du studio. Un bouton **Revenir à la partition précédente** propose la version juste avant l’écriture tant que la révision n’a pas changé. En mode Proposer il faut confirmer cette restitution.
5. Pour entendre une autre idée, ouvrir **Essayer un code** puis **Copier le code joué**. Modifier le texte et le soumettre. Si le titre change, le texte reste visible. Relire la nouvelle partition avant de reformuler la proposition.
6. Pour une intervention à la main, garder le potentiomètre de coupure d’acid en changeant son rythme. La main du DJ reste active. **Rendre** remet le paramètre sur la trajectoire du code. Une prise F8 enregistre les partitions jouées et leurs modulations, y compris quand le modèle est déconnecté au moment de la relecture.

Observer laisse l’écriture de cette interface désactivée. Proposer exige le geste du DJ. Diriger programme le code valide. Une augmentation importante des frottements de demi-ton tenus ou des attaques simultanées entre basse et kick dans les propositions du modèle demande tout de même l’avis du DJ. Ces réglages concernent les nouvelles opérations de partition. Le générateur et la direction du set conservent leurs commandes habituelles. L’arrêt remet les droits sur Observer.

## Restreindre l’écriture à un motif

Sous **Écriture autorisée**, choisir par exemple **Motif de hat**. Ce réglage concerne aussi le client et la saisie de proposition. La partition complète, les autres voix et les changements de son sont alors protégés. Le DJ reste libre de modifier les éditeurs. Changer la cible retire la proposition en attente.

Le modèle connecté reçoit une grille à remplir. Il renvoie deux mesures de seize pas. Une percussion admet une frappe `x`, une note fantôme `o` ou un silence `~`. Pour une voix mélodique, chaque pas est un silence ou un degré de la gamme de −7 à 14. Le studio compare plusieurs réponses à la ligne effectivement jouée, conserve les réglages et replace les variations dans la phrase d’origine. Une grille adaptée est signalée. Une mesure vide isolée peut reprendre le dessin du morceau. Deux mesures entièrement vides valent abstention. Le client et le panneau de saisie acceptent aussi le langage des motifs avec ses subdivisions et ses polyrythmies.

Voir le [premier protocole d’écoute](ecoute-reponses.md) et le [guide des 45 niches et du pilotage rapide](dialogue-niches.md). Les commandes `direction.read` et `score.assess` distinguent les intentions musicales du vocabulaire de la partition.

## Essayer depuis un poste avec Ollama

Avec Node.js 22 ou ultérieur et Ollama déjà installé, lancer `node outils/studio-local.cjs --ollama` depuis le dossier du projet. Ouvrir [le studio local d’essai](http://127.0.0.1:17853/?live=acidTek&set=128.peak.141425). Le lanceur écoute sur la boucle locale et ne contacte aucun modèle à l’ouverture. Il démarre le studio sur 17853 et le relais musical sur 17854. Si le relais de cette version est déjà actif, lancer seulement `node outils/studio-local.cjs`. Arrêter le lanceur avec Ctrl+C. Pour utiliser en même temps le client JSON, l’ouvrir dans un deuxième terminal.

## Demander une variation au modèle

Choisir et activer le fournisseur dans Agent. Activer une fois **Partager la partition** sur les platines voulues. Une consigne possible est « Garde le motif acid et le kick. Réponds une octave plus bas dans les silences, termine par un temps vide. » Le plan suivant peut comporter du code pour sa première phrase, sur la platine concernée. Utiliser les relais de cette version pour Ollama et les abonnements. Avec Claude API, la direction continue utilise le pont existant. Les coûts et les limites du fournisseur s’appliquent. L’écriture enrichit la demande de plan existante.

En écriture, le champ facultatif `phrase` expose deux mesures calculées sur la partition disponible. Sur une grille numérotée de 0 à 15, `motif` donne les attaques de la cible, `kick` celles du kick présent parmi les autres voix et `open` les pas sans attaque concurrente. `tones` donne les classes de hauteur du premier accord de chaque mesure, avec do égal à 0, ou de la triade de la gamme par défaut. Un pas sans attaque peut encore contenir un son tenu.

Quand le partage est actif, le modèle reçoit les lignes jouées de cette platine, les noms des lignes gardées et des commandes tenues, les attaques récentes, l’état de la dernière proposition et les noms des blocs touchés sur ce titre, les niveaux du master et le vocabulaire du langage. Les commentaires et le texte en cours de saisie sont exclus. Le studio omet la partition si elle dépasse 6 800 caractères une fois condensée, référence un son personnel ou change de titre avant la première phrase visée. L’envoi de la consigne elle-même reste régi par les paramètres du fournisseur.

En mode **Toute la partition**, le champ facultatif `write` de la réponse contient les blocs à ajouter ou remplacer, un par ligne. `-hat2` supprime cette voix. Un signe `=` au début annonce une partition complète. Une chaîne vide laisse composer le studio. L’agent conserve les réglages des voix dont il réécrit le motif en répétant leur ligne entière. Une erreur dans le code écarte l’écriture. Le plan musical ordinaire peut encore jouer. Une réponse absente laisse le moteur poursuivre le set.

## Brancher un client local

Avec Node.js depuis le dossier contenant `index.html`, exécuter

```sh
node outils/tripu.cjs live
```

Ouvrir **Agent → Écriture musicale → Client local** et y coller le code temporaire de son propre terminal. L’appairage autorise le processus à **lire les deux partitions appliquées, y compris leurs commentaires**, les propositions et les niveaux. Les brouillons restent dans les éditeurs. Choisir les droits d’écriture de A et de B dans le panneau. Le partage destiné aux modèles est un choix séparé.

Le terminal reste ouvert. Fournir un objet JSON par ligne sur l’entrée standard, puis lire la réponse sur la sortie standard. Les indications de connexion sont sur la sortie d’erreur. L’agent qui lance ce processus conserve les trois flux et ne transmet pas le code d’appairage à un fournisseur. La liaison utilise un port temporaire sur 127.0.0.1. Un navigateur peut demander d’autoriser le réseau local. **Déconnecter**, l’arrêt ou la fermeture du client terminent la liaison. Un nouveau client exige un nouvel appairage. Les outils hors ligne `schema`, `check` et `preview` restent indépendants.

```jsonl
{"op":"capabilities.list"}
{"op":"language.schema"}
{"op":"score.read","deck":"A"}
{"op":"score.compile","code":"bpm 142\nkick \"x*4\"\nacid \"0 ~ 7 ~\" gain .2","bars":2}
```

## Même API dans le studio

Une requête est un objet de données. Le client local et `TripudiumLive.request` utilisent les mêmes opérations et les mêmes contrôles. Le navigateur sait aussi lire les valeurs des potentiomètres avec `TripudiumLive.inspect('A', 2)`. Pour un exemple sur une voix hat existante, sélectionner Proposer. Choisir **Toute la partition** pour cette réécriture de ligne complète. Le client lit la version courante et vérifie la différence avant de la soumettre.

```js
const ask = req => TripudiumLive.request(req)
const {session, deck, title, revision} = await ask({op:'score.read', deck:'A'})
const cible = {session, deck, title, revision}
const edits = [{key:'hat', text:'hat "~ x ~ <x ~>" gain .27 decay .09'}]
const essai = await ask({...cible, op:'score.diff', edits, bars:2})
if (essai.ok) {
  const id = crypto.randomUUID()
  const reponse = await ask({...cible, id, op:'score.patch', edits})
  if (reponse.ok) console.log(await ask({op:'proposal.status', id}))
}
```

| Requête | Données et résultat |
| --- | --- |
| `title.compose` | Générer [un titre ou une phrase](bus-et-titres.md) avec la même écriture que les sets, sans changer le mix. |
| `capabilities.list`, `language.schema` | Opérations, droits, formes des motifs, vocabulaire, instruments, sons intégrés, échelles et bornes du compilateur. |
| `session.snapshot`, `score.read` | Les deux platines ou une seule avec `deck`. Identité, révision, texte, lignes protégées, commandes tenues, mesures, historique récent, proposition et dernière décision. |
| `score.compile` | `code`, `bars` de 1 à 16 et `events` facultatif. Renvoie voix, positions et hauteurs des attaques ou une erreur de ligne. |
| `score.diff` | Identité de la platine et `code` ou `edits`. Compile et compare. La simulation seule ne confère aucun droit de jouer. |
| `score.replace` | Identité, `id` et `code` entier du programme. |
| `score.patch` | Identité, `id` et `edits`, un tableau de blocs `{key,text}`. Pour changer uniquement un motif, utiliser `{key:'hat', pattern:'~ x ~ <x ~>'}`. Ce format est exigé si la lecture renvoie `patternOnly:'hat'`. Le nom de voix numéroté ou le nom d’une directive globale identifie le bloc. Les continuations avec `|` appartiennent au même bloc. `text:null` retire le bloc. Tout le lot est vérifié ensemble. |
| `proposal.status`, `proposal.cancel` | `id` de la demande. L’auteur peut annuler sa proposition avant programmation audio. Seul le DJ peut accepter dans le panneau. |
| `render.preview` | `id` de la proposition en attente. Renvoie le niveau du rendu de deux mesures sans sortie audio. L’écoute casque se déclenche côté DJ. |
| `meters.read` | `deck` et niveaux stéréo après fader et au master. Crête et RMS instantanés en dBFS sur 2 048 échantillons, silence indiqué par `null`. |

### Échéance et reprise

L’identité comporte `session`, `deck`, `title` et `revision` issus de la dernière lecture. La mesure facultative `bar` commence à 1 et doit se trouver entre `nextBar` et `nextBar + 64`. Diriger sans date laisse une mesure de marge. Proposer sans date expire après seize mesures ou au changement de révision. La mesure est attribuée lors de l’acceptation. L’écriture doit conserver le tempo de la platine en lecture. Un seul lot est en attente par platine. L’écriture de A et celle de B sont deux transactions distinctes.

Le studio vérifie la cible au dépôt et au départ. Un brouillon, un refus mémorisé applicable, une ligne gardée, un titre remplacé ou une transition déjà engagée peuvent entraîner le retrait. Un réglage tenu reste prioritaire sur le nouveau texte. La voix tenue ne peut pas disparaître. À la frontière d’une phrase, un lot ciblé est fusionné avec les nouvelles voix de l’arrangeur. Seuls les blocs visés sont remplacés. Le remplacement complet livre son texte entier. Le DJ peut encore modifier le texte après le départ.

Une erreur contient `ok:false`, `error.reason`, un message et la ligne si elle est connue. Le journal de session retient les 96 dernières demandes enregistrées. Réutiliser exactement la même requête retrouve sa décision, y compris après un refus. Utiliser un nouvel identifiant pour changer la demande. Une commande passe par `waiting` si elle attend le DJ, puis `ready`, `applying` à la remise au planificateur audio et `applied` à la mesure jouée. Les statuts de conflit demandent une nouvelle lecture. L’état `applied` décrit le programme chargé, même si son fader est baissé.

### Vérifications reproductibles

Lancer `node tests/ecriture.cjs` puis `node tests/client-live.cjs` avec Chrome et `playwright-core`. Les tests de fournisseur utilisent des réponses simulées. [Suivi de réception sur GitHub](https://github.com/decarvalhoe/tripudium/issues/24).
