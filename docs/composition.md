# Composer en live coding

Ce guide réunit les procédés relevés dans la documentation, les bibliothèques et les récits de musiciens autour de Strudel et TidalCycles, et leur équivalent dans Tripudium. Recherche du 13 décembre 2026.

## Aller directement aux voix

L’en-tête du code généré se replie jusqu’à la première voix. **Généraux** ou **F7** le rappelle. En haut de **Composition**, **Scène** ou **F2** consacre l’écran au code. **F4** alterne entre une et deux platines. **F6** masque la barre, les trois points la rétablissent. **Maj + Échap** arrête immédiatement le son dans Composition.

Clique sur un numéro de voix ou son nom pour ouvrir les potentiomètres. **F3** les masque. Les étoiles réunissent plusieurs commandes A et B dans **Favoris**. Un clic droit sur le numéro ouvre les sons. Avec **Pad MIDI…**, apprends un raccourci vers une voix puis associe un potentiomètre en **CC suivi** pour jouer sans souris. Choisis la durée à côté de **Rendre au code**. En lecture, le potentiomètre rejoint la valeur de la partition en cours, même si la phrase change. Le retour prend quatre mesures par défaut. Tu peux choisir le retour direct, une, deux ou huit mesures. Retouche le réglage pour suspendre ce retour ou appuie une seconde fois pour le terminer. À l’arrêt, le retour est immédiat. Les gestes d’instrument ne modifient pas ton brouillon. Consulte le [mode d’emploi détaillé et les critères de réception](plan-live.md).

## Jouer un set continu

1. Dans **Composition → Code live**, ouvre la vue agrandie avec **Agrandir**. [București · deep dub](https://decarvalhoe.github.io/tripudium/?live=roDub) ouvre directement cette vue à 124 BPM. La page reste silencieuse jusqu’à ton départ. Pour retrouver la sélection mémorisée, utilise [la scène sans niche imposée](https://decarvalhoe.github.io/tripudium/?live=1).
2. Sélectionne la niche, la direction musicale et la durée d’un titre. Essaie **128 mesures** pour laisser respirer les réponses et les transitions. Sauvegarde les programmes que tu veux garder. Au départ à froid, les deux platines vont recevoir des créations. Pendant une lecture de code, le tempo courant est conservé s’il reste à moins de 9 % du tempo de la niche. Termine d’abord un brouillon ou un set hybride en cours.
3. Clique sur **Autopilote**. Toutes les huit mesures, l’agent compare des versions des voix, mesure les attaques et les hauteurs, évite les répétitions récentes et écarte les versions trop chargées. Le thème peut revenir sur les accords d’un autre titre. Toutes les quatre créations, un nouveau motif prend le relais. Les deux platines suivent les transitions prévues pour le style. Les titres continuent de se renouveler tant que le transport tourne.
4. La ligne sous l’éditeur montre un extrait du code préparé avec la platine et la mesure d’entrée. La partition à droite suit les huit mesures du programme actif. Un trait de couleur repère une voix modifiée. Clique sur son nom pour atteindre le code. Désactive **Suivre** pour garder ta place. Sur petit écran, passe de **Code** à **Partition** pour voir les mêmes commandes.
5. Essaie **Espace** pour ménager des silences, **Pression** pour renforcer les relances ou **Récit** pour faire voyager le thème. **Aérer**, **Rappel** et **Relance** demandent une intervention sur la prochaine phrase disponible. Pendant un passage A/B, la transition reste prioritaire. Les commandes **−**, **+** et **Avancer** restent disponibles dans la bande de mix.
6. Pour improviser avec l’agent, écris sur A ou sur B, puis clique sur **Évaluer A** ou **Évaluer B**. Pour prendre tout le mix, utilise **Reprendre**, **M** hors du code ou **BEAT SYNC**. La lecture continue. **Relancer** ou **Maj + M** hors du code redonne le mix à l’agent.

### Transporter les affectations du pupitre

Dans **MIDI → Profils de modulation**, ou depuis **Pad MIDI… → Profils MIDI…**, active le MIDI et sélectionne une entrée. Si deux contrôleurs ont le même nom, clique sur **Identifier** puis frappe un pad. Le premier message sert à reconnaître le périphérique.

Exporte le profil JSON. Sur le poste d’arrivée, sélectionne un contrôleur, importe le fichier et vérifie les canaux, CC, notes et destinations avant de cliquer sur **Appliquer à cette entrée**. Seules les commandes indiquées de cette entrée sont remplacées. Les contrôles appris ont la priorité sur le profil automatique FLX4 aux mêmes adresses. Une déconnexion pendant l’aperçu annule l’import.

Rappelle la voix et rejoins la valeur actuelle de chaque potentiomètre. Quand deux appareils pilotent le même réglage, le second doit le rattraper après le geste du premier. Le fichier transporte les assignations de modulation et les pads. Les données de jeu, le profil natif de la console, les identifiants matériels et les accès aux modèles restent hors du fichier. Le lien temporaire Dalston permet de tester l’import pour la durée de l’onglet.

### Prises de code

**Prises** se trouve à côté de **REC** et dans **☰ → Prises de code**. **REC** sert à enregistrer le master en audio. **Prises** garde les programmes qui ont effectivement atteint le transport, y compris tes modifications validées. Les brouillons et les propositions encore en attente sont exclus.

**En scène**, **● Prise** ou **F8** arme ou termine la prise sans ouvrir de menu. **Maj + F8** ou un clic droit sur **Prise** ouvre la bibliothèque. L’action **Prise de code** peut aussi être confiée à un pad. À l’écran, le bouton passe au rouge pendant la capture.

1. Choisis **Enregistrer le live** puis démarre le transport. Si le set tourne déjà, la capture inclut la mesure en cours. Tu peux continuer à coder. La prise s’achève par **Finir le live** ou à l’arrêt du transport. Attends le message de sauvegarde avant de quitter la page.
2. Pour isoler un titre du set automatique, choisis **Garder ce titre** pendant qu’il domine le mix. Le nom et la platine sont indiqués. Les 288 dernières mesures de cette lecture restent en mémoire vive pour retrouver son début disponible. L’enregistrement suit le titre jusqu’à sa sortie, y compris sa fin sous l’autre platine. **Finir le titre** le coupe plus tôt. Le fader et l’égalisation de la platine sont remis au neutre pour l’écouter seul. Tu peux garder le titre et le live entier en parallèle.
3. À l’arrêt, sélectionne une prise et clique sur **Rejouer**. Le menu **Départ** apparaît quand la prise comporte plusieurs chapitres, aux changements de titre ou de platine dominante. **Arrêter** retrouve tes deux programmes et leur balance d’origine. Pour improviser à partir de la prise, appuie sur **M** hors de l’éditeur ou sur **Prises → Reprendre la main**. La lecture automatique de la prise s’arrête, la musique continue et le code redevient éditable.
4. Renomme la prise et **exporte le fichier .tripu** pour l’archiver hors du navigateur. **Importer une prise** crée une nouvelle entrée. **Code .txt** déroule les changements de code annotés par mesure. Le texte peut contenir tes propres commentaires. Seul le fichier .tripu conserve la chronologie du mix pour la relecture.

La bibliothèque est locale à ce navigateur et à cette adresse. Elle survit à une fermeture normale avec IndexedDB. Si le stockage est bloqué ou plein, exporte immédiatement les entrées marquées **Temporaire**. Une prise enregistrée explicitement pendant l’entraînement reste dans la bibliothèque. Vider les données du site peut la supprimer.

Le fichier contient un dictionnaire des programmes distincts, la position dans les motifs, les changements de tempo, les réglages des pistes, les fondus, les filtres, les égaliseurs et les réglages du master. Les mouvements du mixeur sont relevés jusqu’à 32 fois par mesure. La dernière mesure est conservée entière. Le navigateur compresse ce fichier en gzip quand il le permet. La relecture consomme zéro jeton IA. Ni les appels aux modèles, ni leurs consignes, ni les identifiants de connexion ne sont enregistrés.

Les prises qui contiennent des réglages d’instrument du pupitre portent la mention **Modulation**. Elles utilisent le format **.tripu v2**. Chaque mesure conserve la position des contrôles tenus, la phase des oscillations et les retours en cours. Les changements captés sont ceux appliqués à la préparation de la mesure et aux attaques des notes. Une correction effectuée puis annulée entre deux attaques peut donc ne pas apparaître. Les noms des périphériques, leurs identifiants et les affectations MIDI restent hors de la prise. En relecture, **M** reprend aussi les réglages actifs à cet instant. Une ancienne version de Tripudium ne saura pas lire la v2. Les anciennes prises restent lisibles et une prise sans modulation garde le format v1.

L’application synthétise de nouveau la musique avec le moteur et les instruments disponibles. Une réverbération commencée avant un chapitre, les gestes très rapides et les variations du moteur peuvent donner un rendu différent. Le volume d’écoute et la préécoute restent à ta main. Les fichiers musicaux, le micro et les samples chargés à la main ne sont pas incorporés. Recharge tes samples sur les mêmes voix et les mêmes platines. Le set hybride avec des disques externes ne peut pas être capturé dans ce format.

### L’agent écoute les titres avant de les jouer

À l’ouverture de la scène, l’agent rend quatre mesures en silence pour comparer les timbres, les attaques et l’harmonie aux derniers titres joués. Il évalue jusqu’à six candidats pour București et quatre pour les autres niches. Une proposition peut changer tant qu’elle est assez loin de son entrée. Une piste déjà préparée, modifiée par le DJ ou confiée à Claude reste en place.

Dans les [45 niches](atelier.md), cette écoute locale ajuste le niveau du titre et des pistes par rapport au kick. Si elle se termine trop tard, le mix déjà en cours reste stable. Voir aussi les [mesures de București](rominimal.md#niveaux-réglés-par-mesure).

**Agent → Exporter la phrase** conserve le code joué par la platine affichée. Le plan JSON exporte la fenêtre courante de quatre titres. Pour garder toutes les nuances d’une interprétation, enregistre la sortie avec **REC**. Pour changer de niche, quitte le set continu dans **Agent** puis sélectionne la suivante. Arrête le transport avant un grand écart de tempo.

### Jouer à deux avec l’agent

Les fenêtres A et B ont chacune leur curseur, leur défilement, leurs erreurs et leur brouillon. Leur bandeau indique quelle platine est audible. Les boutons de voix donnent accès aux motifs, y compris aux lignes repliées. Le sélecteur au-dessus des éditeurs cible les commandes partagées. **A + B** isole l’éditeur choisi, **Solo** réaffiche les deux. Ces boutons ne modifient pas le son.

1. Pendant la première phrase, clique sur **bass** sur A. Change par exemple la valeur de `cut`, puis utilise **Ctrl + Entrée**. La modification entrera selon la quantification choisie. Un curseur ouvert sur une valeur synchronisée agit tout de suite. Le tempo reste commun aux platines.
2. Observe le diamant au-dessus de la voix. Pendant les réécritures et le relais A/B, l’agent conserve cette ligne et réécrit les autres. Tu peux en parallèle préparer la réponse de B. Un brouillon invalide reste éditable. Si la platine a reçu un autre titre, copie les lignes utiles avant de choisir **Recharger**.
3. Les réglages individuels de tranche restent aussi attachés à la voix du titre. Sur la FLX4, sélectionne une piste avant de tourner les potentiomètres. Les commandes de platine et le crossfader reprennent le mix. **Maj + clic** sur un nom marqué rend cette voix à l’agent. **Libérer** rend toutes les lignes et tranches de cette platine à la prochaine phrase.
4. Pour un retrait immédiat, clique sur **−** en marge ou utilise **Alt + Retour arrière** sur la voix. La sortie directe et les envois de cette seule voix descendent ensemble. Le délai et la réverbération finissent de sonner. **Annuler** rappelle la voix et supprime le rejet. **Ctrl + M** conserve son rôle de sourdine musicale sans avis négatif.
5. Pendant ou après le set, indique dans **Mémoire** ce que tu as entendu. Un retrait bloque la même ligne pour cette voix dans la niche. **Dissonance** écarte aussi le motif même si le timbre change. Pour départager les accords, l’agent mesure la durée des frottements d’un demi-ton dans la voix concernée et avec les autres notes, y compris tes lignes protégées. **Trop fort** retire 3 dB aux prochaines propositions sur cette voix. Les motifs de densité, timbre et répétition modifient le classement des variantes. Un refus peut laisser la voix silencieuse si aucune autre proposition ne convient. **Oublier** supprime la règle. La note libre est un aide-mémoire personnel.

Après huit mesures, une ligne conservée sur le titre audible devient une préférence pour le rythme et le timbre. Les variations simples de gain, filtre, durée, délai et réverbération peuvent aussi influencer les prochains titres de façon limitée. Le gain ne monte jamais de plus de 10 % par cette voie. Les paramètres déjà modulés gardent leurs courbes. Les préférences restent indicatives, les lignes protégées sont prioritaires.

La mémoire conserve au plus 64 entrées sur ce navigateur et cette adresse, dont 24 préférences positives. Une nouvelle préférence remplace la précédente pour la même voix et la même niche. Elle fonctionne localement, même avec un thème proposé par Claude. Les catégories de refus peuvent guider les modèles. Les commentaires et les lignes mémorisées restent sur le poste. Si le navigateur bloque le stockage, les règles restent temporaires.

### Direction artistique du set

Dans [Composition](https://decarvalhoe.github.io/tripudium/?live=roDub), choisis la niche et ouvre **Agent**. En haut, le nom indique qui dirige effectivement le set. Les boutons **IA locale**, **Abonnements** et **Claude API** ouvrent leurs réglages. L’activation est distincte. **Autonome** reprend immédiatement la direction interne.

| Mode | Qui décide ? | Comment démarrer ? |
|---|---|---|
| Autonome | Le moteur du navigateur compose, orchestre et mixe. | Clique sur **Autopilote**. Ce mode est actif à l’ouverture. |
| IA locale | Un modèle installé dans Ollama prépare par trois les gestes et les intentions des prochaines phrases. | Lance le relais, puis **IA locale → Voir les modèles**. Sélectionne un modèle et clique sur **Activer en continu**. À l’arrêt, **Préparer l’autopilote** arme la sélection jusqu’au départ. |
| Abonnements | Codex ou Claude Code sur ce poste peut guider les phrases, composer des thèmes et choisir les transitions du set. | Ouvre **Abonnements → Connecter mes agents**, autorise cet onglet puis choisis l’agent et l’intervention. |
| Claude API | Le modèle choisi écrit les accords et le motif des titres à venir. En continu, il dirige aussi les variations et choisit entre les transitions compatibles avec la durée prévue. | Lance le pont, démarre l’autopilote, puis **Claude API → Voir les modèles**. Choisis le modèle et la quantité d’appels. |

Pour chaque phrase de huit mesures, l’IA peut demander une réponse rythmique, une basse, des accords, une variation du motif, un rappel, une respiration ou le maintien de la phrase. Elle choisit **Récit**, **Espace** ou **Pression**. Le contexte décrit la niche, le tempo, les sections à venir, l’énergie, la densité, les gestes récents, les voix protégées et les catégories de refus. Le moteur évalue les propositions sur la grille musicale. Les ordres du DJ et les transitions A/B restent prioritaires.

La lecture suit toujours l’horloge du navigateur. Les opérations réseau n’entrent jamais dans le calcul des notes à l’instant de leur lecture. Une consigne trop tardive est ignorée. Une réponse invalide ou une coupure laisse le moteur autonome prendre le relais. Le modèle choisi est sollicité à nouveau sur des phrases ultérieures, avec un délai en cas d’échec. Aucune bascule automatique vers un service payant.

**Revenir en autonome** arrête les nouvelles demandes en conservant le set. **M**, le bouton **Reprendre** ou la commande de reprise de la FLX4 rendent les platines au DJ. **Maj + M** repart en autonome. Un rechargement n’active jamais à lui seul une direction externe.

#### Connexion au départ du mix et reprise en direct

Avec Node.js 22 ou plus récent, lance `node src/demarrage.cjs --repair` depuis le dossier du projet décompressé. Sous Windows, le raccourci `outils/Relancer-Tripudium.cmd` fait la même chose. Garde cette fenêtre ouverte, puis ouvre le [studio local](http://127.0.0.1:17856/?live=1). Le [guide du lanceur portable](relais-portable.md) détaille les prérequis de chaque agent. Les réglages et les autorisations du navigateur sont distincts pour le studio local et GitHub Pages.

Dans **Composition → Agent → Au départ du mix**, choisis le comportement de ce navigateur.

- **Sans connexion automatique** laisse les relais tranquilles. C’est le réglage initial du site ordinaire.
- **Connecter les agents uniquement** réveille les relais, cherche les modèles locaux et reconnecte un abonnement autorisé. Le mix reste autonome.
- **Connecter et diriger avec Ollama** ajoute la direction locale au set continu. Le raccourci personnel Windows avec `#agents` propose ce choix la première fois. Pour changer de modèle, active-le dans **IA locale**.
- **Reprendre mon abonnement** nécessite une première autorisation dans la fenêtre locale. Coche la reconnexion, puis active le client, le modèle et le type d’intervention voulus. Le mode **À la demande** attend ta consigne. Les modes continus consomment du quota.
- **Reprendre Claude API** nécessite une première activation de Claude en continu. Les prochains sets continus peuvent être facturés. Une commande ponctuelle de 1, 4 ou 8 appels ne se répète pas.

Le son démarre sans attendre les agents. En lecture manuelle ou hybride, la connexion laisse les platines au DJ. Seul le set continu confie la direction au modèle. **M** annule une prise de contrôle en attente et **Maj + M** reprend le set en autonome. **Revenir en autonome** désactive aussi la connexion aux prochains départs. Avec une connexion automatique choisie, le studio vérifie la liaison pendant la lecture et peut rétablir la session du modèle choisi. **Relancer les relais** lance la vérification à la demande, même avant le premier morceau. Si le lanceur est fermé, relance la commande sur le poste du mix. Un lien de partage, le tutoriel temporaire et la relecture de code restent isolés.

**Ancien raccourci Windows** pour un poste qui possède déjà le script de démarrage personnel et Node.js 22+. Place `outils/Ouvrir-Tripudium.cmd` à côté du script, mets `index.html` dans le dossier voisin `Tripudium-IA` et actualise `Tripudium-IA/src` avec les fichiers de `src`. Conserve la configuration du poste et son éventuel `relais.cjs` en local. Le lanceur sur `127.0.0.1:17856` ne reçoit ni arguments, ni chemins du navigateur. Il exécute uniquement le script local prédéfini avec `--check`. Fermer la fenêtre du lanceur laisse les relais en cours ouverts. Aucun démarrage à l’ouverture de Windows n’est installé.

#### Agents par abonnement

L’onglet **Abonnements** utilise les clients officiels déjà installés et connectés sur l’ordinateur qui lit le set. Chaque personne utilise son compte. Le site GitHub Pages ne fournit aucun accès au compte de la personne qui le partage.

1. Installe Node.js 22 ou plus récent et au moins un client natif à jour. Pour [Codex](https://developers.openai.com/codex/auth/), lance `codex login` et choisis la connexion ChatGPT. Pour [Claude Code](https://code.claude.com/docs/en/authentication), lance `claude auth login` et choisis ton compte Claude. Vérifie au besoin avec `codex login status` ou `claude auth status`.
2. [Télécharge le relais personnel](https://decarvalhoe.github.io/tripudium/src/abonnements.cjs) ou utilise celui du dépôt. Dans le dossier du téléchargement, lance `node abonnements.cjs`. Depuis le dépôt, lance `node src/abonnements.cjs`. Laisse le terminal ouvert. Sous Windows, utilise les exécutables natifs `codex.exe` ou `claude.exe` accessibles dans le PATH du terminal.
3. Dans [Tripudium](https://decarvalhoe.github.io/tripudium/?live=roDub), ouvre **Composition → Agent → Abonnements → Connecter mes agents**. Autorise la fenêtre et le réseau local pour ce site si le navigateur le demande. Vérifie l’adresse affichée dans la fenêtre locale, puis clique sur **Autoriser cet onglet**. La connexion seule ne lance aucune composition.
4. Choisis l’agent, le modèle et l’intervention. Codex indique son catalogue de modèles. Claude Code résout les noms Sonnet, Haiku et Opus selon ton compte et la disponibilité. À l’arrêt, active la sélection puis lance **Autopilote**. Pendant un set, tu peux activer une autre sélection sans arrêter le transport.

| Intervention | Déclenchement | Résultat |
|---|---|---|
| À la demande | Un envoi de la barre de consigne | Un seul plan de trois phrases de huit mesures. Le moteur autonome assure la suite. |
| En continu · gestes et variations | Un premier plan puis un nouveau plan quand il reste au plus une proposition | La direction du jeu suit le set. En rythme régulier, compte environ un plan toutes les 16 mesures. |
| En continu · gestes, thèmes et transitions | Les mêmes plans et une demande supplémentaire à l’entrée d’un titre quand la suite est disponible | L’agent propose une grille de quatre accords, un motif de huit pas et une transition compatible. Le moteur vérifie la partition et les refus avant de l’appliquer. |

Les modes continus n’imposent aucun plafond d’appels par set. Ils utilisent les limites ou les crédits de ton compte et peuvent consommer des suppléments si tu les as activés. Vérifie les conditions de ton [compte ChatGPT pour Codex](https://developers.openai.com/codex/auth/) et de ton [forfait Claude pour le mode non interactif](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan). Le compteur de Tripudium indique le nombre de demandes musicales du set et la dernière durée de réponse. Seul le fournisseur connaît ton solde.

**M**, **Revenir en autonome** ou l’arrêt du set interrompt les demandes. Une génération déjà transmise peut compter dans ton usage. Le moteur du navigateur poursuit le mix en cas de retard, d’erreur ou de quota atteint. Une erreur du relais suspend les nouvelles demandes automatiques jusqu’à une nouvelle consigne ou une réactivation. Tripudium ne se rabat jamais sur le pont Claude API. Pour changer de compte chez le fournisseur, déconnecte d’abord le relais dans le studio et utilise le client officiel.

Le relais écoute sur `127.0.0.1:17855`. Il accepte une autorisation par onglet ou une reconnexion approuvée pour ce navigateur et vérifie le mode de connexion à chaque demande. Les sessions par clé API sont refusées. Il appelle [Codex en lecture seule](https://developers.openai.com/codex/noninteractive/) ou [Claude Code en mode non interactif](https://code.claude.com/docs/en/cli-reference), depuis un dossier temporaire. L’application transmet le contexte musical, les indications du DJ et, pour un thème, la grille et le motif. Elle ne lit pas les fichiers de connexion. Évite toute donnée privée dans ta consigne. La relecture d’une prise fonctionne sans client connecté.

Une session du relais dure huit heures après la dernière demande. L’option de reconnexion de la fenêtre locale vaut 30 jours pour un navigateur par origine. Le navigateur garde une clé de signature non exportable dans IndexedDB. Le relais enregistre la clé publique dans `~/.tripudium/agents`. Chaque reconnexion signe un nouveau défi. **Déconnecter** révoque cet accès. Arrêter le relais ferme les sessions en cours et conserve les autorisations de reconnexion. Pour toutes les retirer hors ligne, ferme le relais puis supprime les fichiers d’autorisation dans ce dossier.

#### Envoyer une consigne pendant le set

Avec **Abonnements**, **Ollama** ou la direction continue de **Claude API**, une barre s’affiche au-dessus des deux éditeurs dans **Composition**. Écris jusqu’à 240 caractères puis appuie sur **Entrée** ou **Envoyer**. Par exemple, « Une respiration, puis la basse, puis une relance rythmique ». Le statut indique la première mesure prévue et le geste proposé. Survole-le pour lire le plan.

- **1 plan** transmet la consigne pour trois phrases disponibles de huit mesures. Lorsque le modèle a proposé un plan exploitable, la consigne cesse d’être transmise.
- **En continu** joint la consigne aux plans suivants et aux prochaines compositions de thèmes si cette fonction est active. Une nouvelle consigne remplace la précédente. **Effacer** retire la consigne et les gestes encore en attente. La musique déjà engagée continue.
- Pendant une demande, tu peux envoyer une correction. La réponse dépassée est ignorée et seule ta dernière indication est traitée au prochain tour. Les transitions, tes lignes protégées et tes commandes manuelles restent prioritaires. Les modèles proposent des gestes musicaux parmi ceux du moteur. Pour garder une ligne à l’identique, protège-la dans le code.

Le texte part seulement vers le directeur actif. Avec Ollama, il est traité sur le poste du relais. Avec un abonnement, il est envoyé au fournisseur du client choisi. Avec Claude API, il est envoyé à Anthropic et la demande peut être facturée, même si tu changes ensuite d’avis. Les appels ponctuels aux thèmes de Claude conservent leur budget et ne déclenchent pas la barre de direction continue. La consigne disparaît à l’arrêt, à la reprise manuelle ou au changement de modèle. Si le studio indique **Actualise le relais Ollama**, remplace le relais local après ton set, relance-le et redemande la liste des modèles.

#### Connecter Ollama depuis GitHub Pages

1. Sur le poste de lecture, lance Ollama et installe un modèle de conversation. Le relais requiert Node.js 22 ou plus récent. Télécharge [ollama.cjs](https://decarvalhoe.github.io/tripudium/src/ollama.cjs) et exécute `node ollama.cjs` dans le dossier du téléchargement. Depuis un clone, utilise `node src/ollama.cjs`.
2. Dans le studio, ouvre **Agent → IA locale → Voir les modèles**. Si le navigateur le demande, [autorise l’accès au réseau local](https://developer.chrome.com/blog/local-network-access) pour ce site. Le premier chargement du modèle peut prendre une minute.
3. Le modèle peut être changé pendant le set. Sélectionne son remplaçant et clique sur **Activer en continu**. Après un redémarrage du relais, redemande la liste et réactive le modèle. **Ctrl + C** dans le terminal coupe le relais.

Le relais écoute uniquement sur `127.0.0.1:17854` et joint Ollama sur `127.0.0.1:11434`. Il filtre les modèles distants et les modèles réservés aux embeddings. Il expose deux opérations, la liste et une [décision au format JSON contraint](https://docs.ollama.com/capabilities/structured-outputs). Les sessions sont liées à l’origine du navigateur. Aucun changement de configuration réseau d’Ollama n’est nécessaire. Le nom du dernier modèle local est mémorisé sur ce navigateur, hors session temporaire.

#### Donner la direction à Claude API

Suis la [procédure du pont Claude](manuel.md#claude-dans-le-studio). Le pont par défaut utilise le port 17848 depuis GitHub Pages. Si un ancien lanceur Duo fonctionne sur le même PC, l’option **Pont Tripudium Duo · 17852** permet de le sélectionner.

- **1, 4 ou 8 appels** réservent un nombre maximal de propositions de thème. Un appel au départ, puis au plus un à chaque entrée de titre tant qu’il reste des demandes.
- **Continu · sans plafond** demande des plans de phrases et des thèmes pendant le set. **Activer Claude sans plafond · facturable** autorise les appels pour cette lecture et, si tu as choisi **Reprendre Claude API**, les prochains sets continus. Le compteur inclut les tentatives, y compris celles dont la réponse a été écartée. Ce compteur ne mesure pas les dépenses. Chaque requête déjà envoyée peut être facturée, même si tu reprends la main.
- Le pont standard limite sa cadence à six générations par minute. Pour retirer ce plafond uniquement aux appels de direction continue, lance-le explicitement avec `node src/claude.cjs --live "/chemin/prive/cle-anthropic.txt"`. Le pont garde une seule requête en cours, la vérification d’origine et les [quotas de ton compte Anthropic](https://platform.claude.com/docs/en/api/rate-limits). Laisse ce pont ouvert uniquement pour la durée de ton utilisation.

Le navigateur transmet la consigne de niche et, pour les thèmes, une partition synthétique du futur titre. Il valide la tonalité, le mode, le tempo et la durée, puis compile chaque phrase avant de l’intégrer. Un thème arrivé à moins de seize mesures du départ est écarté. Les modèles n’exécutent aucun code dans le studio et n’ont pas accès aux fichiers, à l’audio ou à la clé.

#### Gérer les refus en cours de jeu

- **−** dans l’éditeur retire une voix. **Refuser le geste** dans Agent écarte une orientation prévue pour cette section de la niche. Le filtre reste actif si tu changes de modèle. Tes ordres manuels gardent la priorité.
- **Refuser le thème** rétablit la version précédente du titre et sa transition tant que l’entrée est à au moins seize mesures et qu’aucune intervention du DJ ne serait écrasée. Le couple accords et mélodie rejeté est bloqué sur les prochaines propositions de Claude pour cette niche.
- **Mémoire des refus** permet de préciser plus tard la raison d’un choix, de l’oublier, ou d’effacer les refus d’une seule niche après confirmation. Les préférences positives restent séparées. Seules les catégories musicales sont communiquées aux modèles. Le texte libre et les lignes rejetées restent privés. Une panne, un délai dépassé ou une sortie invalide ne créent aucun refus.
- **Exporter les choix** conserve les règles sans les commentaires privés. La mémoire est propre à ce navigateur et à cette adresse. Un set partagé reste isolé. En entraînement (`?tuto=1`), la mémoire est temporaire jusqu’à ce que tu choisisses **Quitter l’entraînement → Continuer ce set**. Les choix de l’entraînement rejoignent alors ceux du studio dans la limite des 64 entrées. Le modèle actif reste en place et la musique continue.

### Ripple et la projection

Pendant la lecture, **Ripple** montre jusqu’à six voix récemment entendues, leur platine et les dernières notes déclenchées. Les deux côtés apparaissent pendant un fondu. Le signe + repère les lignes du DJ. Une voix muette ou uniquement au casque disparaît, les silences effacent progressivement les lignes. Les brouillons et les notes de mémoire restent privés. Les autres modes de texte gardent la page complète. Une préférence explicite dans les réglages VJ reste prioritaire. Utilise **Jamais** pour retirer le code de l’image. Pour écrire l’effet dans une partition, essaie `texte ripple .55`. Le bouton **Ripple** de la partition permet de basculer entre cet effet et la projection sans code. La partition de contrôle reste privée sur l’écran du DJ.

## Méthode

1. **Prépare des repères.** Beaucoup de live codeurs n’improvisent pas depuis une page vide. Ils gardent un état abouti par morceau et improvisent autour. Les six scènes servent à cela.
2. **Pose la pulsation, puis la basse.** Une ligne à la fois, évaluée dès qu’elle tient.
3. **Donne une harmonie commune avant d’ajouter des mélodies.** `chords` et `follow` évitent de réécrire chaque voix quand la progression change.
4. **Fais varier peu de choses.** Un motif reconnaissable avec un détail qui bouge tient plus longtemps qu’une suite de motifs nouveaux.
5. **Contrains le hasard.** Tire des rythmes ou des degrés dans une grille, puis fige le bon tirage.
6. **Retire avant d’ajouter.** Une voix coupée une mesure avant la reprise crée l’attente.
7. **Change au début d’un cycle.** Règle la quantification sur 4 ou 8 mesures pour une nouvelle section.

## Techniques

| Intention | Code | À savoir |
| --- | --- | --- |
| Varier sans perdre le motif | `chunk 4 ply` | L’effet parcourt la mesure en quatre passages |
| Annoncer une section | `every 8 roll` | Quatre coups montants au dernier temps |
| Humaniser un charleston | `"x?.2*16"` avec `rarely ply` | Reste dans la grille |
| Garder une trouvaille | `loop 2 5` | Répète les mesures 6 et 7, hasard compris |
| Chercher autre chose | `seed 4` | Tirage différent, reproductible |
| Faire se répondre une phrase | `off 1/8 2 .5` | Copie décalée, deux degrés plus haut |
| Remplir un motif troué | `echo 3 3/16 .55` | Notes répétées. `delay` agit sur le son |
| Annoncer un accord | `preecho 3 3/16 .6` | Les répétitions viennent avant la note, de plus en plus fortes |
| Bloquer le sillon avant un retour | `every 8 lock` | La mesure tourne sur une demie, un quart, un huitième, un seizième |
| Vider ou remplir un rythme sans le changer | `dense .2..0.9/16:up` | À 0.5, la ligne est comme écrite. Chaque niveau contient le précédent |
| Hacher une note tenue | `struct "x?.35*16" fill .7 loop 2 8` | `fill` tient la note sur 70 % du vide qui la suit. Le dernier nombre change de tirage |
| Ouvrir une section par marches | `veil "<500!4 1000!4 2500!4 5000!4>"` | Passe-bas de toute la voix, percussions comprises |
| Noyer une voix | `flood "<0!6 .6 1>"` | La pièce monte, puis le son direct part |
| Creuser une voix sans kick | `pump "x*4" .8` | Sur n’importe quel rythme. Utile pendant un break |
| Glisser d’un accord à l’autre | `glide .15` | Chaque note part de la hauteur la plus proche |
| Plier une note tenue | `pitch "0 ~ 3 0" .1 .3` | En demi-tons, avec les temps de montée et de descente |
| Régler chaque pas | `pas "1 .5:steel ~ .7::.4"` | Force, instrument, pièce |
| Passer d’un motif à un autre | `morph "x(5,8)" 0..1/16:up` | Coup par coup, sans saut |
| Suivre une table de degrés | `markov "0>2\|4 2>4\|0 4>0"` | La phrase recommence toutes les quatre mesures |
| Sortir et revenir | `away 4` | Compté depuis l’envoi. Le mot s’efface ensuite |
| Finir en bégayant | `stall 4`, sur une ligne à part | Boucles de plus en plus courtes, puis le silence |
| Déplacer une mesure | `every 2 brak`, `sometimes scram`, `every 4 press` | Faux break, mesure rebattue sauf le premier temps, coups poussés d’une demi-place |
| Partager une phrase entre deux voix | `hocket 1/2`, puis `hocket 2/2` | Même motif sur les deux lignes |
| Réserver les attaques au thème | `avoid ping` | La voix laisse libre chaque double croche où le ping attaque. Fonctionne aussi avec `ping2`. [Exemple](peak-hypnotic.md) |
| Accorder un tom | `tune -5 snap .48` | La chute vers la note cible dure au plus 18 ms. Sans `snap`, le tom garde sa descente de 80 ms. |
| Creuser un écho en stéréo | `cross .45` | 3/16 à gauche, 5/16 à droite. Laisser des trous dans le motif |
| Ouvrir la pièce après la note | `bloom .6` | L’attaque reste sèche |
| Inspirer avant un accord | `inhale .7` | Demande six doubles croches de silence avant la note |
| Replier une onde | `pli .1..0.8/9:tri` | Ajoute des harmoniques impaires |
| Boucles de longueurs différentes | `"{0 2 4}%4"` | Trois pas sur une grille de quatre |
| Imbriquer deux percussions | `"x(5,16)"` et `"x(-5,16)"` | La seconde joue les silences de la première |
| Rythmer une nappe | `struct "x(5,8)"` | Les notes restent, les attaques changent |
| Poser un cinquillo | `struct "x(5,8,2)"` | `x(5,8)` seul part d’une autre attaque et donne `x.x.xx.x` |
| Écrire une mélodie | `"x(7,16)" walk 0..9 loop 4` | Avance par petits pas puis se répète |
| Enchaîner les accords | `"x" follow` | Les notes restent dans la même octave |
| Faire chanter l’harmonie | `"0 1 2 3" follow` | Notes de l’accord, de la basse vers l’aigu |
| Arpéger | `arp updown 16` | Ou des rangs, comme `arp "0 2 1 3"` |
| Monter | `cut 300..4500/8:up` | Repart du bas au bout de huit mesures |
| Tenir une note ou un accord | `pad "[0@8, 4@4 5@4]" slow 8 hold 1` | La note dure ce qui est écrit. [Guide de l’écriture mélodique](melodie.md#notes-tenues) |
| Aérer | `mask "<x!7 ~>"` | Une mesure de silence sur huit |
| Basse psytrance | `bass "[~ 0 0 0]*4" psy .9` | Trois notes courtes entre les kicks |
| Grave techno | `rumble .6` | Une traîne respire sous le kick |
| Rave | `lead … hoover .8` | Scies désaccordées qui tombent |
| Faire parler une ligne FM | `squelch .7` | Le filtre s’ouvre et se ferme d’un pas à l’autre |
| Glisser une 303 | `bend "0 0 7 0"` | En demi-tons, un motif à part |
| Accentuer une 303 | `accent "[1 0 0 0 0 0 1 1]"` | La note s’ouvre davantage et se referme plus vite. Des accents rapprochés montent de plus en plus haut |
| Découper un sample | `hat "0 3 <5 7> 2" chop 8 fit 1` | Après chargement du son dans la tranche. Le motif donne les numéros de tranche |
| Jouer de l’image | `texte glitch 0..1/8:up` | Le code se déchire jusqu’à la reprise |
| Montrer le rythme | `visu horloge ambre` | `rebond`, `horloge`, `phare`, `plaque` et `fractale` [lisent la partition](recolte.md#ce-que-limage-montre) |
| Tordre une ligne sans changer ses notes | `cut 480..3400/4:arc` | Le filtre parcourt ses octaves à vitesse égale. Voir [Psytrance](psychedelie.md) |
| Changer de salle | `space bois` | `studio`, `bois`, `plaque`, `ressort`, `cave`. En tête de programme |
| Poser une matière de fond | `grain vinyle .4` | `vinyle`, `bande`, `piece`, `pluie`, `atelier`. Retirer la ligne la coupe net |
| Réchauffer la batterie | `heat .3` | Une copie saturée du bus batterie |
| Laisser dériver les oscillateurs | `drift .3` | Le kick reste accordé |
| Creuser la basse sous le kick | `bass "~ 0 ~ 0" dip .6` | Indépendant du creux commun `duck` |
| Varier chaque frappe | `rim "x(5,16)" sound tok vary .8` | Hauteur, durée, brillance et place |
| Faire respirer le placement | `hat "x*16" sway 6` | En millisecondes. Les pistes qui le portent bougent ensemble |
| Salir comme un vieux sampler | `clap "~ x" crush .3` | La queue du son tombe sur moins de bits |
| Construire un morceau | `form "<A!8 B!8>"` avec `in B` | 26 sections au plus |

Les transformations s’appliquent dans l’ordre écrit. `off 1/8 2 every 4 rev` inverse aussi la copie. `every 4 rev off 1/8 2` copie la version inversée. `chance`, `arp`, `strum`, `mask` et `in` agissent toujours à la fin. `fast`, `slow` et `late` gardent leur comportement d’origine.

### Dub techno, 122 BPM

```text
bpm 122
scale f minor
chords "<Fm9 Dbmaj9>/4"
kick "x*4" dist .15
hat "[~ x]*4" gain .35 sometimes mute
rim "x(3,16,2)" gain .3 echo 3 3/16 .55 pan rand
bass "~ x? ~ x" follow cut 300
dub "~ x ~ ~" follow gain .55 delay .5 room .5 cut 500..1600/16:walk
```

### Électro brisée, 132 BPM

```text
bpm 132
scale e phrygian
form "<A!8 B!8 C!4>"
kick "x(<3 5>,8)" dist .25 in AB
snare "~ x ~ x" every 4 roll in AB
hat "[x*2 | x*3 | x*4]*4" gain .35 chunk 4 ply
acid "x(9,16)" walk 0..7 loop 2 3 cut 300..2600/8:up reso 12 in AB
fm "{0 3 7 4 1}%8" gain .4 jux rev delay .3 in BC
pad "<Em7 F^7>" gain .4 room .6 in C
```

## Ce que montrent les vidéos actuelles

Les tendances relevées en décembre 2026, et leur place ici :

| Tendance | Dans Tripudium |
| --- | --- |
| Une forme par note, la mesure en horloge | `visu objets` |
| Code plein cadre, notes allumées en direct | `visu code`, `texte` et l’éditeur graphique |
| Curseurs dans le code | Clic sur une valeur |
| Clip vertical, caméra en haut et code en dessous | **Affichage du code → Clip vidéo** |
| « From scratch » chronométré | **Affichage du code → From Scratch** |
| Breaks redécoupés | `chop` et `fit` |
| Techno dure, rave, psytrance | [Les 34 niches](techno-psytrance.md), aussi dans **Session → Charger un brouillon**, modifiables ligne par ligne |

## Sources

| Source | Ce qu’on en retient |
| --- | --- |
| [Documentation de Strudel](https://strudel.cc/learn/getting-started/) | Notation, accumulation, conditions, hasard, voicings, polymètres |
| [Recettes de Strudel](https://strudel.cc/recipes/recipes/) | Arpèges, phasage, découpe de breaks, couches |
| [Référence de TidalCycles](https://tidalcycles.org/docs/) | Modèle des cycles, transitions, `chunk`, `off` |
| [Scripts de Switch Angel](https://github.com/switchangel/strudel-scripts) | Arrangement par blocs, portes rythmiques, boucles de hasard, roulements |
| [strudel-extensions](https://github.com/nobadag/strudel-extensions) | Sections nommées et reprise de phase entre parties |
| [synthdreamer](https://github.com/joemolomo/synthdreamer) | Codes d’intro, drop, break et sortie |
| [Morceaux d’eefano](https://github.com/eefano/strudel-songs-collection) | Usage réel. `pickRestart`, `voicing`, `struct` et `mask` y reviennent sans cesse |
| [Guide de co34pt](https://theseanco.github.io/howto_co34pt_liveCode/3-1-Rhythmic-Construction-For-Algorave-Sets/) | Hasard contraint, couches, rythmes euclidiens décalés, riffs |
| [Discussion TOPLAP sur la préparation](https://forum.toplap.org/t/what-aspects-of-your-live-coding-sets-do-you-prepare-in-advance-vs-code-on-the-fly/105) | États repères et improvisation autour |
| [How Live is Live Coding?](https://zenodo.org/records/6572777) | Pourquoi la plupart des sets partent de code préparé |
| [awesome-tidalcycles](https://github.com/tidalcycles/awesome-tidalcycles) | Outils, ports et banques de sons |

Strudel est sous licence AGPL et son projet refuse les contributions écrites par des agents. Aucun code de Strudel ni de ces bibliothèques n’est inclus ici. Les idées musicales ont été réécrites pour le langage de Tripudium.

### Outils associés

- [strudel.nvim](https://github.com/gruvw/strudel.nvim) pilote Strudel depuis Neovim.
- [Flok](https://github.com/munshkr/flok) permet de coder à plusieurs dans un navigateur.
- [Shabda](https://github.com/ilesinge/shabda) assemble des banques de sons à partir d’un mot.
- [Clean-Samples](https://github.com/tidalcycles/Clean-Samples) réunit des échantillons dont la provenance et la licence sont indiquées.
- [strdltn](https://github.com/alienmind/strdltn) et [strasbeat](https://github.com/Coriou/strasbeat) ajoutent à Strudel une interface proche d’un studio.

Ces outils ne se branchent pas sur Tripudium.

## Pas encore repris

- Placement libre des points de coupe. `chop` découpe un échantillon importé en parts égales.
- Édition à plusieurs.
- Modulation audio à haute vitesse et chaînes d’effets libres.
- Gammes microtonales.
- Échange de notes entre deux platines, à la façon de `clutch`. [Le reste de la liste](algorave.md#le-set-et-ses-transitions)
- Lecture directe d’un programme Strudel ou Tidal. Les deux langages diffèrent.

### Fin du WAV de l’arrangeur

Le studio mesure les deux canaux après la dernière mesure. Il garde le dernier son qui atteint deux unités PCM 16 bits et ajoute 150 ms de marge. Une pause entre deux échos reste donc dans le fichier. La recherche est bornée à douze secondes après la grille. Si l’effet occupe encore cette marge, la fin passe par un fondu de 40 ms et le studio le signale. Cette règle concerne le WAV du morceau et la préécoute hors ligne par la commande locale. L’enregistrement du master en direct conserve ses propres commandes.
