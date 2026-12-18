# Jouer le mix et préparer un titre

## Essai en deux minutes

1. Dans **Auto → Agent → Jeu à deux**, choisir **Diriger** sur A, puis **Bus + EQ**. Laisser B en observation. Pour écouter les gestes seuls, laisser aussi **Écriture musicale** sur Observer.
2. Choisir **Agent A** dans **Effets globaux**. Cliquer **Mouvement local** pour essayer deux mesures. Cocher **Jeu continu** pour laisser le studio phraser les réglages entre deux réponses du modèle. Les mouvements disponibles dépendent des lignes qui jouent.
3. Dans le code, ouvrir la modulation d’une voix, puis **Tranche**. Le sélecteur permet de transférer cette ligne entre **Batterie**, **Grave**, **Harmonie** et **Textures** pour ce titre. Vérifier l’effet d’un envoi vers l’écho ou la réverbération sur une seule voix.
4. Reprendre le panoramique à la main. Les autres mouvements finissent leur trajet. Pour restituer les réglages d’une ligne, utiliser sa commande **Rendre**. Pour l’EQ de la platine et les effets globaux, utiliser **Rendre EQ et effets à l’agent**. **Observer** retire le mandat et arrête ses gestes. Les droits sont réinitialisés à l’arrêt.
5. Pour garder le jeu, fermer la fenêtre Agent puis utiliser **F8** au début et à la fin de la prise. **Maj + F8** ouvre la bibliothèque. Exporter le fichier `.tripu` avant de recharger une page temporaire. Les gestes sont enregistrés sous forme de valeurs. La relecture ne demande aucun modèle.

Un seul agent reçoit les effets globaux à la fois, y compris lorsque les deux platines jouent. Ils concernent la salle entière. Le casque, le crossfader, le volume de sortie, les commutateurs de piste et les entrées physiques restent sous contrôle du DJ. Les niveaux des voix et de chaque platine, eux, font partie du mandat **Bus + EQ**. La première connexion d’un modèle au set peut reprendre ce mandat. Un changement de modèle impose de le redonner.

## Sortir une section et la préparer au casque

Ouvrir une ligne qui joue puis **Tranche**. Dans le bas du panneau, **Groupe** indique la section de cette voix. Le sélecteur déplace seulement la ligne choisie. Le nombre de voix et la position du fondu apparaissent à côté. Survoler ce nombre pour voir les voix.

- **Sortir** baisse le groupe sur 1, 4, 8 ou 16 mesures à partir du prochain temps. Les envois baissent avec les voix, les répétitions déjà parties peuvent finir. Le fader à 0 % correspond au silence. Le filtre et les proportions de niveau restent propres à chaque voix.
- **Ramener** fait le trajet inverse. On peut inverser un mouvement en cours. Reprendre le niveau d’une tranche pendant le fondu la détache du mouvement jusqu’au retour. Les autres continuent. Quand le DJ tient le niveau du groupe, l’agent peut encore toucher ses autres paramètres. Le champ `mix.fades` de `knobs.read` donne la position, la cible, la durée et les exceptions.
- **CUE** envoie le groupe au casque avant le fondu. Pour isoler le groupe, désactiver le CUE de platine et régler le mélange casque côté préécoute. Une préécoute de voix remplace celle du groupe sur cette platine. Préparer les sorties à l’arrêt dans **Sorties**. Utiliser les canaux 3–4 sur une interface adaptée, ou le mode séparé gauche/droite avec le câblage correspondant. En mode master stéréo seul, la commande de groupe signale le casque inactif.
- Dans **Pad MIDI**, associer **Groupe · sortir ou ramener** et **Groupe · préécouter**. Ces deux raccourcis suivent la voix sélectionnée, même avec le panneau fermé. La durée reste celle choisie dans Tranche. Le changement de titre libère le groupe. Le DJ peut utiliser ces commandes quel que soit le mandat de l’agent.
- Le fondu est enregistré dans les niveaux de la prise F8. Le choix du casque reste local. Les groupes couvrent les voix du code live. Les disques, le micro et l’entrée ligne gardent leur routage propre.

## Une commande pour plusieurs gestes

`knobs.read` renvoie les positions de la platine et, dans `mix`, les droits actifs et la composition des groupes. Le modèle reçoit les adresses disponibles dans `duet.knobs`. Un geste prend la forme d’écarts en points de pourcentage par rapport au réglage écrit. L’horloge locale interpole et ramène la commande à sa base. Chaque membre d’un groupe garde son propre point de départ.

| Cible | Paramètres proposés |
| --- | --- |
| Une voix | timbre de l’instrument, puis `busdb`, `buspan`, `bushp`, `busecho`, `busspace` |
| `kit`, `lowend`, `tonal`, `texture` | mêmes cinq paramètres avec le préfixe `group` |
| `deck` | `level`, `trim`, `low`, `mid`, `high`, `filter` |
| `master` | `bass`, `presence`, `air`, `width`, `feedback`, `time`, `room`, `duck` |

Les groupes envoient la même courbe à plusieurs tranches éligibles. Ils n’ajoutent aucun étage de gain. Le filtre de tranche suit une échelle logarithmique. Le délai choisit un quart, un demi, trois quarts ou un temps. Éviter de changer sa division pendant une répétition si l’on souhaite une queue stable. Le temps de réponse d’un modèle externe n’intervient plus après réception du geste.

Exemple sur A en mode Diriger avec les deux autorisations. Choisir une voix présente dans la partition à la place de `hat` si nécessaire.

```js
const ask = r => TripudiumLive.request(r);
const board = ask({op:'knobs.read',deck:'A'});
const at = (v,k) => board.knobs.findIndex(([voice,key]) => v===voice && k===key)+1;
const paths = [
  [at('hat','busecho'), 0, 4, 12, 1],
  [at('deck','high'), 0, -3, -2, 0],
  [at('master','feedback'), 0, 1, 4, 1]
];
if (paths.every(([index])=>index)) {
  const {deck,session,title,revision,token} = board;
  console.log(ask({op:'knobs.play',deck,session,title,revision,token,paths,bars:2}));
}
```

Les adresses commencent à 1 et appartiennent à cette lecture. Relire après une modification des droits, de la cible ou d’un groupe. Une commande peut réunir 16 courbes de 32 points chacune sur 1/16 à 8 mesures. Une même cible visée à la fois par sa tranche et son groupe refuse le lot entier. Un réglage repris pendant le jeu quitte seul le mouvement.

## Composer sans toucher aux platines

Les 45 niches partagent le calcul des titres, leur ordre, les limites d’énergie, la mémoire des répétitions et le rendu de la partition. Chaque niche conserve ses instruments, ses formes, ses choix de tonalité et ses règles de phrasé. Les choix du plan et les ajustements du mix en concert restent deux étapes distinctes.

```js
const first = TripudiumLive.request({
  op:'title.compose', style:'ldnSoul', planSeed:64117, slot:3, phrase:6
});
if (first.ok) {
  console.log(first.name, first.section, first.code);
  const answer = TripudiumLive.request({
    op:'title.compose', recipe:{...first.recipe, energy:4}, phrase:7
  });
  console.log(answer.code);
}
```

- `planSeed` choisit un plan reproductible de huit titres, entre 1 et 999999. `slot` sélectionne le titre de 1 à 8. Sa graine propre se trouve dans `recipe.seed`.
- `arc` accepte `wave`, `rise` ou `peak`. `length` vaut 64, 128 ou 256 mesures. `bpm` prend par défaut le tempo de la niche. Par défaut le plan suit `wave`, le titre dure 128 mesures et les positions commencent à 1.
- `phrase` choisit huit mesures. La réponse contient la partition compilable, la recette, la section, le nombre de phrases et, sur génération depuis le plan, la transition suggérée. Pour reprendre le titre, envoyer seulement `recipe` et `phrase`. Les quatre accords et les huit pas du motif restent modifiables.
- La prévisualisation ne charge aucune platine. Les permissions de [proposition et d’écriture](ecriture-musicale.md) s’appliquent séparément. Le mix du concert peut ensuite adapter le niveau, la distribution instrumentale et les chevauchements.

## Vérifier ce que joue Ollama

Le panneau **IA locale** affiche **Commandes nommées** quand le relais local connaît cette version. Un ancien relais peut encore choisir un geste simple ou compter les commandes par numéro. Pour le mettre à jour, hors prestation, remplacer le relais par [la version courante](../src/ollama.cjs), redémarrer son processus et refaire **Voir les modèles**.

1. Dans un set en code live, couper **Jeu continu** sur les deux platines, laisser l’écriture sur Observer et choisir **Diriger** sur A. Cela isole les gestes de l’IA des mouvements du navigateur. Autoriser **Bus + EQ**, puis **Agent A** sur les effets.
2. Dans **IA locale**, choisir un modèle installé et **Activer en continu**. Lire le modèle, la mesure et les commandes dans **Jeu à deux**. Un modèle peut aussi laisser passer une phrase.
3. Après le départ du geste, ouvrir **Dernier geste joué par Ollama**. Le premier tableau contient les écarts demandés par le modèle. Le second donne les écarts programmés après dosage et répartition des groupes. Une courbe programmée peut rester inaudible si sa voix se tait, si son effet est fermé ou si la commande est en butée.
4. **Dosés par réglage** conserve la forme des courbes en réduisant les grandes excursions. Par exemple, une demande de 25 points sur les médiums est ramenée à 5 points, soit 1,8 dB. **Amplitude brute** transmet les valeurs d’origine dans les bornes de chaque réglage. Ce choix concerne les prochaines commandes Ollama. Les commandes manuelles, les prises et les autres fournisseurs gardent leur propre fonctionnement.

Le modèle reçoit les noms exacts des commandes disponibles et leurs positions. Les suggestions tournent avec la phrase. Tous les réglages autorisés restent accessibles. Le relais traduit les noms en adresses de la lecture en cours, rejette les cibles inconnues ou dupliquées et ignore les courbes entièrement nulles. Il ne complète pas la réponse avec des gestes préfabriqués.

La propriété `history` de `TripudiumLive.inspect('A')` distingue la provenance (`source`), le modèle, les écarts reçus (`requested`) et ceux programmés (`paths`). Pendant le geste, `knobs.read` expose dans `activity` les valeurs écrites et effectives. Les valeurs effectives sont les consignes du moteur, avant le lissage des paramètres audio. `meters.read` donne les niveaux à la sortie.

### Confier quelques réglages à Ollama

Une fois le modèle activé, ferme la fenêtre Agent avec Échap. Dans la barre de consigne, **+ Cible** insère une commande disponible sur la prochaine platine. Termine le nom par `+` pour monter, `-` pour descendre, ou laisse le modèle choisir le sens. Par exemple, sur London Soul avec les bus, l’EQ et les effets autorisés, essaie cette consigne.

```text
@hat.busecho+ @deck.mid- @master.feedback+ Appel du charley puis réponse tardive du délai
```

Le modèle choisit les valeurs et les silences autour de chaque courbe. Seules les modulations Ollama de cette consigne sont ciblées. Les changements d’arrangement, les droits d’écriture, le jeu continu du studio et tes gestes restent indépendants. Pour isoler le modèle, désactive le jeu continu et laisse l’écriture en lecture seule.

Les cibles forment un ensemble de 1 à 16 commandes. Une ligne gardée, une cible absente, une direction incorrecte ou deux commandes agissant sur le même paramètre empêchent le lot de jouer. Une consigne refusée à la saisie laisse le plan précédent intact. **Effacer** annule les propositions en attente. Une courbe déjà lancée finit son retour ou cède immédiatement la place à ta main. Si le bouton manque, actualise aussi le relais local.

### Faire évoluer le mix sur les trois phrases

**Relancer le mix toutes les 8 mesures** est activé par défaut avec un relais compatible. Ollama prépare un plan de trois phrases et les courbes de la première. Au passage des deux phrases suivantes, il peut répondre sur le mix seul. Il reçoit le mouvement prévu, les commandes disponibles, les attaques récentes et les crêtes signées du dernier geste programmé sur ce titre. Ce retour décrit des commandes, sans envoyer d’audio. Une proposition en retard est écartée. Le studio continue à jouer.

Une consigne **1 plan** reste liée aux trois phrases acceptées. Le mode **En continu** prolonge le mandat sur les plans suivants. Les relances supplémentaires concernent exclusivement Ollama. Décocher la case retire la prochaine relance en attente et conserve le plan musical. Les autorisations **Observer**, **Proposer** et **Diriger** restent prioritaires.

**Garder le grave stable en jeu libre** retire le panoramique, la réverbération et le délai du kick et des basses pour les prochaines demandes libres. Cela inclut les groupes qui contiennent ces lignes. Les autres commandes du groupe restent disponibles. Une cible explicite garde la priorité. Cette option ne modifie ni le MIDI ni le réglage physique des sorties.

## Contrôles reproductibles

- `node tests/groupes-live.cjs` vérifie les fondus des quatre durées, le trajet du casque, les pads simulés, les dimensions du panneau et la prise du fondu.
- `node tests/bus-agent.cjs` vérifie les paramètres Web Audio, les groupes, les prises en main, la conservation du casque et l’export F8.
- `node tests/gestes-agent.cjs` vérifie la première connexion d’un modèle simulé, quatre mouvements synchronisés, les droits des relances et le retrait du geste suivant.
- `node tests/ollama-live.cjs nom-du-modèle` utilise le modèle déjà installé dans Ollama avec un relais de test isolé et Chrome muet. Il vérifie trois lots consécutifs à huit mesures d’intervalle et affiche le délai des réponses. Sans nom de modèle, ce test est ignoré.
- `node tests/titres-communs.cjs --reference ancien-index.html` compare les plans et le jeu continu, puis compile les phrases sur trois durées. Sans référence, seule la version courante est nécessaire.
- `node tests/dialogue-niches.cjs --six` contrôle le phrasé et les transitions. Les mesures ne permettent pas de juger le timbre en salle.
