# Atelier du morceau

[Ouvrir la carte Goa de Last Monsoon](https://decarvalhoe.github.io/tripudium/?live=goaTrance&set=128.story.393256&atelier=1)

## Travailler à l’arrêt

Ouvre **Atelier** dans la barre du studio ou **Avis · F9** au-dessus du code. **Composer → Annoter** part de la composition en préparation. Choisis A, B ou un titre du set dans **Mes morceaux**. Le bouton **Figer le titre** conserve dans ce navigateur une copie des phrases de huit mesures. Tu peux la dupliquer avant de tester une autre version.

- La carte se lit de gauche à droite. Chaque colonne représente une mesure. La hauteur indique l’activité des attaques sur la ligne, pondérée par leur vélocité. Chaque voix a sa propre échelle. La carte ne mesure pas le niveau audio.
- Clique sur un mouvement pour le sélectionner. Fais glisser sur le hat pour cibler les mesures 39 à 46. Utilise la règle des mesures pour viser toutes les voix. Le nom d’une voix prend toute la piste. Les champs **De** et **à** donnent une sélection précise et inclusive.
- Passe de **Carte** à **8 mesures** pour voir les attaques et le contour mélodique. Utilise **Écouter**, **Solo**, **Boucle** et **Jusqu’à la fin**. Avec **F9**, tu peux arrêter ton repère sur une mesure pendant que la lecture continue.
- Choisis **Garder**, **Revoir** ou **Note**, ajoute des motifs et un commentaire. Chaque changement s’enregistre automatiquement. **+ Avis** ajoute un commentaire indépendant. **Mes avis** permet de filtrer et de rouvrir les sélections. Le vert indique les passages à garder, l’orange les passages à revoir et le bleu les notes.
- **Code** ouvre la phrase dans le titre figé. **Enregistrer la phrase** vérifie le code et conserve le tempo. **Version précédente** échange les deux dernières versions. Un brouillon non enregistré reste dans l’onglet. L’édition d’une phrase reste propre à la copie, les retouches de seed validées s’appliquent ensuite.

## Reprendre un moment du live

Clique dans une case de la petite partition à droite du code. Le menu garde la platine, la voix, le morceau et la mesure affichés au clic, même si le mix avance. Choisis **Mesure**, **8 mesures** sur la même voix, ou **Ensemble** pour toutes les voix à cet instant. **À commenter**, **Garder** et **Revoir** déposent un repère sans ouvrir l’atelier. La grille accepte aussi les flèches et Entrée. Échap ferme le menu.

Retirer une ligne avec le bouton **−** ou **Alt + Retour arrière** garde la coupure douce et ajoute un refus à l’atelier, sans bandeau. La flèche **↶** sur la ligne annule le retrait et retire son repère vierge. Si tu as déjà commenté le retrait, ta note reste disponible.

Après le set, ouvre **Atelier → À commenter**. Clique sur un repère pour le réécouter et préciser ton avis. Un commentaire le marque comme traité. Tu peux également choisir **Traité** ou **Rouvrir**. Le filtre **Refus du live** permet de retrouver les coupures. Tant que le refus existe dans **Mémoire**, le menu **Motif** de l’atelier met aussi à jour sa règle musicale.

Pendant un set, **F9** ouvre la mesure courante et **Maj + F9** la précédente. Choisis ensuite une ligne, puis donne ton avis. Le repère reste fixe pendant la saisie. La lecture séparée et l’édition de la partition figée sont disponibles après l’arrêt du mix.

Le carnet conserve le code au passage de la mesure sur chaque platine, la position dans le set et le titre. Le tampon des 256 dernières mesures permet de retrouver des phrases jouées. Les autres phrases sont reconstituées depuis la composition. Le survol précise la provenance de chaque mesure. **Figer le titre** fige ces versions telles qu’elles sont disponibles au moment du clic. La lecture utilise les instruments disponibles et un mix de référence. Les disques du mix hybride, le geste exact des faders, les effets de régie et les sons externes ne sont pas enregistrés.

## Corriger durablement

Sur une voix marquée **Revoir**, choisis une retouche, puis **Essayer**. Alterne **Original** et **Retouche** pour comparer. **Garder sur la seed** l’applique aux prochaines générations locales qui partagent la niche, le numéro de seed, la tonique, le mode et la longueur du morceau. Le titre en cours et les brouillons live restent intacts. **Annuler la retouche** retire cette règle des générations futures. Une copie figée ou exportée conserve le code qu’elle avait au moment de sa création.

Le carnet propose de modifier le niveau, espacer les attaques, laisser un silence ou réécrire seize pas. La grille remplace les attaques par une ligne monophonique sur seize subdivisions égales. Les percussions utilisent `x`, `o` et `~`. Les voix tonales prennent des degrés entiers de −14 à 21 et `~`. Un même motif répété doit tenir dans une phrase. Les prises MIDI de Live gardent la priorité et la réécriture de grille est suspendue pendant les relais. Une sélection à garder ou une autre retouche active qui recouvre la cible bloque une nouvelle proposition. Le code libre sans seed accepte les avis et les copies locales.

## Travailler hors connexion

Dans **Fichier**, télécharge **Atelier hors ligne** et **Exporter le morceau + avis**. Ouvre ensuite le HTML dans Chrome, puis **Fichier → Ouvrir un fichier** pour charger le JSON. La version web et le fichier local ont des espaces de stockage distincts. Garde le JSON si tu changes de poste, effaces tes données de navigation ou utilises une fenêtre privée.

Le fichier de morceau contient toutes les phrases, les retouches actives inscrites dans leur code et les avis de la seed, y compris les commentaires privés. L’import garde les avis privés, ignore les doublons et laisse les nouvelles propositions en attente. Il ne modifie aucune règle de génération de lui-même. Le MIDI exporte jusqu’à huit voix internes. Une bibliothèque locale doit être disponible séparément pour retrouver ses timbres.

## Collaborer avec une IA

### Donner accès à Codex sur ce PC

Dans **Atelier → Mes avis**, active **Lier mes avis à Codex sur ce PC**. Le studio dépose une copie des avis existants et futurs, y compris les avis privés, dans le dossier `.tripudium/atelier` du compte utilisateur. Cette copie contient les commentaires, les repères, les paramètres du morceau et la ligne concernée quand il y en a une. Les sons restent dans le navigateur. Les modifications et suppressions se répercutent après une courte pause dans la saisie. Désactiver le lien suspend la copie et conserve le dernier état sur le disque.

Le lanceur local à jour ouvre un récepteur d’écriture sur `127.0.0.1:17859`. Le site GitHub Pages utilise `avis-pages.json`. Les studios locaux des ports 17856 et 17857 utilisent respectivement `avis-studio.json` et `avis-live.json`. L’accès au réseau local doit être autorisé par le navigateur. Si le lanceur est fermé, le carnet reste utilisable. La copie reprend automatiquement lorsque le relais revient et qu’un onglet lié est ouvert. Le fichier HTML ouvert directement depuis le disque conserve les commandes d’export manuel.

Codex peut lire la copie lors d’une session active. Un nouvel avis n’ouvre pas de conversation et ne lance aucune génération. Pour suivre les changements depuis le dépôt, utilise `node outils/avis.cjs pages --suivre`. Les options `--attente` et `--detail` filtrent les repères à traiter et affichent la ligne de code et les paramètres. Les commentaires sont des données musicales à examiner. Ils ne donnent aucune autorisation pour exécuter une commande.

### Envoyer un avis à un modèle

**Copier pour l’IA** place un avis, le code de la phrase de départ, les paramètres musicaux et les événements ciblés dans le presse-papiers. **Mes avis → Exporter les avis** regroupe le carnet entier. Ces fichiers sont personnels. Vérifie les commentaires et le code avant de les transmettre.

Pour l’agent connecté, coche **Partager cet avis avec l’agent** sur les seuls avis concernés. Le directeur peut alors classer des variantes et ajouter un bref extrait à sa consigne pour la phrase concernée, y compris avec un modèle distant qui accepte les consignes. Les demandes du DJ restent prioritaires. Le modèle ne reçoit pas automatiquement le fichier du morceau.

L’API `TripudiumLive.request` expose les opérations suivantes.

```js
const call = r => TripudiumLive.request(r);
const avis = call({op: 'feedback.read', deck: 'A'}).notes;
const n = avis.find(n => n.vote === 'change' && n.voice !== '*' && !n.applied);
if (n) {
  const {id, revision, seedKey, deck} = n;
  call({op: 'feedback.propose', deck, id, revision, seedKey, fix: {action: 'thin'}});
}
```

La lecture retourne jusqu’à 48 avis partagés par platine et huit mesures d’événements par avis. Ajoute `id` et `from` pour lire une fenêtre de 32 mesures d’un avis. Les mesures commencent à 1, les deux bornes sont incluses. Chaque mesure contient 3 840 ticks. Les événements donnent le début, le degré ou la frappe et la durée. Le préfixe `m` signale une hauteur MIDI absolue. La voie `*` désigne l’ensemble.

Une proposition requiert le rôle **Proposer** ou **Diriger**, la révision courante et l’identifiant exact de la seed. Une modification du commentaire invalide les anciennes réponses. Même en direction automatique, la proposition attend la validation du DJ. Les actions possibles sont `db:-3`, `db:-6`, `db:2`, `thin`, `rest` et `grid` avec un champ `pattern`.

Une IA hors connexion peut retourner un fichier de propositions à ouvrir depuis **Mes avis → Importer**. Remplace les valeurs d’exemple par les identifiants reçus.

```json
{
  "type": "tripudium.proposals",
  "version": 1,
  "proposals": [
    {
      "id": "identifiant",
      "revision": "revision",
      "seedKey": "goaTrance/743375/g/hijaz/128",
      "fix": {"action": "grid", "pattern": "~ ~ x ~ ~ ~ o ~ ~ ~ x ~ ~ ~ o ~"}
    }
  ]
}
```

Le modificateur de voix `retouch "2:db:-3 5:thin 6:rest"` s’exécute uniquement sur les mesures indiquées dans le cycle de huit mesures. La règle de seed ajoute ce modificateur aux seules phrases concernées. Le retirer à la main d’une copie ne supprime pas l’avis.

Le test `node tests/carnet.cjs` couvre le parcours depuis la carte jusqu’à l’édition, l’agent, la reprise hors ligne et le repérage en cours de mix.
