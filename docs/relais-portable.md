# Tripudium sur un autre poste

Le [pont Windows avec fenêtre](pont-windows.md) est en attente d’une signature d’éditeur. Ce guide porte sur les sources portables. Les commandes ci-dessous ne constituent pas une application Windows signée.

## Premier mix

1. Extrais le dossier entier. Pour jouer en autonome, ouvre `index.html` dans un navigateur récent.
2. Pour les agents, installe Node.js 22 ou plus récent sur le poste du mix. Ouvre un terminal dans le dossier qui contient `index.html` et `src`. Lance `node src/demarrage.cjs --repair`. Aucun paquet npm à installer. Sous Windows, un double-clic sur `Relancer-Tripudium.cmd` donne le même résultat. Dans le dépôt, ce raccourci est dans `outils`.
3. Garde le terminal du lanceur ouvert. Dans le navigateur **du même ordinateur**, ouvre [le studio local](http://127.0.0.1:17856/?live=1). Pour cette version d’essai, utilise cette adresse afin de tester le studio inclus. La version publiée sur GitHub Pages évolue séparément et peut demander l’accès au réseau local.
4. Dans **Composition → Agent → Au départ du mix**, choisis le mode. **Sans connexion automatique** est le choix initial. **Connecter les agents uniquement** restaure les accès disponibles et te laisse la direction. Pour confier un set continu à un modèle, choisis sa famille et active le modèle voulu.

Un relais « prêt » confirme que le service local répond. La présence du moteur, de ses modèles et des droits du compte se vérifie séparément dans **Agent**. Le lanceur portable ouvre les relais locaux, sans installer de moteur, connecter de compte ou modifier le démarrage du système.

## Ce qu’il faut sur chaque poste

| Usage | Préparation |
| --- | --- |
| Studio seul | Navigateur récent avec audio et WebGL2. Les possibilités MIDI, audio et fichiers dépendent du navigateur. |
| Ollama | Lance Ollama localement avec un modèle de conversation. Dans **IA locale**, affiche les modèles et active celui que tu veux. |
| Abonnement | Installe le client en ligne de commande de ton fournisseur. Connecte-le avec ton propre compte et vérifie que le terminal reconnaît la commande `codex` ou `claude`. Dans **Abonnements**, autorise le navigateur. Pour conserver l’accès après un redémarrage, accepte la reconnexion. |
| Claude API, facultatif | Au premier lancement, ajoute `--claude "/chemin/prive/cle.txt"` à la commande. Fournis le chemin d’un fichier personnel contenant une seule clé. Garde ce fichier hors du dossier à partager. Le pont standard conserve ses limites. |

Les modes continus par abonnement ou par API peuvent consommer du quota ou des crédits. Les vérifications de liaison ne demandent aucune composition. Pour rétablir une session, le studio peut redemander la liste des modèles. Les comptes, les autorisations du navigateur et les préférences restent propres à chaque installation. L’adresse locale et le site public ont des autorisations distinctes.

## Relancer sans interrompre le son

Le [studio Ableton](http://127.0.0.1:17857/?ableton=1) peut utiliser les mêmes relais sur le même poste. Lance `Tripudium-Ableton.cmd` ou `node outils/direct-live.cjs --agents` depuis le projet complet. Les autorisations de chaque origine restent indépendantes.

Les relais gérés par le lanceur restent disponibles après huit heures sans activité. Les sessions des modèles ont toujours leur propre expiration. Le lanceur interroge le catalogue local d’Ollama pour distinguer un relais ouvert d’un moteur indisponible. En lecture, le contrôle d’une session locale vérifie également la présence de la version du modèle choisie. Ces contrôles ne génèrent aucune musique et ne prolongent pas les sessions.

- **Le mix joue encore.** Dans **Composition → Agent**, clique sur **Relancer les relais**. Le bouton fonctionne aussi avant la lecture. Le studio conserve le set et le modèle déjà choisi.
- **Tu as choisi la connexion automatique.** Pendant la lecture, le studio vérifie normalement la session toutes les 30 secondes. En cas de panne, il tente de la rétablir, puis espace les essais de 5 à 90 secondes. Une demande en cours reste prioritaire. Un abonnement à la demande attend ta prochaine consigne. Une autorisation révoquée nécessite ton accord.
- **Le terminal a été fermé ou la machine a redémarré.** Relance la même commande ou le raccourci, puis clique sur **Relancer les relais**. Une page web ne peut pas créer seule un processus sur le poste. Le mode portable ferme ses propres relais avec le terminal.
- **Un lanceur est déjà ouvert.** Une deuxième exécution avec `--repair` demande à l’instance existante de vérifier ses relais. Son studio et sa configuration restent en place. Pour changer de version ou de fichier de clé, attends la fin du set, arrête l’ancien lanceur avec Ctrl+C puis ouvre le nouveau.
- **Tu veux reprendre la main.** Appuie sur **M**. **Revenir en autonome** désactive aussi la reprise aux prochains départs. Les liens de sets partagés et le tutoriel temporaire restent à l’écart de la connexion automatique.

Le studio et les relais écoutent sur la boucle locale de chaque poste. Le lanceur utilise le port 17856, Ollama le relais 17854, les abonnements le 17855 et l’API facultative le 17848. L’adresse locale sur une tablette désigne la tablette elle-même. Ne publie pas ces ports sur le réseau.

## Périmètre de compatibilité

| Environnement | Vérification |
| --- | --- |
| Windows et Linux sous WSL | Même lanceur testé sous Node.js 24, avec dossier vierge, chemin contenant des espaces, ports isolés, relance et refus d’une origine étrangère. |
| Chrome Windows | Coupure pendant un set, reprise manuelle, veille, abonnement autorisé, API et absence de nouvel envoi de la consigne testées avec des réponses simulées. |
| Linux natif et macOS | Même commande prévue. À valider sur machine dédiée avec les clients installés, la sortie de veille, la fermeture et la reprise pendant un set. |
| Mobile, tablette, poste verrouillé | Studio autonome selon les fonctions du navigateur. Le contrôle d’un relais distant demanderait un service distinct avec authentification et révocation par appareil. |

Avant de déclarer une plateforme compatible, tester depuis un profil neuf, puis en lecture avec un modèle réel. Vérifier la conservation du set et des commandes manuelles après coupure, l’absence de doublon de génération, la reprise après veille et l’arrêt volontaire. Les raccourcis natifs et le lancement automatique au démarrage du système restent des options à étudier par plateforme.
