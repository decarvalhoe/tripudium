# Pont IA pour Windows

**État de la livraison** · Les sources de la fenêtre sont disponibles. La distribution Windows attend une identité d’éditeur reconnue. Le ZIP des sources GitHub et l’édition portable en ligne de commande sont distincts de cette distribution. Aucun exécutable de bureau n’est joint.

## Utilisation prévue de l’édition signée

1. Vérifie l’éditeur de `Tripudium.exe` dans les propriétés Windows du fichier, onglet **Signatures numériques**. Garde ensemble le programme, `index.html` et le dossier `src`. Node.js 22 ou ultérieur pour Windows x64 doit être installé dans Program Files.
2. Ouvre le pont avant le mix. La fenêtre indique séparément la présence d’un modèle dans Ollama et l’état des trois relais. **Vérifier les relais** ouvre ceux qui manquent. Si le port 17856 est occupé, vérifie la fenêtre déjà ouverte. Le studio Ableton peut lui aussi posséder le port.
3. Ouvre **Studio local** ou **GitHub Pages**. Le lien de la fenêtre se termine par `#pont`. Au premier départ, le studio cherche les agents. Il garde la musique en autonome tant que tu ne choisis aucun directeur. Une préférence enregistrée, y compris **Sans connexion automatique**, reste prioritaire. Le navigateur peut demander l’accès au réseau local.
4. Dans **Composition → Agent → Au départ du mix**, choisis le mode. Autorise le navigateur pour les abonnements et choisis le modèle. Les autorisations et les préférences sont propres à chaque origine. Les modes continus par abonnement ou API peuvent consommer du quota ou des crédits.
5. **Arrêter le pont** et la fermeture de la fenêtre libèrent les relais ouverts par cette fenêtre. Les services déjà en marche restent indépendants. En cas de coupure, rouvre le pont. Le studio en lecture peut récupérer le catalogue même après un premier échec. L’option **Relancer les relais** demande une vérification immédiate.

Le pont écoute uniquement sur `127.0.0.1`. Il faut ouvrir la fenêtre pour chaque session Windows. Il n’y a aucune tâche de démarrage. Une page web ne peut commander ni la fermeture de la fenêtre ni le lancement d’un programme de son choix. Le mode Claude API est facultatif. Pour lui fournir un fichier de clé personnel, arrête le pont, sélectionne le fichier dans la fenêtre puis redémarre le pont. Garde le fichier à part. Son contenu reste sur le poste pour l’authentification des appels au fournisseur.

## Vérification avant diffusion

Sur Windows x64 avec PowerShell 7, le compilateur .NET Framework et le SDK Windows, exécuter `./outils/windows/Construire.ps1 -Check`. Cette commande compile les sources en bibliothèque temporaire et ne crée aucun exécutable à distribuer.

La livraison demande `-Destination` (dossier inexistant sur le volume temporaire), `-Publisher` (empreinte du certificat public de signature de code du magasin personnel de l’utilisateur) et `-Timestamp` (URL HTTPS du service RFC 3161 de l’éditeur). Ne jamais mettre de secret dans le dépôt ou sur la ligne de commande. L’outil vérifie la chaîne, exige une racine dans `AuthRoot`, signe en SHA-256 et contrôle l’horodatage, l’identité et la politique Authenticode de Windows avant de livrer le dossier. Les empreintes des sept fichiers du studio et du pont sont compilées dans le programme. Une mise à jour nécessite une nouvelle signature.

Un service de signature distant nécessite une intégration distincte. Voir les [solutions de signature Windows](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options) et la [documentation de SignTool](https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool). Une signature valide ne garantit pas l’absence d’alertes de réputation.

## Essais

- `node tests/lanceur-portable.cjs --chrome` vérifie les ports isolés, le second lancement, les commandes de la fenêtre et la fermeture.
- `node tests/demarrage.cjs` vérifie le navigateur, les pannes au départ et en lecture, la reprise de contrôle et la révocation. Les options `--catalogue=codex` et `--catalogue=claude` consultent les clients installés. Les générations restent simulées et les autorisations des essais sont temporaires.
- `node tests/pont-poste.cjs --poste` demande des ports libres et un moteur Ollama actif. Chrome utilise un profil jetable et une sortie muette. Ajouter `--modele=nom-du-modele-local` pour demander une vraie direction musicale locale.
- Avant toute diffusion binaire, contrôler la signature dans Windows, lancer la fenêtre signée, vérifier les deux boutons d’ouverture, la reprise d’un mix et la libération des ports. Tester aussi le refus d’une copie dont un fichier du studio a été modifié.
