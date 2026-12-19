# Plan d'intégration des briques open source

Référence : [comparaison et décisions](README.md), Tripudium `73fd532acf953a8bc6b195208675b003f0c765b4`, relevé du 18 décembre 2026. Les efforts sont relatifs : **petit** = module isolé ; **moyen** = plusieurs chemins du studio ; **grand** = changement de moteur, format global ou protocole. Ils n'annoncent pas un délai.

Actualisation sur `e3d6a8d635d0573e97da32fc251e1ea5627b710d` : le [plan live](../../docs/plan-live.md) et le pupitre de modulation ont été relus avant livraison. Les numéros ci-dessous identifient des briques de cette récolte, sans remplacer la priorité produit du jeu à deux. **O4 et O5 alimentent directement l'état commun, les commandes et les prises du plan live.** Les pots persistants, favoris A/B, oscillations et mappings MIDI fixe/suivi ne sont pas à recréer.

## O1 — Tempo des disques sans transposition

- **Donneur :** Signalsmith Stretch, MIT. [Module et laboratoire](signalsmith/README.md).
- **Manque vérifié :** `crates` et le mix hybride règlent la vitesse des fichiers ; `samples.stretched` répond déjà au cas des samples courts.
- **Points de raccordement :** lecteur `crates`, démarrage/seek des sources, préécoute et calcul des repères du mix hybride ; conserver EQ, filtres et master en aval.
- **Travail :** créer un adaptateur de source décodée avec `start`, `seek`, `rate`, `semitones`, `stop`, durée et position source. Précharger le buffer, interroger la latence, anticiper la commande. Prévoir un retour explicite au lecteur actuel si le worklet échoue.
- **Acceptation :** à ±4 %, un sinus garde sa hauteur ; une transposition de +12 demi-tons double la fréquence indépendamment de la vitesse ; seek, boucle et stop ne laissent pas de source active ; A et B restent calés pendant le relais ; CUE ne fuit pas vers le master. Vérifier ensuite à l'écoute des batteries, voix, cordes et accords.
- **Effort :** moyen à grand. Ne pas déduire la qualité perceptive d'un test sur sinus.

## O2 — Session portable avec ses samples

- **Référence produit :** Weft Loom et son format `src/library/songfile.ts` ; code AGPL non repris. Manifestes Walzer pour les ressources.
- **Manque vérifié :** `.tripu` transporte le code et les gestes, mais pas les samples personnels ; `sound @nom` dépend de la bibliothèque locale.
- **Points de raccordement :** `codeTakes`, bibliothèque `samples`, export/import de session, validation et stockage IndexedDB.
- **Travail :** définir une nouvelle version optionnelle du format avec un manifeste d'assets : identifiant stable, nom, SHA-256, taille, type, durée, canaux, hauteur/rôle et provenance. L'utilisateur choisit les sons à joindre. Traiter les collisions de noms par identifiant plutôt que par remplacement silencieux. Import transactionnel : valider avant de modifier la bibliothèque.
- **Acceptation :** un projet exporté se rejoue hors ligne dans un navigateur vide avec ses samples ; une ressource absente est signalée précisément ; un fichier trop gros, tronqué ou incohérent est refusé ; les anciens `.tripu` restent importables ; aucune ressource locale ne part vers une IA lors de l'opération.
- **Effort :** moyen. Réutiliser les limites mémoire existantes au lieu d'ajouter une bibliothèque illimitée.

## O3 — Queues de son et fin d'export

- **Donneur :** Walzer `src/backends/timing.ts`, MIT ; [source conservée](walzer/upstream/src/backends/timing.ts).
- **Constat :** `renderSong` réserve 2,6 s après la partition. Le manque à évaluer est le caractère adaptatif, pas une coupure déjà démontrée sur chaque rendu.
- **Points de raccordement :** `renderSong`, `scheduleMeasure`, fins de voix, envois delay/room ; rendu long `outils/rendu.cjs` à traiter séparément.
- **Travail :** inventorier release, durée de source non coupée, délai et feedback ; estimer une fin bornée. Exposer distinctement « fin musicale », « queue » et « durée exportée ». Éviter de réutiliser les valeurs par défaut Walzer sans lien avec nos effets.
- **Acceptation :** silence initial inchangé ; dernière note longue conservée ; queue d'écho non tronquée au seuil choisi ; export sans effet ne gagne pas une longue plage vide ; budget mémoire borné ; annulation du rendu toujours possible.
- **Effort :** petit à moyen. Geler quelques scènes à graines fixes comme références.

## O4 — Contrat portable de partition et diagnostics

- **Donneur :** Walzer `types.ts`, `validate.ts`, `check.ts`, MIT.
- **Existant :** Tripudium compile déjà ses programmes et visite des événements par mesure. Il dispose aussi de recettes validées, de prises et d'exports. `modSurface` superpose désormais le jeu d'instrument ; l'enregistrement complet de ces modulations reste un objectif du plan live.
- **Travail :** définir un objet événement versionné au-dessus de `compile`/`cyc`/`visitMeasure` : temps musical, durée, identité de piste, hauteur, articulation et ressource. Garder des pointeurs source pour expliquer une erreur à l'utilisateur. Raccorder ce contrat à la portée titre/platine/voix/paramètre de `modSurface` et aux opérations proposées dans le plan live, sans confondre partition et geste temporaire. Séparer la validation de l'IA, du format importé et du moteur.
- **Acceptation :** les événements lus par l'export, le visualiseur et un rendu d'essai correspondent pour une même partition ; références invalides, NaN et tailles excessives sont refusés ; une erreur indique piste et emplacement ; une limite ne bloque pas les sets continus valides en forçant tout le set à tenir dans un seul tableau.
- **Effort :** moyen à grand. Commencer par l'export d'une fenêtre finie, sans réécrire tout le planificateur.

## O5 — Fiabilité des changements live

- **Références :** Walzer worklet/wasm et vérification audio ; Glicol pour les mises à jour de graphe ; Elementary pour la réconciliation.
- **Existant :** changements quantifiés, deux decks, protection de la main et tests de transport.
- **Travail :** ajouter un banc avec rafale d'éditions, ancien/nouveau son, édition livrée trop tard, note tenue, queue d'effet et erreur dans une seule voix. Mesurer le nombre de sources/anciens rendus actifs et les périodes de silence.
- **Acceptation :** aucune note doublée à la frontière ; pas d'événement avant son timestamp ; une compilation rejetée conserve le dernier état valide ; plafond de ressources documenté ; une édition valide suivante est encore acceptée.
- **Effort :** moyen. Ne pas confondre déterminisme du code musical et égalité parfaite de décodage MP3 entre plateformes.

## O6 — Notes et horloge MIDI en sortie

- **Donneur :** WebMidi.js, Apache-2.0, `src/Output.js`; Orca pour les gestes de jeu.
- **Manque vérifié :** export MIDI de fichier présent, émission de notes musicales en direct absente du chemin étudié.
- **Points de raccordement :** événements validés du planificateur, menu de sortie MIDI, gestion des périphériques ; pas la seule fonction `midiMessage` de contrôle entrant.
- **Travail :** table des pistes vers canaux, conversion timestamp Web Audio/MIDI, note-off, arrêt d'urgence, déconnexion et prévention des boucles. Horloge et notes doivent pouvoir être activées séparément.
- **Acceptation :** un instrument externe reçoit les notes dans le bon ordre ; les notes finissent à l'arrêt ; les changements de tempo gardent l'ordre ; absence de périphérique gérée sans affecter la lecture interne.
- **Effort :** moyen ; validation réelle avec matériel nécessaire après le test simulé.

## O7 — Horloge MIDI entrante, puis Link

- **Références :** WebMidi.js `src/Input.js`, Topos pour Clock/Start/Continue/Stop ; Ableton Link pour un pont séparé.
- **Manque vérifié :** `midiMessage` filtre les messages de canal Note/CC et ne suit pas les messages de transport.
- **Travail :** écrire un suivi tempo/phase indépendant du wrapper MIDI, traiter jitter et perte d'horloge, rendre le maître visible, conserver la reprise manuelle. Pour Link, garder l'accès réseau natif dans le pont et examiner la licence du composant retenu.
- **Acceptation :** tests de clocks irrégulières, changement de tempo, Stop/Continue, Song Position, disparition du maître ; pas de saut de mesure silencieux ; retour explicite à l'horloge interne.
- **Effort :** moyen pour MIDI, grand pour Link. Partager un document via Yjs ne résout pas cette synchronisation.

## O8 — Harmonie plus explicite et fractions exactes

- **Donneur :** Tonal `packages/voicing`, `voice-leading`, `time`, MIT ; Zifferjs en référence pour la microtonalité.
- **Existant :** `chords`, `follow`, `glide`, `listen`, accordage global, règles propres aux niches.
- **Travail :** adapter uniquement les fonctions nécessaires, embarquer un build versionné et ses notices. Ajouter quelques choix audibles : position serrée/ouverte, renversement ou registre, progression de voix. Traiter microtonalité séparément du simple accordage du la.
- **Acceptation :** les accords respectent les contraintes de registre et de polyphonie ; les sessions existantes conservent leur résultat tant que l'option n'est pas activée ; les tiers/septièmes de mesure ne dérivent pas lors des transformations ; aucun chargement réseau requis pour jouer.
- **Effort :** moyen. Les modules de temps récemment publiés demandent une version figée.

## O9 — Feedback vidéo gouverné par la partition

- **Donneur possible :** Butterchurn, MIT ; références Hydra, Limut et l'étude HYPE existante.
- **Manque :** persistance et rétroaction d'image identifiées comme S2 dans la veille antérieure.
- **Points de raccordement :** WebGL de la page, sorties multiples, `src/regie.cjs`, `bridge/bridge.py`.
- **Travail :** buffers aller-retour, allocation lors d'un changement de taille, reset reproductible, paramètres liés aux voix/sections. Publier le même état de scène vers toutes les sorties.
- **Acceptation :** une scène et sa graine se reproduisent ; les sorties ne partent pas dans des histoires divergentes ; mémoire GPU libérée ; garde-fous flash testés ; retour à une scène sans feedback stable.
- **Effort :** moyen à grand. La licence des presets doit être vérifiée indépendamment du moteur.

## O10 — Mesures audio et grilles de disques

- **Donneurs :** `web-audio-beat-detector` et fonctions pures Meyda, MIT ; Essentia/aubio/Mixxx comme comparateurs externes selon leurs licences.
- **Existant :** estimation de tempo, hauteur, texture, phase et repères manuels dans le mix hybride.
- **Travail :** calcul en worker avant le set, métriques de confiance, corpus annoté avec vrais temps forts et tonalités. Comparer `guess(AudioBuffer)` à l'estimation actuelle, adapter sa plage par défaut de 90–180 BPM aux 88–212 BPM des niches et tester demi-tempo/tempo double. Un premier battement estimé ne constitue pas un temps fort identifié ni une grille de tempo variable. Garder les corrections du DJ prioritaires.
- **Acceptation :** séparer demi-tempo, tempo et phase ; présenter l'incertitude ; prouver un gain sur un corpus tenu à part ; le thread audio ne fait aucune FFT nouvelle lourde pendant le mix.
- **Effort :** moyen. Meyda n'est pas un détecteur de tonalité/tempo complet.

## O11 — Collaboration et mode spectateur

- **Donneur :** Yjs MIT ; Flok, Estuary et Dilber comme références d'usage.
- **Travail :** spécifier qui édite, qui valide la prochaine mesure, ce que le public voit, comment un participant retrouve les sons et l'état. Transport facultatif ; solo hors ligne toujours disponible.
- **Acceptation :** deux éditions concurrentes convergent ; une modification reçue ne s'exécute pas arbitrairement au milieu d'une mesure ; déconnexion sans coupure locale ; distinction entre partage de code et transport audio.
- **Effort :** grand. Priorité après projet portable et contrat de partition.

## O12 — Benchmark d'un moteur natif/WASM alternatif

- **Candidats :** Walzer, Elementary, Glicol ; bibliothèques DSP Faust/WAM en complément.
- **Travail :** scénario limité et commun : nombre de voix, filtres, réverbération, modulation, taille des buffers et fréquences d'échantillonnage. Mesurer compilation, temps audio, mémoire, charge pendant les modifications et continuité.
- **Acceptation :** gain significatif et expliqué sur plusieurs scènes ; limites de plateforme et coût du packaging connus ; aucun langage imposé à l'utilisateur pour obtenir le gain.
- **Effort :** grand. Le choix Rust, C++ ou WASM n'est pas une preuve de supériorité sonore ou de performance.

## Tests disponibles dans cette récolte

Le test `node --test tests/opensource-walzer.cjs` vérifie les copies et trois modules autonomes ; il ne valide pas une intégration du moteur Walzer dans Tripudium. Le laboratoire Signalsmith fournit les commandes pour vérifier la lecture dans un navigateur équipé. Les mesures en salle et sur matériel font partie des critères futurs, pas des résultats déjà obtenus.
